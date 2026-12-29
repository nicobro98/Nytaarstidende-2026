#!/usr/bin/env bash
set -euo pipefail

account=""
OPEN_SPOTIFY=1
while (($#)); do
  case "$1" in
    --account) account="${2:?Missing personal Cloudflare account ID}"; shift ;;
    --deploy) ;; # Every launch deploys to the verified account.
    --no-spotify) OPEN_SPOTIFY=0 ;;
    *) echo "Unknown option: $1" >&2; exit 2 ;;
  esac
  shift
done
if ! [[ "$account" =~ ^[0-9a-f]{32}$ ]]; then
  echo "Use --account <personal Cloudflare account ID>. List accounts with npx wrangler whoami." >&2
  exit 2
fi
export CLOUDFLARE_ACCOUNT_ID="$account" WRANGLER_HIDE_BANNER=true NO_COLOR=1
unset CF_ACCOUNT_ID
root="$(cd "$(dirname "$0")/../../.." && pwd)"
if [[ ! -f "$root/quiz/worker.js" || ! -f "$root/wrangler.jsonc" ]]; then
  root="$(mktemp -d)"
  trap 'rm -rf "$root"' EXIT
  git clone --quiet --depth 1 https://github.com/nicobro98/Nytaarstidende-2026.git "$root"
fi
cd "$root"
npx --yes wrangler whoami --json | node -e '
  const user = JSON.parse(require("fs").readFileSync(0, "utf8"));
  if (!user.loggedIn || !user.accounts?.some(a => a.id === process.env.CLOUDFLARE_ACCOUNT_ID)) {
    console.error("Personal account unavailable. Run npx wrangler login and check the account ID.");
    process.exit(1);
  }
'
open_url() {
  local url="$1"
  if command -v open >/dev/null 2>&1; then
    if [[ -d "/Applications/Google Chrome.app" ]]; then
      open -a "Google Chrome" "${url}"
    else
      open "${url}"
    fi
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "${url}" >/dev/null 2>&1 &
  elif command -v cmd.exe >/dev/null 2>&1; then
    cmd.exe /c start "" "${url}" >/dev/null 2>&1
  else
    echo "Open in browser: ${url}"
  fi
}

check_live() {
  local code
  code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 8 "${GM_URL}" || true)"
  [[ "${code}" == "200" ]]
}

# Use only the URL returned by this deployment. Never accept a supplied host.
log="$(npx --yes wrangler deploy --config wrangler.jsonc --name nytaarstidende-2026 2>&1)" || {
  echo "$log" >&2
  exit 1
}
BASE_URL="$(printf '%s\n' "$log" | awk '$1 ~ /^https:\/\/nytaarstidende-2026[.][a-z0-9-]+[.]workers[.]dev$/ && NF == 1 {print $1}')"
if [[ -z "$BASE_URL" || "$BASE_URL" == *$'\n'* ]]; then
  echo "Missing or ambiguous deployment URL. Check workers.dev on your personal account." >&2
  exit 1
fi
GM_URL="$BASE_URL/gamemaster"
PLAY_URL="$BASE_URL/nytår"
for delay in 0 2 4 8; do
  sleep "$delay"
  if check_live; then break; fi
  if [[ "$delay" == 8 ]]; then echo "Unavailable: $GM_URL" >&2; exit 1; fi
done

if [[ "${OPEN_SPOTIFY}" -eq 1 ]]; then
  echo "Åbner Spotify i browseren (log ind for fulde sange) ..."
  open_url "https://accounts.spotify.com/login?continue=https%3A%2F%2Fopen.spotify.com%2F"
  sleep 1
fi

open_url "${GM_URL}"
# Placer Gamemaster-vinduet i venstre halvdel af skærmen på macOS, så Storskærm fylder højre halvdel
if command -v osascript >/dev/null 2>&1; then
  sleep 1
  osascript -e '
    tell application "Finder" to set {_x, _y, sw, sh} to bounds of window of desktop
    set halfW to (sw / 2) as integer
    tell application "System Events"
      set frontApp to name of first application process whose frontmost is true
    end tell
    try
      tell application frontApp to set bounds of front window to {0, 25, halfW, sh}
    end try
  ' >/dev/null 2>&1 || true
fi

echo "Ready!"
echo "Gamemaster: ${GM_URL}"
echo "Players:    ${PLAY_URL}"
