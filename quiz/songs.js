// SANGQUIZ 2026: rækkefølgen her er rækkefølgen i spillet.
// Flyt linjer for at ændre rækkefølge, slet et spørgsmål for at vælge det fra.
//
// n(id, kategori, underkategori, overskrift, [rigtigt svar, ...forkerte], nyhed, [titel, kunstner, lyd, start])
// Det rigtige svar står altid først her; spillet blander dem. Titel, kunstner og nyhed vises først ved afsløringen.
// lyd = Spotify-nummer eller stien til en lydfil på siden ("/spil/lyd/..."). start = det sekund, sangen går i gang fra.
// trend: svarene står fra mest til mindst trending. 1. plads giver fulde point, 2. ¾, 3. halvdelen og 4. ¼.
//
// Id'et må aldrig ændres, når et spil er i gang; quiz/likely.js henviser også til det.
const list = [];
const n = (id, cat, sub, ask, opts, news, [title, artist, src, start = 0], trend = false) => list.push({ id, cat, sub, ask, opts, news, song: { title, artist, src, start }, ...(trend ? { trend: true } : {}) });

const DK = 'Danmark', INT = 'Internationalt', TV = 'Dansk tv', FILM = 'Film', MUS = 'Musik', DEAD = 'Folk vi mistede', SPORT = 'Sport', TREND = 'Google Trends';
const HEADLINE = 'Den manglende overskrift', FINES = 'Hvad skal det koste?', QUOTES = 'Hvem har sagt det?';

// ---------- DANMARK ----------
n(1, DK, 'Politik', '26. februar udskrev Mette Frederiksen valg. Hvilket tilnavn fik valget?',
  ['Svinevalget', 'Trumpvalget', 'Inflationsvalget', 'Forsvarsvalget'],
  'Folketingsvalget 2026 fik tilnavnet Svinevalget',
  ['War Pigs', 'Black Sabbath', '6TYQRlRci6AkVrN9a5C7ne', 65]);
n(56, DK, 'Politik', 'Hvilken politisk profil røg IKKE ud af Folketinget ved valget i marts 2026?',
  ['Mogens Jensen, Socialdemokratiet', 'Jan E. Jørgensen, Venstre', 'Peter Skaarup, Danmarksdemokraterne', 'Per Larsen, Konservative'],
  'Mogens Jensen beholdt sit mandat i Folketinget',
  ["I'm Still Standing", 'Elton John', '1jDJFeK9x3OZboIAHsY9k2', 42]);
n(3, DK, 'Politik', "Lars Løkke Rasmussen gav en 'fist bump' efter Grønland-mødet i Washington DC. Til hvem?",
  ['Ambassadør Jesper Møller Rasmussen', 'Rådgiver Karen Clement', 'Departementschef Jeppe Tranholm-Mikkelsen', 'Minister Vivian Motzfeldt'],
  'Fist bump med ambassadør Jesper Møller Rasmussen efter Grønland-mødet',
  ['Ice Ice Baby', 'Vanilla Ice', '11d9oUiwHuYt216EFA2tiz', 55]);
n(57, DK, 'Politik', 'Hvilken SF-politiker kaldte genansættelsen af rådgiveren Thomas Nystrøm "et psykisk overgreb"?',
  ['Lotte Kofoed', 'Astrid Aller', 'Carl Valentin', 'Kira Marie Peter-Hansen'],
  'Lotte Kofoed kritiserede Pia Olsen Dyhrs genansættelse af Thomas Nystrøm',
  ['Bad Blood', 'Taylor Swift', '64FzgoLZ3oXu2SriZblHic', 0]);
n(7, DK, 'Natur', 'Minister Christian Raabjerg Madsen stod foran den skudte problemulv. Hvad trak også opmærksomhed?',
  ['Hans friluftsbukser fra Fjällräven', 'Blanke lædersko i mudret græs', 'En krage, der nippede til ulven', 'En vinterfrakke med rød hætte'],
  'Ministerens Fjällräven-bukser stjal billedet ved ulve-pressemødet',
  ['Born to Be Wild', 'Steppenwolf', '2VPGmrcBw5X4yAu3B8UZNE', 66]);
