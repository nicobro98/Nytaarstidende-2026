#!/usr/bin/env bash
set -euo pipefail

account=""
while (($#)); do
  case "$1" in
    --account) account="${2:?Missing Cloudflare account ID}"; shift ;;
    *) echo "Unknown option: $1" >&2; exit 2 ;;
  esac
  shift
done

export WRANGLER_HIDE_BANNER=true NO_COLOR=1

if ! command -v node >/dev/null 2>&1 || ! command -v npx >/dev/null 2>&1; then
  echo "FAIL: Node.js / npx blev ikke fundet." >&2
  echo "Installér Node.js (v20+) fra https://nodejs.org og prøv igen." >&2
  exit 1
fi

echo "1/3 Tjekker Cloudflare-login (wrangler whoami) ..."
whoami_json="$(npx --yes wrangler whoami --json 2>/dev/null || true)"
if [[ -z "$whoami_json" ]]; then
  echo "FAIL: Kunne ikke køre wrangler whoami." >&2
  echo "Kør: npx --yes wrangler login" >&2
  exit 1
fi

if ! printf '%s' "$whoami_json" | node -e '
  const data = JSON.parse(require("fs").readFileSync(0, "utf8"));
  if (!data.loggedIn) {
    console.error("NOT_LOGGED_IN");
    process.exit(1);
  }
  const accounts = data.accounts || [];
  if (!accounts.length) {
    console.error("NO_ACCOUNTS");
    process.exit(2);
  }
  console.log("Logget ind som: " + (data.email || "ukendt bruger"));
  console.log("Tilgængelige Cloudflare-konti:");
  for (const a of accounts) console.log("  - " + a.name + " (" + a.id + ")");
  const want = process.env.CHECK_ACCOUNT || "";
  if (want && !accounts.some(a => a.id === want)) {
    console.error("ACCOUNT_NOT_FOUND: " + want);
    process.exit(3);
  }
' CHECK_ACCOUNT="$account"; then
  status=$?
  echo "" >&2
  echo "Cloudflare er ikke klar endnu. Gør følgende først:" >&2
  echo "  1. Opret en gratis personlig Cloudflare-konto på https://dash.cloudflare.com/sign-up" >&2
  echo "  2. Gå til Workers & Pages i Cloudflare Dashboard og vælg dit gratis workers.dev-subdomæne" >&2
  echo "  3. Log ind i terminalen med: npx --yes wrangler login" >&2
  echo "  4. Kør testen igen: bash skills/play-nytaarsquiz/scripts/check-cloudflare.sh" >&2
  exit "$status"
fi

if [[ -z "$account" ]]; then
  echo ""
  echo "2/3 Vælg dit personlige Account ID fra listen ovenfor og kør:"
  echo "    bash skills/play-nytaarsquiz/scripts/check-cloudflare.sh --account DIT_KONTO_ID"
  exit 0
fi

if ! [[ "$account" =~ ^[0-9a-f]{32}$ ]]; then
  echo "FAIL: Ugyldigt Account ID ($account). Skal være 32 hex-tegn." >&2
  exit 2
fi

echo "2/3 Tester Cloudflare-adgang og Worker-konfiguration (dry-run) ..."
export CLOUDFLARE_ACCOUNT_ID="$account"
unset CF_ACCOUNT_ID
root="$(cd "$(dirname "$0")/../../.." && pwd)"
if [[ -f "$root/wrangler.jsonc" && -f "$root/quiz/worker.js" ]]; then
  (cd "$root" && npx --yes wrangler deploy --dry-run --config wrangler.jsonc --name nytaarstidende-2026 >/dev/null)
fi

echo "3/3 Alt OK! Cloudflare er klar på konto $account."
echo "Start spillet med:"
echo "    bash skills/play-nytaarsquiz/scripts/launch.sh --account $account"
