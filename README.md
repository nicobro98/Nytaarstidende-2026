<p align="center"><img src="masthead-2.png" alt="Nytårstidende 2026" width="100%"><br><img src="forside-12.png" alt="Nytårstidende 2026" width="100%"></p>

En dansk musikquiz til nytårsaften. Værten styrer spillet og musikken fra en computer, og hver spiller deltager fra sin egen telefon. Sangen er et hint til en nyhed fra året. Undervejs vender overraskelseskort spillet, og spillet slutter med en finale, hvor vinderne bliver afsløret.

- `/nytår`: spillerne går ind her og skriver koden (eller scanner QR-koden)
- `/gamemaster`: værten opretter og styrer spillet
- `/spil/demo.html`: prøv animationerne

`/gamemaster` har ingen adgangskode. Alle, der kender adressen, kan oprette deres eget spil, men et spil kan kun styres fra den browser, der har nøglen til det.

## Før du starter: Opret en gratis Cloudflare-konto

Spillet kører på **værtens egen personlige Cloudflare-konto** (helt gratis - intet kreditkort kræves, og spillerne skal ikke oprette noget). Hvis du ikke allerede har en Cloudflare-konto, så gør disse 4 ting først:

1. **Opret konto:** Gå til [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up) og opret en gratis personlig konto med din e-mail.
2. **Bekræft din e-mail:** Klik på bekræftelseslinket i den mail, Cloudflare sender dig.
3. **Vælg dit gratis `workers.dev`-subdomæne:** Klik på **Compute (Workers)** → **Workers & Pages** i venstre menu i Cloudflare Dashboard. Hvis du bliver bedt om at vælge et gratis `*.workers.dev`-subdomæne (f.eks. `ditnavn.workers.dev`), så vælg et og gem.
4. **Sørg for at Node.js er installeret:** Hent [Node.js (LTS)](https://nodejs.org), hvis du ikke allerede har det på din computer.

Når de 4 trin er klar, kan du starte spillet på under 1 minut enten via en AI-agent eller i terminalen herunder.

## Kom i gang med AI-agent (Plugin / Skill)

Installér `nytaarsquiz` og skriv **"spil nytårsquiz"**. Det første agenten gør, er at **teste din Cloudflare-opsætning** og hjælpe dig med at oprette en gratis personlig Cloudflare-konto, hvis du ikke allerede har en. Spillet skal altid ligge på værtens egen personlige Cloudflare-konto - brug aldrig en fælles server eller en organisationskonto. Spillerne skal kun bruge linket eller QR-koden.

Vælg din personlige konto, når agenten spørger. Agenten verificerer kontoen med en testkørsel, udgiver spillet på din Worker `nytaarstidende-2026`, og **åbner automatisk både Spotify og værtsiden (`/gamemaster`) i din browser**. Log ind på Spotify i den åbne fane for fulde sange. Hvis kontoen eller adressen ikke kan bekræftes, stopper opstarten.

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

### Manuel start i terminal

Start altid med at teste din Cloudflare-opsætning. Har du ikke en Cloudflare-konto endnu, kan du oprette en gratis på [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up) og aktivere dit gratis `workers.dev`-subdomæne under **Workers & Pages**.

Kør fra projektmappen med Node.js (v20+) og Bash. Erstat `DIT_KONTO_ID` med ID'et på din personlige konto fra listen:

```sh
# 1. Tjek om Cloudflare allerede er sat op
bash skills/play-nytaarsquiz/scripts/check-cloudflare.sh

# 2. Hvis ikke logget ind endnu:
npx --yes wrangler login

# 3. Test konto + Worker-konfiguration (dry-run)
bash skills/play-nytaarsquiz/scripts/check-cloudflare.sh --account DIT_KONTO_ID

# 4. Udgiv og start spillet (åbner automatisk Spotify + /gamemaster i browseren)
bash skills/play-nytaarsquiz/scripts/launch.sh --account DIT_KONTO_ID
```

Scriptet åbner automatisk **Spotify** (log ind her for fulde sange) og **`/gamemaster`** i samme browser. Brug kun de links, som scriptet skriver efter udgivelsen, og klik på **Opret nyt spil** for at vise QR-koden.

## Vært og storskærm

Vælg **Kun mig** og klik på **Åbn storskærm**. Flyt det nye vindue til projektoren og vælg **Fuldskærm**. Behold værtsvinduet åbent. Det styrer musikken og viser facit, point og næste sang. Storskærmen viser QR-koden og følger spillet uden at afspille lyd.

Hver spiller scanner koden og vælger navn og figur. Klik på **Bland hold** for at trække lod om hold på to eller tre. Du kan blande igen. Starter du direkte, blander spillet automatisk. Holdets første svar tæller, og alle stemmer hver for sig i Most Likely.

## Musik og Spotify

Musikken afspilles med Spotifys indlejrede afspiller på værtens skærm og bruger det Spotify-login, der er i værtens browser (spillernes telefoner skal ikke bruge Spotify). Er værten ikke logget ind, spiller den typisk kun 30 sekunders smagsprøver.

**Spotify åbner automatisk i din browser ved hver opstart** via `launch.sh` (både ved AI-agent og manuel start i terminal). Sørg blot for at være logget ind på [Spotify](https://accounts.spotify.com/login?continue=https%3A%2F%2Fopen.spotify.com%2F) i samme browser som `/gamemaster`, og genindlæs `/gamemaster`, hvis du lige har logget ind. Prøv det inden festen, da nogle browsere blokerer login i indlejrede afspillere.

## Lav din egen quiz

| Fil | Indhold |
| --- | --- |
| `quiz/songs.js` | Spørgsmål, svar, sange og starttider (i Google Trends giver alle fire svar point, flest til 1. pladsen) |
| `quiz/likely.js` | Udsagn til "Hvem er mest likely til at ..." |
| `quiz/cards.js` | Overraskelseskort og pointbeløb |
| `quiz/worker.js` | Server og spilregler |
| `public/spil/chars.js` | De 25 håndtegnede spillerfigurer |
| `public/spil/` | Animationer, lyd og udseende |

En sang er enten et Spotify-nummer (det sidste i et link som `open.spotify.com/track/...`) eller stien til en lokal lydfil i `public/spil/lyd/`.