n(59, DK, 'Natur', 'Vinteren 2025/2026 bød på frosne søer og masser af sne. Hvor kold var den samlet set?',
  ['Den koldeste i 13 år', 'Den koldeste i 5 år', 'Den koldeste i 16 år', 'Den koldeste i 32 år'],
  'Vinteren 2025/2026 blev den koldeste i 13 år',
  ['Cold as Ice', 'Foreigner', '7A5DSZmxEZ6ASLtWzyyZ9z', 34]);
n(10, DK, 'Samfund og hverdag', 'Efter historisk dårlig PISA-test: hvilket tiltag var Mette Frederiksen særligt glad for?',
  ['15-års aldersgrænse på sociale medier', 'Totalforbud mod skærme og whiteboards', 'Forbud mod dunjakker og kasketter', 'Lektiecafeer og eftersidning'],
  'Mette Frederiksen fremhævede 15-års aldersgrænse på sociale medier efter PISA',
  ['ABC', 'The Jackson 5', '6D8kc7RO0rqBLSo2YPflJ5', 26]);

// ---------- INTERNATIONALT ----------
n(62, INT, 'Natur', 'Krydstogtskibet MV Hondius afbrød sejladsen efter udbrud af sjælden gnaver-virus. Hvad hed den?',
  ['Hanta-virus', 'Corona-virus', 'Fanta-virus', 'Vanta-virus'],
  'Dødelig Hanta-virus ramte krydstogtskibet MV Hondius',
  ['Down with the Sickness', 'Disturbed', '40rvBMQizxkIqnjPdEWY1v', 29]);
n(64, INT, 'Natur', "Årets varslede 'Super-El Niño' med ekstremt vejr fik også et andet navn. Hvilket?",
  ['Godzilla-El Niño', 'Bazooka-El Niño', 'Monster-El Niño', 'King Kong-El Niño'],
  'Den ekstreme Super-El Niño blev døbt Godzilla-El Niño',
  ['Godzilla', 'Eminem feat. Juice WRLD', '7FIWs0pqAYbP91WWM0vlTQ', 0]);
n(63, INT, 'Tech', 'Artemis II-astronauterne slog i april en rekord fra Apollo 13 i 1970. Hvilken rekord?',
  ['Længst væk fra Jorden', 'Flest mennesker på én rummission', 'Flest dage på bemandet rummission', 'Længste ophold på Månen'],
  'Artemis II satte rekord for at rejse længst væk fra Jorden',
  ['Space Oddity', 'David Bowie', '7IBfmCrfaR3SLVemWhsucQ', 52]);
n(55, INT, 'Tech', '17 millioner linjer kode',
  ['Riemann-hypotesen bevist med AI', 'OpenAI udgiver koden til GPT-6', 'Verdens første kunstige hjerne', 'Linux omskrevet fra bunden af AI'],
  'Anthropic-matematiker og Claude fremlægger bevis for Riemann-hypotesen i Lean',
  ['Hej Matematik', 'Hej Matematik', '0p0EK5lG6GcQxqYD2ZuasZ', 0]);
n(36, INT, 'Internet', 'Årets tyske meme',
  ['Du bist gut genug', 'Das ist mir Wurst', 'Ich verstehe nur Bahnhof', 'Alles klar, Herr Kommissar'],
  'Årets virale klip fra Tyskland',
  ['Gut genug', 'KitschKrieg, Blumengarten og Shirin David', '7iNLydOMjLLb7BiwkdoPDU', 82]);

// ---------- 02: DEN MANGLENDE OVERSKRIFT (P3) ----------
n(5, HEADLINE, '', '»Folketingsmedlem vil bekæmpe ___ med enkelt forslag – eksperter advarer på det kraftigste«',
  ['Larven fra helvede', 'Borgere med minoritetsbaggrund', 'Hackere', 'Måger'],
  'DR-overskrift: Folketingsmedlem vil bekæmpe larven fra helvede',
  ['Toxic', 'Britney Spears', '6I9VzXrHxO9rA9A5euc8Ak', 54]);
