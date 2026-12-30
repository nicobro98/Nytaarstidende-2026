[CmdletBinding()]
param(
  [string]$Account = "",
  [switch]$NoSpotify,
  [switch]$CheckOnly
)

$ErrorActionPreference = "Stop"
$env:WRANGLER_HIDE_BANNER = "true"
$env:NO_COLOR = "1"

function Open-BrowserUrl {
  param([Parameter(Mandatory)][string]$Url)
  $chromePaths = @(
    "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
    "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
    "$env:LocalAppData\Google\Chrome\Application\chrome.exe"
  )
  $chrome = $chromePaths | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
  if ($chrome) {
    Start-Process -FilePath $chrome -ArgumentList $Url
  } else {
    Start-Process $Url
  }
}

# 1. Tjek Node.js og npx
if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npx -ErrorAction SilentlyContinue)) {
  Write-Error "Node.js / npx blev ikke fundet. Installer Node.js (LTS v20+) fra https://nodejs.org og prøv igen."
  exit 1
}

# 2. Find projektmappen (eller klon repoet hvis scriptet køres alene)
$root = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..")).Path
$tempDir = $null
if (-not (Test-Path (Join-Path $root "quiz\worker.js")) -or -not (Test-Path (Join-Path $root "wrangler.jsonc"))) {
  if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Error "Git blev ikke fundet, og projektfilerne ligger ikke i denne mappe. Klon repoet først eller installer Git."
    exit 1
  }
  $tempDir = Join-Path ([System.IO.Path]::GetTempPath()) ("nytaarsquiz-" + [guid]::NewGuid().ToString("N"))
  Write-Host "Henter Nytaarstidende-2026 ..."
  git clone --quiet --depth 1 https://github.com/nicobro98/Nytaarstidende-2026.git $tempDir
  if ($LASTEXITCODE -ne 0) { exit 1 }
  $root = $tempDir
}

