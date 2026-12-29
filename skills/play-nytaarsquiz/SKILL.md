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

1. Run `npx --yes wrangler whoami`. If needed, use `npx --yes wrangler login` and let the user sign in. Use the personal account ID the user explicitly identified. If unclear, ask which account is theirs even when only one is listed. Never infer ownership from membership.
2. Run `bash "<skill_dir>/scripts/launch.sh" --account "<personal-account-id>"`. Each launch publishes the bundled game (or a fresh checkout for a standalone skill) to the dedicated Worker `nytaarstidende-2026`, updating any prior deployment under that name. Add `--no-spotify` to skip Spotify.
3. On failure, stop and resolve the account or deployment issue. Never fall back to another host. Use only the verified Gamemaster and Players links printed by the launcher.
4. Tell the host to click **Opret nyt spil** for the game code and QR. For full songs, sign in to Spotify in the same browser.
