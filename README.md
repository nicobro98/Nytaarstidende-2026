<img src="logo.png?v=4" alt="Nytårstidende 2026" width="100%">

![Nytårstidende 2026](banner.png?v=7)

En dansk musikquiz til nytårsaften. Værten styrer spillet og musikken fra en computer, og hver spiller deltager fra sin egen telefon. Sangen er et hint til en nyhed fra året. Undervejs vender overraskelseskort spillet, og aftenen slutter med en animeret finale.

- `/nytår`: spillerne går ind her og skriver koden (eller scanner QR-koden)
- `/gamemaster`: værten opretter og styrer spillet
- `/spil/demo.html`: prøv animationerne

`/gamemaster` har ingen adgangskode. Alle, der kender adressen, kan oprette deres eget spil, men et spil kan kun styres fra den browser, der har nøglen til det.

## Kom i gang med AI-agent (Plugin / Skill)

Installér `nytaarsquiz` og skriv **"spil nytårsquiz"**. Spillet skal altid ligge på værtens egen personlige Cloudflare-konto. Brug aldrig en fælles server eller en organisationskonto. Spillerne skal kun bruge linket eller QR-koden.

Vælg din personlige konto, når agenten spørger. Ved hver start udgiver agenten spillet på din Worker `nytaarstidende-2026` og åbner Spotify og værtsiden. Hvis kontoen eller adressen ikke kan bekræftes, stopper opstarten.

### Claude Code

```sh
/plugin marketplace add nicobro98/Nytaarstidende-2026
/plugin install nytaarsquiz@Nytaarstidende-2026
```

### Antigravity

```sh
agy plugin install https://github.com/nicobro98/Nytaarstidende-2026
```

### Gemini CLI

```sh
gemini extensions install https://github.com/nicobro98/Nytaarstidende-2026
```

Opdatér senere med `gemini extensions update nytaarsquiz`.

### Codex CLI / Codex App (ChatGPT)

```sh
npx skills add nicobro98/Nytaarstidende-2026
```

### GitHub Copilot CLI

```sh
copilot plugin marketplace add nicobro98/Nytaarstidende-2026
copilot plugin install nytaarsquiz@Nytaarstidende-2026
```

### Manuel start (uden AI-agent)

Kør fra projektmappen med Node.js og Bash. Vælg ID'et for din personlige konto fra listen. Erstat `DIT_KONTO_ID` i den sidste kommando.

```sh
npx wrangler login
npx wrangler whoami
bash skills/play-nytaarsquiz/scripts/launch.sh --account DIT_KONTO_ID
```

Brug kun de links, som scriptet skriver efter udgivelsen. Klik på **Opret nyt spil** for at vise QR-koden.

## Vært og storskærm

Vælg **Kun mig** og klik på **Åbn storskærm**. Flyt det nye vindue til projektoren og vælg **Fuldskærm**. Behold værtsvinduet åbent. Det styrer musikken og viser facit, point og næste sang. Storskærmen viser QR-koden og følger spillet uden at afspille lyd.

Hver spiller scanner koden og vælger navn og figur. Klik på **Bland hold** for at trække lod om hold på to eller tre. Du kan blande igen. Starter du direkte, blander spillet automatisk. Holdets første svar tæller, og alle stemmer hver for sig i Most Likely.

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
| `public/spil/chars.js` | De 26 håndtegnede spillerfigurer |
| `public/spil/` | Animationer, lyd og udseende |

En sang er enten et Spotify-nummer (det sidste i et link som `open.spotify.com/track/...`) eller stien til en lydfil i `public/`, for eksempel `/spil/lyd/nykryds.m4a`.
