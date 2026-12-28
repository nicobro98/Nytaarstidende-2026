# Nytårsquiz 2026

En dansk musikquiz til nytårsaften. Værten styrer spillet og musikken fra en computer, og hvert hold svarer på en telefon. Sangen er et hint til en nyhed fra året. Undervejs dukker der overraskelseskort op, og aftenen slutter med en animeret finale.

- `/nytår`: spillerne går ind her og skriver koden
- `/gamemaster`: værten opretter og styrer spillet
- `/spil/demo.html`: prøv animationerne

`/gamemaster` har ingen adgangskode. Alle, der kender adressen, kan oprette deres eget spil, men et spil kan kun styres fra den browser, der har nøglen til det.

## Kom i gang

Quizzen kører på Cloudflare Workers med et Durable Object pr. spil. Du skal bruge Node.js.

```sh
npx wrangler dev      # kør den på din egen computer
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