n(77, HEADLINE, '', '»Da Eva begyndte at date en ___, blev hendes kærestetype skræmmende tydelig«',
  ['Chatbot', 'Svensker', 'Politiker', 'Influencer'],
  'DR-overskrift: Da Eva begyndte at date en chatbot',
  ['Digital Love', 'Daft Punk', '2VEZx7NWsZ1D0eJ4uv5Fym', 42]);
n(78, HEADLINE, '', "»Flytter på grund af ___: 'Jeg gider ikke finde mig i det'«",
  ['DSB', 'Roskilde Festival', 'Forhøjede elpriser', 'Vindmøller'],
  "DR-overskrift: Flytter på grund af DSB: 'Jeg gider ikke finde mig i det'",
  ['Crazy Train', 'Ozzy Osbourne', '2b9lp5A6CqSzwOrBfAFhof', 19]);
n(79, HEADLINE, '', "»Prinsesse Isabella er blevet student: 'Jeg skal ___'«",
  ['Give den gas', 'Sove i en uge', 'Finde mig selv', 'Rejse jorden rundt'],
  "DR-overskrift: Prinsesse Isabella er blevet student: 'Jeg skal give den gas'",
  ["School's Out", 'Alice Cooper', '5Z8EDau8uNcP1E8JvmfkZe', 46]);
n(6, HEADLINE, '', '»___ grader gav ny dansk varmerekord« (målt 27. juni 2026)',
  ['37,0', '35,8', '38,4', '34,5'],
  '37,0 grader i Ødum satte ny dansk varmerekord',
  ['Hot in Herre', 'Nelly', '04KTF78FFg8sOHC1BADqbY', 64]);

// ---------- DANSK TV ----------
n(15, TV, '', "Efter 'Alle Elsker Rasmus'-skandalen stoppede TV 2's adm. direktør. Hvem er konstitueret?",
  ['Finansdirektør Jakob Fink', 'Indholdschef Sune Roland', 'Sportschef Frederik Lauesen', 'Bestyrelsesleder Hanne Salomonsen'],
  'Finansdirektør Jakob Fink blev konstitueret som TV 2-direktør',
  ['Sorry', 'Justin Bieber', '09CtPGIpYB4BrO8qb1RGsF', 46]);
n(34, TV, '', "Rasmus Søndergaard samlede penge ind til Knæk Cancer under 'Sønderthon 2.0'. Hvad endte beløbet på?",
  ['2.300.000 kr.', '1.000.000 kr.', '1.700.000 kr.', '3.500.000 kr.'],
  'Rasmus Søndergaard og chatten samlede 2,3 mio. kr. ind på et halvt døgn',
  ['Sofie, jeg elsker dig', 'Søndergaard, Thor Farlov og MAS', '6IPoBxgqN4QHuoqmzbVscZ', 98]);

// ---------- FILM ----------
n(66, FILM, '', 'Efter lang tids venten blev den næste James Bond offentliggjort. Hvem er den nye 007?',
  ['Robert Pattinson', 'Callum Turner', 'Jack Lowden', "Josh O'Connor"],
  'Robert Pattinson overtager rollen som agent 007',
  ['Skyfall', 'Adele', '6VObnIkLVruX4UVyxWhlqm', 78]);
n(23, FILM, '', 'Hvilken dansk film fra 2026 havde pr. 1. december solgt flest biografbilletter?',
  ['Klassefesten 4', 'Dobbeltfejl', 'Nøjsomheden', 'Begyndelser'],
  'Klassefesten 4 solgte flest biografbilletter blandt danske film i 2026',
  ['Party Rock Anthem', 'LMFAO', '7mitXLIMCflkhZiD34uEQI', 60]);

