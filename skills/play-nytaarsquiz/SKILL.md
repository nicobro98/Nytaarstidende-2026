---
name: play-nytaarsquiz
description: >-
  Automatically sets up, verifies, deploys if needed, and launches Nytårsquiz 2026
  (nytaars-quizahoot-2026) so the user can immediately host and play the game. Use when
  the user asks to "play game", "start game", "play nytårsquiz", "spil nytårsquiz",
  "start the quiz", or "launch quizahoot".
---

# Play Nytårsquiz 2026

Automatically verify the live Cloudflare Workers deployment (deploying from GitHub if unreachable or if `--deploy` is passed) and open both Spotify login and the Gamemaster host page in the user's browser.

## Live URLs

- Host (Gamemaster): `https://new-year-quiz.nicolaibrogaardj.workers.dev/gamemaster`
- Players (Phones): `https://new-year-quiz.nicolaibrogaardj.workers.dev/nytår`
- Animations Demo: `https://new-year-quiz.nicolaibrogaardj.workers.dev/spil/demo.html`
- Repo: `https://github.com/nicobro98/nytaars-quizahoot-2026`

## Steps

1. Run the bundled launcher script [launch.sh](./scripts/launch.sh):
   ```sh
   bash "<skill_dir>/scripts/launch.sh"
   ```
   - Opens both `https://accounts.spotify.com/login` (for full-track playback) and `/gamemaster` in the default browser.
   - Pass `--deploy` if the user wants to redeploy the latest code before opening.
   - Pass `--no-spotify` to skip opening Spotify.

2. Verify the script exited cleanly (HTTP 200 on `/gamemaster` and browser opened).

3. Reply concisely to the user with:
   - Confirmation that Spotify and `/gamemaster` are open in their browser (click **Opret nyt spil** to show the 6-digit code and QR code).
   - The player join link (`https://new-year-quiz.nicolaibrogaardj.workers.dev/nytår`) in case anyone prefers typing it instead of scanning the QR code.
