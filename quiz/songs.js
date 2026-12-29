// SANGQUIZ 2026: rækkefølgen her er rækkefølgen i spillet.
// Flyt linjer for at ændre rækkefølge, slet et spørgsmål for at vælge det fra.
//
// n(id, kategori, underkategori, overskrift, [rigtigt svar, tre forkerte], nyhed, [titel, kunstner, lyd, start])
// Det rigtige svar står altid først her; spillet blander dem. Titel, kunstner og nyhed vises først ved afsløringen.
// lyd = Spotify-nummer eller stien til en lydfil på siden ("/spil/lyd/..."). start = det sekund, sangen går i gang fra.
// trend: svarene står fra mest til mindst trending. 1. plads giver fulde point, 2. ¾, 3. halvdelen og 4. ¼.
//
// Id'et må aldrig ændres, når et spil er i gang; quiz/likely.js henviser også til det.
const list = [];
const n = (id, cat, sub, ask, opts, news, [title, artist, src, start = 0], trend = false) => list.push({ id, cat, sub, ask, opts, news, song: { title, artist, src, start }, ...(trend ? { trend: true } : {}) });

const DK = 'Danmark', INT = 'Internationalt', TV = 'Dansk tv', FILM = 'Film', MUS = 'Musik', DEAD = 'Folk vi mistede', SPORT = 'Sport', TREND = 'Google Trends';

n(1, DK, 'Politik', 'Årets største dag på Christiansborg', ['Folketingsvalget', 'Grundlovsdag', 'Folketingets åbning', 'Finanslovsaftalen'],
  'Danmark gik til stemmeurnerne 24. marts', ['Should I Stay or Should I Go', 'The Clash', '39shmbIHICJ2Wxnk1fPSdz', 60]);
n(2, DK, 'Politik', 'Det historiske ved den nye regering', ['Flertal af kvindelige ministre', 'Den yngste statsminister nogensinde', 'Den korteste regeringsforhandling', 'Rekordmange ministre'],
  'Historisk sammensætning af den nye regering', ['Run the World (Girls)', 'Beyoncé', '1uXbwHHfgsXcUKfSZw5ZJ0', 15]);
n(3, DK, 'Politik', 'Stedet, Trump ikke kunne slippe', ['Grønland', 'Panama', 'Mexico', 'Cuba'],
  'Trump og krisen i Arktis', ['Ice Ice Baby', 'Vanilla Ice', '11d9oUiwHuYt216EFA2tiz', 55]);
n(5, DK, 'Natur', 'Sommerens mest omtalte dyr', ['Larven fra helvede', 'Ulven', 'Dræbersneglen', 'Flåten'],
  'Sommerens ubudne gæst', ['Toxic', 'Britney Spears', '6I9VzXrHxO9rA9A5euc8Ak', 54]);
n(6, DK, 'Natur', 'Vejrrekorden i juni', ['Den varmeste dag målt i Danmark', 'Mest regn på ét døgn', 'Det kraftigste vindstød', 'Flest lynnedslag på en dag'],
  '37 grader i Ødum', ['Hot in Herre', 'Nelly', '04KTF78FFg8sOHC1BADqbY', 64]);
n(7, DK, 'Natur', 'Dyret, der fik over 50.000 til at skrive under', ['Ulven', 'Mågen', 'Skarven', 'Minken'],
  'Over 50.000 skrev under', ['Born to Be Wild', 'Steppenwolf', '2VPGmrcBw5X4yAu3B8UZNE', 66]);
n(8, DK, 'Samfund og hverdag', 'Den store ændring på danskernes telefoner', ['MobilePay skifter navn', 'e-Boks lukker', 'Rejsekort-appen bliver gratis', 'MitID kræver stemmegenkendelse'],
  'Nyt navn på danskernes betalingsapp', ["That's Not My Name", 'The Ting Tings', '1i1OuCNhNf7JwrlWlFZFu1', 46]);
n(9, DK, 'Samfund og hverdag', 'Varen, hvis afgift blev sat midlertidigt ned', ['Benzin', 'Cigaretter', 'Vin', 'Slik'],
  'Midlertidig afgiftslettelse ved tanken', ['Rabalderstræde', "Gasolin'", '55xW8Cmahhwz0z9MBRWtXV', 9]);