// ---------- MUSIK ----------
n(26, MUS, '', 'Gilli blev igen mest streamede artist i Danmark. Hvor mange år i træk har han siddet på tronen?',
  ['Otte år', 'Fire år', 'Seks år', 'Ti år'],
  'Gilli toppede streaminglisten for ottende år i træk',
  ['Vai Amor', 'Gilli', '7nPTjuVySLIUlgKrzTIFdb', 0]);
n(67, MUS, '', 'Søren Torpegaard Lund gik viralt med sit ansigtsudtryk ved Eurovision. Hvem gav Danmark 12 point?',
  ['Tjekkiet', 'Sverige', 'Australien', 'Norge'],
  'Tjekkiet gav Danmark 12 point ved Eurovision 2026',
  ['Før Vi Går Hjem', 'Søren Torpegaard Lund', '2qG6vr8fMq2abvKu7qXVuQ', 45]);
n(69, MUS, '', "Alberte Winding vandt DR's sangkåring med 'Lyse nætter'. Hvilken klassiker tog andenpladsen?",
  ["'Kvinde min' – Gasolin'", "'Stor Mand' – Tobias Rahim & Andreas Odbjerg", "'Knokler Hårdt' – Gilli", "'Kald det kærlighed' – Lars Lilholt Band"],
  "'Kvinde min' af Gasolin' snuppede andenpladsen i DR's sangkåring",
  ['Lyse Nætter', 'Alberte Winding', '2qrxwBsuhtAopI7inJxW6u', 32]);
n(24, MUS, '', 'Eurovision vinder',
  ['Bulgarien', 'Israel', 'Rumænien', 'Finland'],
  'Årets sejr i Eurovision',
  ['Bangaranga', 'DARA', '6SvlfrQYzUsW5UQUpUpy26', 18]);
n(25, MUS, '', 'Danmarks mest streamede sang',
  ['Vil du noget?', 'En drøm om et menneske', 'Ham med guitaren', 'Livsforladt'],
  'Guldimund og Saveus stod bag årets mest streamede sang',
  ['Vil du noget?', 'Guldimund og Saveus', '4BDFCtjvCP99vx5bhvsFH4', 65]);
n(27, MUS, '', 'Navnet bag Danmarks mest streamede album',
  ['APHACA', 'Anton Westerlin', 'Annika', 'Gilli'],
  'VILD UNGDOM blev årets mest streamede album i Danmark',
  ['En drøm om et menneske', 'APHACA', '2DfiEXI6QlqftaxJ1wv1sb', 41]);
n(29, MUS, '', 'Vinderen af en Grammy for årets album',
  ['Bad Bunny', 'Lady Gaga', 'Kendrick Lamar', 'Sabrina Carpenter'],
  'Årets album ved Grammy-uddelingen',
  ['DtMF', 'Bad Bunny', '3sK8wGT43QFpWrvNQsrQya', 82]);
n(31, MUS, '', 'Åbnede den nye Orange Scene på Roskilde',
  ['Pil', 'Tobias Rahim', 'APHACA', 'Annika'],
  'Første koncert på den nye Orange Scene',
  ['Dronning af månen', 'Pil', '2d0qsULaWlQMZ13jlPRA1d', 52]);

// ---------- 04: HVAD SKAL DET KOSTE? (P3) ----------
n(80, FINES, '', "Firmaet bag 'Kender Du Det' lavede en farlig video om alkoholsmugling på festival. Hvad lød bøden på?",
  ['140.000 kr.', '45.000 kr.', '275.000 kr.', '500.000 kr.'],
  'Kender Du Det ApS fik en bøde på 140.000 kr. ved Retten i Odense',
  ['Shots', 'LMFAO feat. Lil Jon', '1V4jC0vJ5525lEF1bFgPX2', 52]);