try {
  Push-Location $root

  # 3. Tjek Cloudflare-login
  Write-Host "1/4 Tjekker Cloudflare-login (wrangler whoami) ..."
  $whoamiRaw = (& npx --yes wrangler whoami --json 2>$null) -join "`n"
  $whoami = $null
  if ($whoamiRaw) {
    try { $whoami = $whoamiRaw | ConvertFrom-Json } catch {}
  }

  if (-not $whoami -or -not $whoami.loggedIn) {
    Write-Host "Du er ikke logget ind på Cloudflare endnu. Åbner Cloudflare-login i browseren ..."
    & npx --yes wrangler login
    if ($LASTEXITCODE -ne 0) {
      Write-Error "Cloudflare-login fejlede. Opret evt. en gratis konto på https://dash.cloudflare.com/sign-up og prøv igen."
      exit 1
    }
    $whoamiRaw = (& npx --yes wrangler whoami --json 2>$null) -join "`n"
    $whoami = $whoamiRaw | ConvertFrom-Json
  }

  if (-not $whoami.loggedIn -or -not $whoami.accounts -or $whoami.accounts.Count -eq 0) {
    Write-Error "Ingen Cloudflare-konti fundet. Opret en gratis konto på https://dash.cloudflare.com/sign-up og aktiver workers.dev under Workers & Pages."
    exit 1
  }

  Write-Host "Logget ind som: $($whoami.email)"
  Write-Host "Tilgængelige Cloudflare-konti:"
  for ($i = 0; $i -lt $whoami.accounts.Count; $i++) {
    $a = $whoami.accounts[$i]
    Write-Host ("  [{0}] {1} ({2})" -f ($i + 1), $a.name, $a.id)
  }

  if (-not $Account) {
    if ($whoami.accounts.Count -eq 1) {
      $Account = $whoami.accounts[0].id
      Write-Host "Bruger din personlige konto: $($whoami.accounts[0].name) ($Account)"
    } else {
      $choice = Read-Host "Vælg nummeret på din personlige Cloudflare-konto (1-$($whoami.accounts.Count))"
      $idx = 0
      if (-not [int]::TryParse($choice, [ref]$idx) -or $idx -lt 1 -or $idx -gt $whoami.accounts.Count) {
        Write-Error "Ugyldigt valg."
        exit 2
      }
      $Account = $whoami.accounts[$idx - 1].id
    }
  }

  if ($Account -notmatch '^[0-9a-f]{32}$') {
    Write-Error "Ugyldigt Account ID ($Account). Skal være 32 hex-tegn."
    exit 2
  }

  if (-not ($whoami.accounts | Where-Object { $_.id -eq $Account })) {
    Write-Error "Kontoen $Account blev ikke fundet på dit Cloudflare-login."
    exit 3
  }

  $env:CLOUDFLARE_ACCOUNT_ID = $Account
  Remove-Item Env:CF_ACCOUNT_ID -ErrorAction SilentlyContinue

  # 4. Dry-run test
  Write-Host "2/4 Tester Cloudflare-adgang og Worker-konfiguration (dry-run) ..."
  & npx --yes wrangler deploy --dry-run --config wrangler.jsonc --name nytaarstidende-2026 | Out-Null
  if ($LASTEXITCODE -ne 0) {
    Write-Error "Dry-run fejlede. Tjek at dit gratis workers.dev-subdomæne er aktiveret under Workers & Pages i Cloudflare Dashboard."
    exit 1
  }

  if ($CheckOnly) {
    Write-Host "Alt OK! Cloudflare er klar på konto $Account."
    Write-Host "Start spillet med: .\skills\play-nytaarsquiz\scripts\launch.ps1 -Account $Account"
    exit 0
  }

  # 5. Deploy
  Write-Host "3/4 Udgiver Nytårsquiz 2026 til Cloudflare Workers ..."
  $deployOut = (& npx --yes wrangler deploy --config wrangler.jsonc --name nytaarstidende-2026 2>&1) | Out-String
  if ($LASTEXITCODE -ne 0) {
    Write-Error $deployOut
    exit 1
  }

  $urls = @([regex]::Matches($deployOut, 'https://nytaarstidende-2026\.[a-z0-9-]+\.workers\.dev') | ForEach-Object { $_.Value } | Select-Object -Unique)
  if ($urls.Count -ne 1) {
    Write-Error "Kunne ikke finde en entydig Cloudflare Worker-adresse i outputtet. Tjek workers.dev på din personlige konto.`n$deployOut"
    exit 1
  }

  $baseUrl = $urls[0]
  $gmUrl = "$baseUrl/gamemaster"
  $playUrl = "$baseUrl/nytår"

  # 6. Vent til Worker svarer 200
  Write-Host "4/4 Verificerer at spillet er live på $gmUrl ..."
  $live = $false
  foreach ($delay in @(0, 2, 4, 8)) {
    if ($delay -gt 0) { Start-Sleep -Seconds $delay }
    try {
      $resp = Invoke-WebRequest -Uri $gmUrl -Method Head -TimeoutSec 8 -UseBasicParsing -ErrorAction Stop
      if ($resp.StatusCode -eq 200) { $live = $true; break }
    } catch {}
  }
  if (-not $live) {
    Write-Error "Siden svarede ikke: $gmUrl"
    exit 1
  }

  if (-not $NoSpotify) {
    Write-Host "Åbner Spotify i browseren (log ind for fulde sange) ..."
    Open-BrowserUrl "https://accounts.spotify.com/login?continue=https%3A%2F%2Fopen.spotify.com%2F"
    Start-Sleep -Seconds 1
  }

  Open-BrowserUrl $gmUrl

  Write-Host ""
  Write-Host "Ready!" -ForegroundColor Green
  Write-Host "Gamemaster: $gmUrl"
  Write-Host "Players:    $playUrl"
} finally {
  Pop-Location -ErrorAction SilentlyContinue
  if ($tempDir -and (Test-Path $tempDir)) {
    Remove-Item -Recurse -Force $tempDir -ErrorAction SilentlyContinue
  }
}
