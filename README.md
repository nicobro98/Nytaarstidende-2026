<img src="logo.png" alt="Nytårstidende" width="100%">

![Nytårsquiz 2026](banner.png)

En dansk musikquiz til nytårsaften. Værten styrer spillet og musikken fra en computer, og hvert hold svarer på en telefon. Sangen er et hint til en nyhed fra året. Undervejs vender overraskelseskort og hemmelige muldvarper spillet, og aftenen slutter med en animeret finale.

- `/nytår`: spillerne går ind her og skriver koden (eller scanner QR-koden)
- `/gamemaster`: værten opretter og styrer spillet
- `/spil/demo.html`: prøv animationerne

`/gamemaster` har ingen adgangskode. Alle, der kender adressen, kan oprette deres eget spil, men et spil kan kun styres fra den browser, der har nøglen til det.

## Kom i gang med AI-agent (Plugin / Skill)

Installér `nytaarsquiz` i din foretrukne AI-agent. Derefter skal du bare skrive **"play game"** eller **"spil nytårsquiz"** - så tjekker den automatisk om spillet er online (og deployer med `npx wrangler deploy` hvis ikke) og åbner både [Spotify](https://accounts.spotify.com/login) og `/gamemaster` i din browser.

### Claude Code

```sh
/plugin marketplace add nicobro98/nytaars-quizahoot-2026
/plugin install nytaarsquiz@nytaars-quizahoot-2026
```

### Antigravity

```sh
agy plugin install https://github.com/nicobro98/nytaars-quizahoot-2026
```

### Gemini CLI

```sh
gemini extensions install https://github.com/nicobro98/nytaars-quizahoot-2026
```

Opdatér senere med `gemini extensions update nytaarsquiz`.

### Codex CLI / Codex App (ChatGPT)

```sh
npx skills add nicobro98/nytaars-quizahoot-2026
```

### GitHub Copilot CLI

```sh
copilot plugin marketplace add nicobro98/nytaars-quizahoot-2026
copilot plugin install nytaarsquiz@nytaars-quizahoot-2026
```

### Manuel start (uden AI-agent)

Kræver Node.js og Cloudflare Workers:

```sh
npx wrangler dev      # kør lokalt på din egen computer
npx wrangler deploy   # læg spillet online på din egen Cloudflare-konto
```

## Musik og Spotify

Musikken afspilles med Spotifys indlejrede afspiller på værtens skærm og bruger det Spotify-login, der er i værtens browser (spillernes telefoner skal ikke bruge Spotify). Er værten ikke logget ind, spiller den typisk kun 30 sekunders smagsprøver.

Åbn [Spotify](https://accounts.spotify.com/login) i samme browser, log ind, og genindlæs `/gamemaster`. Prøv det inden festen, da nogle browsere blokerer login i indlejrede afspillere.

## Lav din egen quiz

| Fil | Indhold |
| --- | --- |
| `quiz/songs.js` | Spørgsmål, svar, sange og starttider (i Google Trends giver alle fire svar point, flest til 1. pladsen) |
| `quiz/likely.js` | Udsagn til "Hvem er mest likely til at ..." |
| `quiz/cards.js` | Overraskelseskort og pointbeløb |
| `quiz/worker.js` | Server og spilregler |
| `public/spil/chars.js` | De 20 håndtegnede spillerfigurer |
| `public/spil/` | Animationer, lyd og udseende |

En sang er enten et Spotify-nummer (det sidste i et link som `open.spotify.com/track/...`) eller stien til en lydfil i `public/`, for eksempel `/spil/lyd/nykryds.m4a`.