n(10, DK, 'Samfund og hverdag', 'Den dårlige nyhed i september', ['Skoleelevernes PISA-resultater', 'Ventetiden på sygehusene', 'Togenes forsinkelser', 'Boligpriserne'],
  'Dårligt nyt for danske skoleelever', ['ABC', 'The Jackson 5', '6D8kc7RO0rqBLSo2YPflJ5', 26]);

n(11, INT, 'Politik', 'Midtvejsvalget i USA', ['Demokraterne vinder', 'Republikanerne vinder', 'Et nyt parti bryder igennem', 'Valget bliver udskudt'],
  'Magtkampen ved midtvejsvalget', ['Blue (Da Ba Dee)', 'Eiffel 65', '7lMIJ4EFWRVoAIPDpeGyM3', 47]);
n(13, INT, 'Politik', 'Tre millioner sider ...', ['Epstein-filerne', 'UFO-filerne', 'JFK-filerne', 'Vatikanets hemmelige arkiv'],
  'Tre millioner sider offentliggjort', ['Welcome to My Island', 'Caroline Polachek', '4bp2wYweUPvsBrQfntdYcr', 24]);
n(12, INT, 'Natur', 'Da alle kiggede op', ['En solformørkelse', 'En komet', 'Nordlys', 'En supermåne'],
  'Et sjældent syn på himlen 12. august', ["Ain't No Sunshine", 'Bill Withers', '1k1Bqnv2R0uJXQN4u6LKYt', 52]);
n(14, INT, 'Tech', 'Ny på børsen', ['SpaceX', 'LEGO', 'IKEA', 'Rolex'],
  'Fra rumfart til børsdebut', ['Rocket Man', 'Elton John', '3gdewACMIVMEWVbyb8O9sY', 56]);
n(33, INT, 'Tech', 'Tech-drama', ['Topchefen røg ud og kom tilbage', 'De kontroversielle Meta-briller', 'Hackere lukkede Microsoft', 'AI-agenter hacker Hugging Face'],
  'Drama på direktionsgangen hos Nvidia', ['Without Me', 'Eminem', '7lQ8MOhq6IN2w8EYcFNSUk', 89]);
n(55, INT, 'Tech', '17 millioner linjer kode', ['Riemann-hypotesen bevist med AI', 'OpenAI udgiver koden til GPT-6', 'Verdens første kunstige hjerne', 'Linux omskrevet fra bunden af AI'],
  'Anthropic-matematiker og Claude fremlægger bevis for Riemann-hypotesen i Lean', ['Hej Matematik', 'Hej Matematik', '0p0EK5lG6GcQxqYD2ZuasZ', 0]);
n(35, INT, 'Internet', 'Virale fans til VM', ['Nordmændene, der ror', 'Skotterne, der spiller sækkepibe', 'Japanerne, der rydder op', 'Hollænderne, der hopper fra side til side'],
  'En usædvanlig jubelscene på VM-tribunen', ['Put Your Back Into the Oar', 'Amon Amarth', '4fY2JR0REUiykvzRw61sk9', 163]);
n(36, INT, 'Internet', 'Årets tyske meme', ['Du bist gut genug', 'Das ist mir Wurst', 'Ich verstehe nur Bahnhof', 'Alles klar, Herr Kommissar'],
  'Årets virale klip fra Tyskland', ['Gut genug', 'KitschKrieg, Blumengarten og Shirin David', '7iNLydOMjLLb7BiwkdoPDU', 82]);

n(15, TV, '', 'Den store skandale', ['Alle elsker Rasmus', 'Vild med dans', 'Badehotellet', 'Jomfruernes Ø'],
  'TV 2 trækker fupprogrammet', ['Sorry', 'Justin Bieber', '09CtPGIpYB4BrO8qb1RGsF', 46]);
n(16, TV, '', 'Dansk debut', ['Temptation Island', 'Big Brother', 'Robinson Ekspeditionen', 'Kongerne af Marielyst'],
  'Internationalt realityformat fik dansk premiere', ["It Wasn't Me", 'Shaggy', '3WkibOpDF7cQ5xntM1epyf', 60]);