n(81, FINES, '', 'Brøndby-fans malede graffiti på FC Midtjyllands hjemmebane MCH Arena. Hvad kostede det pr. person?',
  ['6.500 kr.', '2.500 kr.', '15.000 kr.', '30.000 kr.'],
  'De tre Brøndby-fans fik 10 dagbøder à 650 kr. (6.500 kr. pr. person)',
  ['Paint It, Black', 'The Rolling Stones', '63T7DJ1AFDD6Bn8VzG6JE8', 15]);
n(82, FINES, '', 'Badetøjsmærket Copenhagen Cartel kunne ikke dokumentere plast fra verdenshavene. Hvad kostede bøden?',
  ['500.000 kr.', '150.000 kr.', '1.200.000 kr.', '2.500.000 kr.'],
  'Copenhagen Cartel fik en bøde på 500.000 kr. for greenwashing',
  ['Cake By The Ocean', 'DNCE', '42ftjU4cTN5UTRksyqBKZJ', 44]);

// ---------- 05: HVEM HAR SAGT DET? (P3) ----------
n(83, QUOTES, '', 'Prisvinder fra scenen: »Jeg ved godt, den er tung. Jeg har jo vundet den før.« Hvem sagde det?',
  ['Guldimund', 'Jonas Vingegaard', 'Mathias Gidsel', 'Tobias Rahim'],
  'Guldimund sagde det på scenen ved P3 Guld',
  ['The Best', 'Tina Turner', '6pPWRBubXOBAHnjl5ZIujB', 65]);
n(84, QUOTES, '', 'I en dokumentar: »Hvis jeg ikke havde en ironisk distance til alt det her, så kunne jeg fandme godt blive arrogant«',
  ['Rasmus Søndergaard', 'Alex Vanopslagh', 'Thomas Bo Larsen', 'Anders Matthesen'],
  "Rasmus Søndergaard udtalte det i dokumentaren 'Chat'",
  ["You're So Vain", 'Carly Simon', '6BYbnQDsqmooajC6LCpuxD', 43]);
n(86, QUOTES, '', 'I en viral 2026-video: »Jeg ved ikke engang, hvordan jeg skal angribe den.« Hvem sagde det?',
  ['McDonald’s topchef om en burger', 'Mette Frederiksen om regeringsdannelsen', 'En deltager i Bagedysten om en kage', 'En landstræner om en VM-modstander'],
  "McDonald's topchef Chris Kempczinski kæmpede med en Big Arch-burger",
  ['Fat', '"Weird Al" Yankovic', '4is3oF4FlWmedh3TK6Ke7z', 25]);

// ---------- FOLK VI MISTEDE ----------
n(37, DEAD, '', 'RIP',
  ['Dolly Parton', 'Bonnie Tyler', 'Tina Turner', 'Loretta Lynn'],
  'Farvel til en countrylegende',
  ['9 to 5', 'Dolly Parton', '4w3tQBXhn5345eUXDGBWZG', 32]);
n(38, DEAD, '', 'RIP2',
  ['Clint Eastwood', 'Michael Caine', 'Patrick Stewart', 'Robert Redford'],
  'Farvel til en westernstjerne',
  ['Clint Eastwood', 'Gorillaz', '1RKUoGiLEbcXN4GY4spQDx', 13]);
n(40, DEAD, '', 'RIP3',
  ['Johnny Reimar', 'Bjørn Tidmand', 'John Mogensen', 'Gustav Winckler'],
  'Farvel til en dansktopstjerne',
  ['Du burde købe dig en tyrolerhat', 'Johnny Reimar', '1IlFuHuL43LQjiaG6jv4vs', 25]);

// ---------- SPORT ----------
n(41, SPORT, '', '40 års tørke blev brudt i foråret med vild fodboldfest. Hvem vandt det danske mesterskab?',
  ['AGF', 'FC Midtjylland', 'OB', 'AaB'],
  'AGF vandt sit første danske mesterskab i 40 år',
  ['Malaga', 'Thomas Helmig', '4cwipyLLmLtqsOhFP8EkCS', 25]);
