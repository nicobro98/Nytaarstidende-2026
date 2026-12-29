# Nytårsquiz 2026

En dansk musikquiz til nytårsaften. Værten styrer spillet og musikken fra en computer, og hvert hold svarer på en telefon. Sangen er et hint til en nyhed fra året. Undervejs dukker der overraskelseskort op, og aftenen slutter med en animeret finale.

- `/nytår`: spillerne går ind her og skriver koden
- `/gamemaster`: værten opretter og styrer spillet
- `/spil/demo.html`: prøv animationerne

`/gamemaster` har ingen adgangskode. Alle, der kender adressen, kan oprette deres eget spil, men et spil kan kun styres fra den browser, der har nøglen til det.

## Kom i gang

Quizzen kører på Cloudflare Workers med et Durable Object pr. spil. Du skal bruge Node.js.

### Hurtigste måde til fest (online på alle telefoner)

1. Deploy spillet på din Cloudflare-konto (kræver kun én kommando):
   ```sh
   npx wrangler deploy
   ```
2. Åbn [Spotify](https://accounts.spotify.com/login) i browseren og log ind (så hele sange afspilles i stedet for 30 sekunders smagsprøver).
3. Åbn `/gamemaster` i samme browser og tryk **Opret nyt spil**.
4. Alle hold scanner QR-koden eller går ind på `/nytår` på deres telefoner.

### Automatisk start med AI-agent

Hvis du bruger en AI-agent (f.eks. Antigravity), kan du blot bede den om at *"spil nytårsquiz"* eller *"play game"*. Agenten tjekker automatisk om spillet er online (og deployer med `npx wrangler deploy` hvis ikke) og åbner både [Spotify](https://accounts.spotify.com/login) og `/gamemaster` i din browser.

### Kør lokalt på din egen computer

```sh
npx wrangler dev      # kør den lokalt
npx wrangler deploy   # læg den på din egen Cloudflare-konto
```

## Musik og Spotify

Musikken afspilles med Spotifys indlejrede afspiller på værtens skærm. Der er ingen Spotify-konto eller API-nøgle i koden. Afspilleren bruger det Spotify-login, der er i værtens browser. Er værten ikke logget ind, spiller den typisk kun smagsprøver på 30 sekunder. Spillernes telefoner skal ikke bruge Spotify.

Åbn [Spotify](https://accounts.spotify.com/login) i samme browser, log ind, og genindlæs `/gamemaster`. Prøv det inden festen, for nogle browsere blokerer login i indlejrede afspillere.

## Lav din egen quiz

| Fil | Indhold |
| --- | --- |
| `quiz/songs.js` | Spørgsmål, svar, sange og starttider. I Google Trends-spørgsmålene giver alle fire svar point, flest til den søgning, der steg mest i popularitet |
| `quiz/likely.js` | Udsagn til "Hvem er mest likely til at ..." |
| `quiz/cards.js` | Overraskelseskort og pointbeløb |
| `quiz/worker.js` | Server og spilregler |
| `public/spil/` | Animationer, lyd og udseende |

En sang er enten et Spotify-nummer (det sidste i et link som `open.spotify.com/track/...`) eller stien til en lydfil i `public/`, for eksempel `/spil/lyd/nykryds.m4a`.
