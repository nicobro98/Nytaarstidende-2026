---
name: play-nytaarsquiz
description: >-
  Deploys and launches Nytårsquiz 2026 only on the host’s personal Cloudflare account
  (Nytaarstidende-2026) so the user can immediately host and play the game. Use when
  the user asks to "play game", "start game", "play nytårsquiz", "spil nytårsquiz",
  "start the quiz", or "launch quizahoot".
---

# Play Nytårsquiz 2026

Host only on the user's own personal Cloudflare account. Never use a shared deployment, an organization account, the author's URL, or a previously supplied game URL.

1. **Check & install prerequisites first:** Verify that `git`, `node` (v20+), and `npx` are installed. If any are missing, install them for the user (after brief confirmation if elevated permissions are needed):
   - **macOS:** Use Homebrew (`brew install git node`) or `xcode-select --install` / official Node.js LTS installer.
   - **Windows:** Use `winget install --id Git.Git -e --source winget` and `winget install --id OpenJS.NodeJS.LTS -e --source winget` (refresh `PATH` or open a new shell if needed).
   - **Linux:** Use the distro package manager (`apt`/`dnf`/`pacman`) to install `git` and Node.js 20+.
2. **Test Cloudflare before anything else:** Run `bash "<skill_dir>/scripts/check-cloudflare.sh"` (or on Windows PowerShell: `powershell -ExecutionPolicy Bypass -File "<skill_dir>\scripts\launch.ps1" -CheckOnly`).
3. **If Cloudflare is not set up or not logged in:** Help the user set it up before proceeding:
   - Guide them to create a free personal Cloudflare account at `https://dash.cloudflare.com/sign-up` (no credit card required for Workers Free + SQLite Durable Objects).
   - Tell them to open **Workers & Pages** in the Cloudflare Dashboard once and claim their free `*.workers.dev` subdomain if they haven't already.
   - Run `npx --yes wrangler login` so they can sign in via their browser.
   - Re-run the Cloudflare check to confirm login and list available accounts.
4. **Confirm personal account & verify with dry-run:** Ask the user which listed account ID is their personal account (even when only one is listed; never infer ownership from membership). Then run `bash "<skill_dir>/scripts/check-cloudflare.sh" --account "<personal-account-id>"` (or `launch.ps1 -CheckOnly -Account "<personal-account-id>"` on Windows) to verify the account and Worker config before deploying.
5. **Deploy and launch (auto-opens Spotify + Gamemaster):** Run `bash "<skill_dir>/scripts/launch.sh" --account "<personal-account-id>"` (or on Windows PowerShell: `powershell -ExecutionPolicy Bypass -File "<skill_dir>\scripts\launch.ps1" -Account "<personal-account-id>"`). Each launch publishes the bundled game (or a fresh checkout for a standalone skill) to the dedicated Worker `nytaarstidende-2026`, updating any prior deployment under that name, and **automatically opens Spotify in the browser first** followed by `/gamemaster` in the same browser. Never pass `--no-spotify` unless the user explicitly asks to skip Spotify.
6. **On failure:** Stop and resolve the account, `workers.dev` subdomain, or deployment issue. Never fall back to another host. Use only the verified Gamemaster and Players links printed by the launcher.
7. **Ready to play:** Remind the host to make sure they are signed in on the Spotify tab that just opened (so songs play in full instead of 30s previews), then click **Opret nyt spil** in `/gamemaster` for the game code and QR.
8. **Offer a live simulation test:** Right after setup and deployment succeed, always ask the user if they want to run a **live simulation test** with 4 bot players in Chrome (where they can also join from their own phone to test the full quiz before New Year's Eve). If they say yes, run `npx --yes -p playwright-core node "<repo_root>/scripts/simulate.mjs" "<verified-base-url>"` and share the join link so they can scan/join from their phone.