n(17, TV, '', 'Nyt musikprogram', ['Simon siger', 'De næste', 'Toppen af poppen', 'Hit med sangen'],
  'Nyt dansk musikprogram', ['Jens Vejmand', 'Simon Siger, Soleima og Saveus', '3jsMYdJxuoRfdL2CaB8Cpt', 0]);
n(18, TV, '', 'Nyt musikprogram fra den anden kanal', ['De næste', 'Simon siger', 'Toppen af poppen', 'Hit med sangen'],
  'Musik på den konkurrerende kanal', ['Natteravn (fra De Næste)', 'Oskar Witt', '3XDdC372Ihe6k5tLhDap7N', 45]);
n(19, TV, '', 'Den bedste julekalender?', ['I nissernes tjeneste', 'Tinkas juleeventyr', 'Valdes jul', 'Jesus & Josefine'],
  'December på dansk tv', ['En af dig', 'Pil', '4A91leIP6nTrW6lymWjQIv', 42]);
n(34, TV, '', 'Dansk influencer highlight', ['Sønderthon 2.0', 'Danmarks Indsamling', 'Storkekameraet i Smedager', 'Folkemødet på Bornholm'],
  'En dansk streamer samlede seerne', ['Sofie, jeg elsker dig', 'Søndergaard, Thor Farlov og MAS', '6IPoBxgqN4QHuoqmzbVscZ', 98]);

n(20, FILM, '', 'Navnet på alles læber', ['Elizabeth Holmes', 'Edward Snowden', 'Martha Stewart', 'Monica Lewinsky'],
  'Dokumentar om en omstridt iværksætter', ['Poker Face', 'Lady Gaga', '1QV6tiMFM6fSOKOGLMHYYg', 47]);
n(21, FILM, '', 'Sommerens store biograffilm', ['The Odyssey', 'Toy Story 5', 'Supergirl', 'Spider-Man: Brand New Day'],
  'Sommerens store premiere', ["Zorba's Dance", 'Mikis Theodorakis', '2W0qJJZcWVzKcs5x3eDFdu', 120]);
n(22, FILM, '', 'Julens store biograffilm', ['Dune: Del 3', 'Avengers: Doomsday', 'Avatar 4', 'Jumanji 3'],
  'Julens store premiere', ['Sandstorm', 'Darude', '6Sy9BUbgFse0n0LPA5lwy5', 205]);
n(23, FILM, '', 'En af årets danske biograffilm', ['Faderhuset', 'Klassefesten', 'Dobbeltfejl', 'Hjem'],
  'Dansk drama på det store lærred', ['Take Me to Church', 'Hozier', '3dYD57lRAUcMHufyqn9GcI', 49]);

n(24, MUS, '', 'Eurovision vinder', ['Bulgarien', 'Israel', 'Rumænien', 'Finland'],
  'Årets sejr i Eurovision', ['Bangaranga', 'DARA', '6SvlfrQYzUsW5UQUpUpy26', 18]);
n(26, MUS, '', 'Danmarks mest streamede kunstner', ['Gilli', 'Annika', 'KESI', 'APHACA'],
  'Samme kunstner toppede streaminglisten for ottende år i træk', ['Vai Amor', 'Gilli', '7nPTjuVySLIUlgKrzTIFdb', 0]);
n(25, MUS, '', 'Danmarks mest streamede sang', ['Vil du noget?', 'En drøm om et menneske', 'Ham med guitaren', 'Livsforladt'],
  'Guldimund og Saveus stod bag årets mest streamede sang', ['Vil du noget?', 'Guldimund og Saveus', '4BDFCtjvCP99vx5bhvsFH4', 65]);
n(27, MUS, '', 'Navnet bag Danmarks mest streamede album', ['APHACA', 'Anton Westerlin', 'Annika', 'Gilli'],
  'VILD UNGDOM blev årets mest streamede album i Danmark', ['En drøm om et menneske', 'APHACA', '2DfiEXI6QlqftaxJ1wv1sb', 41]);
n(28, MUS, '', 'Dansk musiker i top 10 på Pitchforks årsliste', ['Fine', 'Erika de Casier', 'Astrid Sonne', 'ML Buch'],
  'Dansk syvendeplads på Pitchforks albumliste', ['Get in', 'Fine', '0DLlHs0ZezgvmrlDWM08NC', 30]);
