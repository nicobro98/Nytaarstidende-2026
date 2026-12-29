#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${NYTAARSQUIZ_URL:-https://new-year-quiz.nicolaibrogaardj.workers.dev}"
GM_URL="${BASE_URL}/gamemaster"
PLAY_URL="${BASE_URL}/nytår"
REPO_URL="https://github.com/nicobro98/nytaars-quizahoot-2026.git"
CACHE_DIR="${HOME}/.cache/nytaars-quizahoot-2026"

FORCE_DEPLOY=0
OPEN_SPOTIFY=1

for arg in "$@"; do
  case "$arg" in
    --deploy) FORCE_DEPLOY=1 ;;
    --no-spotify) OPEN_SPOTIFY=0 ;;
  esac
done

open_url() {
  local url="$1"
  if command -v open >/dev/null 2>&1; then
    open "${url}"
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

if [[ "${FORCE_DEPLOY}" -eq 1 ]] || ! check_live; then
  echo "Deploying Nytårsquiz 2026 to Cloudflare Workers..."
  if [[ -d "${CACHE_DIR}/.git" ]]; then
    git -C "${CACHE_DIR}" pull --ff-only || true
  else
    mkdir -p "$(dirname "${CACHE_DIR}")"
    git clone --depth 1 "${REPO_URL}" "${CACHE_DIR}"
  fi
  npx --yes wrangler deploy --config "${CACHE_DIR}/wrangler.jsonc"
fi

if ! check_live; then
  echo "Error: ${GM_URL} is still not responding with HTTP 200." >&2
  exit 1
fi

if [[ "${OPEN_SPOTIFY}" -eq 1 ]]; then
  open_url "https://accounts.spotify.com/login"
fi

open_url "${GM_URL}"

echo "Ready!"
echo "Gamemaster: ${GM_URL}"
echo "Players:    ${PLAY_URL}"