n(70, SPORT, '', 'Ved vinter-OL i Italien vandt Danmark sin første vinter-OL-medalje i 28 år. I hvilken sport?',
  ['Speedskating', 'Curling', 'Bobslæde', 'Skeleton'],
  'Viktor Hald Thorup sikrede dansk vinter-OL-medalje i speedskating',
  ["Don't Stop Me Now", 'Queen', '1NHWG8zxSEypSRF3UufrnO', 38]);
n(42, SPORT, '', 'Løbet, Jonas Vingegaard vandt i maj',
  ["Giro d'Italia", 'Tour de France', 'Vuelta a España', 'Paris-Nice'],
  'Vingegaards store sejr i maj',
  ['Pretty in Pink', 'The Psychedelic Furs', '1K1TFdBh7NrDyKiwiJEmsy', 44]);
n(45, SPORT, '', 'Rekorden, der blev sat i London',
  ['Et maraton under to timer', 'Den længste tenniskamp', 'Det højeste stangspring', 'Flest mål i en fodboldkamp'],
  'En historisk tid i London',
  ['Harder, Better, Faster, Stronger', 'Daft Punk', '5W3cjX2J3tjhG8zb6u0qHn', 93]);

// ---------- GOOGLE TRENDS ----------
// Vi udelader Christian Eriksen fra årets søgninger og Dolly Parton og Andrea Vagn Jensen fra underholdning.
// Googles Year in Search 2026 for Danmark. Samme svar på to lister er sprunget over, og næste plads er rykket op.
n(49, TREND, 'Årets søgninger', 'Hvilken søgning steg mest i popularitet?',
  ['Kandidattest', 'Solformørkelse', 'Sønderthon 2.0', 'Fødevarecheck'],
  'Årets hurtigst voksende søgning i Danmark',
  ['Take A Chance On Me', 'ABBA', '5BckPAYcKEJuYs1eV1BHHe', 12], true);
n(50, TREND, 'Personer', 'Hvilket navn steg mest i popularitet på Google?',
  ['Christian Eriksen', 'Dolly Parton', 'Andrea Vagn Jensen', 'Cecilie Liv Hansen'],
  'Årets navn på Google Trends',
  ['Heart Of Glass', 'Blondie', '4v2rkl1mC3zVAz0nXMx9r4', 40], true);
n(51, TREND, 'Underholdning', 'Hvad steg mest i popularitet inden for underholdning?',
  ['GTA 6', 'Alle Elsker Rasmus', 'Hayden Panettiere', 'The Odyssey'],
  'Årets topsøgning inden for underholdning',
  ['Run Away With Me', 'Carly Rae Jepsen', '7xGfFoTpQ2E7fRF5lN10tr', 0], true);
n(52, TREND, 'Hvorfor …?', 'Hvilket hvorfor-spørgsmål steg mest i popularitet?',
  ['Hvorfor pinse?', 'Hvorfor må man ikke kigge på solformørkelse?', 'Hvorfor angreb USA Venezuela?', 'Hvorfor har Macron solbriller på?'],
  'Årets hvorfor-spørgsmål',
  ['Oh Happy Day', 'The Edwin Hawkins Singers', '0IuRMZDjB97rSGrhQsiMMz', 20], true);
n(53, TREND, 'Hvad …?', 'Hvilket hvad-spørgsmål steg mest i popularitet?',
  ['Hvad er en kongelig undersøger?', 'Hvad tid er der solformørkelse?', 'Hvad er hantavirus?', 'Hvad skal jeg stemme?'],
  'Årets hvad-spørgsmål',
  ['Royals', 'Lorde', '4SDWMFvYJKtK1QPhIOeZhd', 42], true);
n(54, TREND, 'Hvem …?', 'Hvilket hvem-spørgsmål steg mest i popularitet?',
  ['Hvem vandt valget?', 'Hvem får fødevarecheck?', 'Hvem vandt Eurovision?', 'Hvem skal jeg stemme på?'],
  'Årets hvem-spørgsmål',
  ['We Are the Champions', 'Queen', '0saBeiGcu2dECTvAknHPzL', 80], true);

export default list;