n(29, MUS, '', 'Vinderen af en Grammy for årets album', ['Bad Bunny', 'Lady Gaga', 'Kendrick Lamar', 'Sabrina Carpenter'],
  'Årets album ved Grammy-uddelingen', ['DtMF', 'Bad Bunny', '3sK8wGT43QFpWrvNQsrQya', 82]);
n(30, MUS, '', 'Drama med ham den rødhårede', ['Macklemore', 'Lukas Graham', 'FINNEAS', 'Myles Smith'],
  'Ed Sheeran fyrede sin opvarmning', ["Can't Hold Us", 'Macklemore & Ryan Lewis', '3bidbhpOYeV4knp8AIu8Xn', 83]);
n(31, MUS, '', 'Åbnede den nye Orange Scene på Roskilde', ['Pil', 'Tobias Rahim', 'APHACA', 'Annika'],
  'Første koncert på den nye Orange Scene', ['Dronning af månen', 'Pil', '2d0qsULaWlQMZ13jlPRA1d', 52]);

n(37, DEAD, '', 'RIP', ['Dolly Parton', 'Bonnie Tyler', 'Tina Turner', 'Loretta Lynn'],
  'Farvel til en countrylegende', ['9 to 5', 'Dolly Parton', '4w3tQBXhn5345eUXDGBWZG', 32]);
n(38, DEAD, '', 'RIP2', ['Clint Eastwood', 'Michael Caine', 'Patrick Stewart', 'Robert Redford'],
  'Farvel til en westernstjerne', ['Clint Eastwood', 'Gorillaz', '1RKUoGiLEbcXN4GY4spQDx', 13]);
n(39, DEAD, '', 'RIP3', ['Chuck Norris', 'Val Kilmer', 'Gene Hackman', 'Carl Weathers'],
  'Farvel til en kampsportsstjerne', ['Kung Fu Fighting', 'Carl Douglas', '7K8QsHbmUpSX37oOCL4e2g', 25]);
n(40, DEAD, '', 'RIP4', ['Johnny Reimar', 'Bjørn Tidmand', 'John Mogensen', 'Gustav Winckler'],
  'Farvel til en dansktopstjerne', ['Du burde købe dig en tyrolerhat', 'Johnny Reimar', '1IlFuHuL43LQjiaG6jv4vs', 25]);

n(41, SPORT, '', 'Danmarksmestre!', ['AGF', 'FC Midtjylland', 'F.C. København', 'Brøndby'],
  'Første mesterskab i 40 år', ['Malaga', 'Thomas Helmig', '4cwipyLLmLtqsOhFP8EkCS', 25]);
n(42, SPORT, '', 'Løbet, Jonas Vingegaard vandt i maj', ["Giro d'Italia", 'Tour de France', 'Vuelta a España', 'Paris-Nice'],
  'Vingegaards store sejr i maj', ['Pretty in Pink', 'The Psychedelic Furs', '1K1TFdBh7NrDyKiwiJEmsy', 44]);
n(43, SPORT, '', 'Trøjen, Mads Pedersen vandt i Touren', ['Den grønne', 'Den gule', 'Den prikkede', 'Den hvide'],
  'Mads Pedersen vandt en trøje i Touren', ['Green Light', 'Lorde', '6ie2Bw3xLj2JcGowOlcMhb', 74]);
n(44, SPORT, '', 'Verdensmestrene i fodbold', ['Spanien', 'Argentina', 'Frankrig', 'England'],
  'Kampen om VM-guldet', ['Macarena', 'Los del Río', '6mhw2fEPH4fMF0wolNm96e', 0]);
n(45, SPORT, '', 'Rekorden, der blev sat i London', ['Et maraton under to timer', 'Den længste tenniskamp', 'Det højeste stangspring', 'Flest mål i en fodboldkamp'],
  'En historisk tid i London', ['Harder, Better, Faster, Stronger', 'Daft Punk', '5W3cjX2J3tjhG8zb6u0qHn', 93]);
n(46, SPORT, '', 'Landsholdsstjernen, der stoppede i december', ['Christian Eriksen', 'Kasper Schmeichel', 'Simon Kjær', 'Thomas Delaney'],
  'En landsholdsprofil sagde farvel i december', ['Hjertestarter', 'Nephew', '04NHOgkM0y4raFQD1PjQZW', 15]);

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
