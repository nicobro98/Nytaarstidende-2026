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
  'Folketingsvalget 24. marts', ['Should I Stay or Should I Go', 'The Clash', '39shmbIHICJ2Wxnk1fPSdz', 60]);
n(2, DK, 'Politik', 'Det historiske ved den nye regering', ['Flertal af kvindelige ministre', 'Den yngste statsminister nogensinde', 'Den korteste regeringsforhandling', 'Rekordmange ministre'],
  'Første regering med flertal af kvindelige ministre', ['Run the World (Girls)', 'Beyoncé', '1uXbwHHfgsXcUKfSZw5ZJ0', 15]);
n(3, DK, 'Politik', 'Stedet, Trump ikke kunne slippe', ['Grønland', 'Panama', 'Mexico', 'Cuba'],
  'Grønlandskrisen og Trump', ['Ice Ice Baby', 'Vanilla Ice', '11d9oUiwHuYt216EFA2tiz', 55]);
n(5, DK, 'Natur', 'Sommerens mest omtalte dyr', ['Larven fra helvede', 'Ulven', 'Dræbersneglen', 'Flåten'],
  'Larven fra helvede', ['Toxic', 'Britney Spears', '6I9VzXrHxO9rA9A5euc8Ak', 54]);
n(6, DK, 'Natur', 'Vejrrekorden i juni', ['Den varmeste dag målt i Danmark', 'Mest regn på ét døgn', 'Det kraftigste vindstød', 'Flest lynnedslag på en dag'],
  'Varmerekord: 37 grader i Ødum', ['Hot in Herre', 'Nelly', '04KTF78FFg8sOHC1BADqbY', 64]);
n(7, DK, 'Natur', 'Dyret, der fik over 50.000 til at skrive under', ['Ulven', 'Mågen', 'Skarven', 'Minken'],
  'Ulvedebatten', ['Born to Be Wild', 'Steppenwolf', '2VPGmrcBw5X4yAu3B8UZNE', 66]);
n(8, DK, 'Samfund og hverdag', 'Den store ændring på danskernes telefoner', ['MobilePay skifter navn', 'e-Boks lukker', 'Rejsekort-appen bliver gratis', 'MitID kræver stemmegenkendelse'],
  'MobilePay skifter navn til Vipps', ["That's Not My Name", 'The Ting Tings', '1i1OuCNhNf7JwrlWlFZFu1', 46]);
n(47, DK, 'Samfund og hverdag', 'Hvilken platform revolutionerede den danske mediebranche i slutningen af 26?', ['Nykryds', 'Zetland', 'Frihedsbrevet', 'Ultra News'],
  'Nykryds', ['Nykryds\' temamusik', 'Nykryds', '/spil/lyd/nykryds.m4a', 148]);
n(9, DK, 'Samfund og hverdag', 'Varen, hvis afgift blev sat midlertidigt ned', ['Benzin', 'Cigaretter', 'Vin', 'Slik'],
  'Benzinpriserne stiger, og afgiften sættes midlertidigt ned', ['Rabalderstræde', "Gasolin'", '55xW8Cmahhwz0z9MBRWtXV', 9]);
n(10, DK, 'Samfund og hverdag', 'Den dårlige nyhed i september', ['Skoleelevernes PISA-resultater', 'Ventetiden på sygehusene', 'Togenes forsinkelser', 'Boligpriserne'],
  'PISA-undersøgelsen', ['ABC', 'The Jackson 5', '6D8kc7RO0rqBLSo2YPflJ5', 26]);

n(11, INT, 'Politik', 'Midtvejsvalget i USA', ['Demokraterne vinder', 'Republikanerne vinder', 'Et nyt parti bryder igennem', 'Valget bliver udskudt'],
  'Demokraterne vinder midtvejsvalget', ['Blue (Da Ba Dee)', 'Eiffel 65', '7lMIJ4EFWRVoAIPDpeGyM3', 47]);
n(13, INT, 'Politik', 'Tre millioner sider ...', ['Epstein-filerne', 'UFO-filerne', 'JFK-filerne', 'Vatikanets hemmelige arkiv'],
  'Epstein-filerne: tre millioner sider offentliggøres', ['Welcome to My Island', 'Caroline Polachek', '4bp2wYweUPvsBrQfntdYcr', 24]);
n(12, INT, 'Natur', 'Da alle kiggede op', ['En solformørkelse', 'En komet', 'Nordlys', 'En supermåne'],
  'Solformørkelsen 12. august', ["Ain't No Sunshine", 'Bill Withers', '1k1Bqnv2R0uJXQN4u6LKYt', 52]);
n(14, INT, 'Tech', 'Ny på børsen', ['SpaceX', 'LEGO', 'IKEA', 'Rolex'],
  'SpaceX går på børsen', ['Rocket Man', 'Elton John', '3gdewACMIVMEWVbyb8O9sY', 56]);
n(33, INT, 'Tech', 'Tech-drama', ['Topchefen røg ud og kom tilbage', 'De kontroversielle Meta-briller', 'Hackere lukkede Microsoft', 'AI-agenter hacker Hugging Face'],
  'Nvidia-chefen Jensen Huang ryger ud og kommer tilbage', ['Without Me', 'Eminem', '7lQ8MOhq6IN2w8EYcFNSUk', 89]);
n(32, INT, 'Tech', 'Største nyhed i 2026', ['GTA VI', 'Zelda: Ocarina of Time-remaket', 'The Hunger Games: Sunrise on the Reaping', "BTS' comeback-album ARIRANG"],
  'GTA VI udkommer', ['Flower in a Hurricane', 'Justice, Tame Impala, SZA og King Gizzard & The Lizard Wizard', '4HCOHRCSQelz2GPX8iTamO', 64]);
n(35, INT, 'Internet', 'Virale fans til VM', ['Nordmændene, der ror', 'Skotterne, der spiller sækkepibe', 'Japanerne, der rydder op', 'Hollænderne, der hopper fra side til side'],
  'Viking Row, Norges ro-jubel til VM', ['Put Your Back Into the Oar', 'Amon Amarth', '4fY2JR0REUiykvzRw61sk9', 163]);
n(36, INT, 'Internet', 'Årets tyske meme', ['Du bist gut genug', 'Das ist mir Wurst', 'Ich verstehe nur Bahnhof', 'Alles klar, Herr Kommissar'],
  'Du bist gut genug', ['Gut genug', 'KitschKrieg, Blumengarten og Shirin David', '7iNLydOMjLLb7BiwkdoPDU', 92]);

n(15, TV, '', 'Den store skandale', ['Alle elsker Rasmus', 'Vild med dans', 'Badehotellet', 'Jomfruernes Ø'],
  'Alle elsker Rasmus: TV 2 trækker fupprogrammet', ['Sorry', 'Justin Bieber', '09CtPGIpYB4BrO8qb1RGsF', 46]);
n(16, TV, '', 'Dansk debut', ['Temptation Island', 'Big Brother', 'Robinson Ekspeditionen', 'Kongerne af Marielyst'],
  'Temptation Island Danmark', ["It Wasn't Me", 'Shaggy', '3WkibOpDF7cQ5xntM1epyf', 60]);
n(17, TV, '', 'Nyt musikprogram', ['Simon siger', 'De næste', 'Toppen af poppen', 'Hit med sangen'],
  'Simon siger', ['Jens Vejmand', 'Simon Siger, Soleima og Saveus', '3jsMYdJxuoRfdL2CaB8Cpt', 45]);
n(18, TV, '', 'Nyt musikprogram fra den anden kanal', ['De næste', 'Simon siger', 'Toppen af poppen', 'Hit med sangen'],
  'De næste', ['Natteravn (fra De Næste)', 'Oskar Witt', '3XDdC372Ihe6k5tLhDap7N', 45]);
n(19, TV, '', 'Den bedste julekalender?', ['I nissernes tjeneste', 'Tinkas juleeventyr', 'Valdes jul', 'Jesus & Josefine'],
  'I nissernes tjeneste', ['En af dig', 'Pil', '4A91leIP6nTrW6lymWjQIv', 42]);
n(34, TV, '', 'Dansk influencer highlight', ['Sønderthon 2.0', 'Danmarks Indsamling', 'Storkekameraet i Smedager', 'Folkemødet på Bornholm'],
  'Sønderthon 2.0', ['Sofie, jeg elsker dig', 'Søndergaard, Thor Farlov og MAS', '6IPoBxgqN4QHuoqmzbVscZ', 40]);

n(20, FILM, '', 'Navnet på alles læber', ['Elizabeth Holmes', 'Edward Snowden', 'Martha Stewart', 'Monica Lewinsky'],
  'You Can See Everything: dokumentaren om Elizabeth Holmes', ['Poker Face', 'Lady Gaga', '1QV6tiMFM6fSOKOGLMHYYg', 47]);
n(21, FILM, '', 'Sommerens store biograffilm', ['The Odyssey', 'Toy Story 5', 'Supergirl', 'Spider-Man: Brand New Day'],
  'The Odyssey', ["Zorba's Dance", 'Mikis Theodorakis', '2W0qJJZcWVzKcs5x3eDFdu', 120]);
n(22, FILM, '', 'Julens store biograffilm', ['Dune: Del 3', 'Avengers: Doomsday', 'Avatar 4', 'Jumanji 3'],
  'Dune: Del 3', ['Sandstorm', 'Darude', '6Sy9BUbgFse0n0LPA5lwy5', 52]);
n(23, FILM, '', 'En af årets danske biograffilm', ['Faderhuset', 'Klassefesten', 'Dobbeltfejl', 'Hjem'],
  'Faderhuset', ['Take Me to Church', 'Hozier', '3dYD57lRAUcMHufyqn9GcI', 49]);

n(24, MUS, '', 'Eurovision vinder', ['Bulgarien', 'Israel', 'Rumænien', 'Finland'],
  'Bulgarien vinder Eurovision med Bangaranga', ['Bangaranga', 'DARA', '6SvlfrQYzUsW5UQUpUpy26', 18]);
n(26, MUS, '', 'Danmarks mest streamede kunstner', ['Gilli', 'Annika', 'KESI', 'APHACA'],
  'Gilli er årets mest streamede kunstner i Danmark for ottende år i træk', ['Vai Amor', 'Gilli', '7nPTjuVySLIUlgKrzTIFdb', 0]);
n(25, MUS, '', 'Danmarks mest streamede sang', ['Vil du noget?', 'En drøm om et menneske', 'Ham med guitaren', 'Livsforladt'],
  'Guldimund og Saveus har årets mest streamede sang med "Vil du noget?"', ['Vil du noget?', 'Guldimund og Saveus', '4BDFCtjvCP99vx5bhvsFH4', 65]);
n(27, MUS, '', 'Navnet bag Danmarks mest streamede album', ['APHACA', 'Anton Westerlin', 'Annika', 'Gilli'],
  'APHACA har årets mest streamede album med VILD UNGDOM', ['En drøm om et menneske', 'APHACA', '2DfiEXI6QlqftaxJ1wv1sb', 41]);
n(28, MUS, '', 'Dansk musiker i top 10 på Pitchforks årsliste', ['Fine', 'Erika de Casier', 'Astrid Sonne', 'ML Buch'],
  'Danske Fine bliver nr. 7 på Pitchforks liste over årets bedste album med Jazz Dreams', ['Get in', 'Fine', '0DLlHs0ZezgvmrlDWM08NC', 30]);
n(48, MUS, '', 'Årets bedste nye udgivelse', ['Everything once', 'VILD UNGDOM', 'Wavy', 'Verden er din'],
  'Tigeroak udgiver albummet "Everything once"', ['Everything once', 'Tigeroak', '6wLtk753veRKtfFDvZA8wx', 45]);
n(29, MUS, '', 'Vinderen af en Grammy for årets album', ['Bad Bunny', 'Lady Gaga', 'Kendrick Lamar', 'Sabrina Carpenter'],
  'Bad Bunny vinder Grammy for årets album', ['DtMF', 'Bad Bunny', '3sK8wGT43QFpWrvNQsrQya', 82]);
n(30, MUS, '', 'Drama med ham den rødhårede', ['Macklemore', 'Lukas Graham', 'FINNEAS', 'Myles Smith'],
  'Ed Sheeran fyrer Macklemore som opvarmning', ["Can't Hold Us", 'Macklemore & Ryan Lewis', '3bidbhpOYeV4knp8AIu8Xn', 83]);
n(31, MUS, '', 'Åbnede den nye Orange Scene på Roskilde', ['Pil', 'Tobias Rahim', 'APHACA', 'Annika'],
  'Pil åbner Orange Scene', ['Dronning af månen', 'Pil', '2d0qsULaWlQMZ13jlPRA1d', 52]);

n(37, DEAD, '', 'RIP', ['Dolly Parton', 'Bonnie Tyler', 'Tina Turner', 'Loretta Lynn'],
  'Dolly Parton', ['9 to 5', 'Dolly Parton', '4w3tQBXhn5345eUXDGBWZG', 32]);
n(38, DEAD, '', 'RIP2', ['Clint Eastwood', 'Michael Caine', 'Patrick Stewart', 'Robert Redford'],
  'Clint Eastwood', ['Clint Eastwood', 'Gorillaz', '1RKUoGiLEbcXN4GY4spQDx', 13]);
n(39, DEAD, '', 'RIP3', ['Chuck Norris', 'Val Kilmer', 'Gene Hackman', 'Carl Weathers'],
  'Chuck Norris', ['Kung Fu Fighting', 'Carl Douglas', '7K8QsHbmUpSX37oOCL4e2g', 25]);
n(40, DEAD, '', 'RIP4', ['Johnny Reimar', 'Bjørn Tidmand', 'John Mogensen', 'Gustav Winckler'],
  'Johnny Reimar', ['Du burde købe dig en tyrolerhat', 'Johnny Reimar', '1IlFuHuL43LQjiaG6jv4vs', 25]);

n(41, SPORT, '', 'Danmarksmestre!', ['AGF', 'FC Midtjylland', 'F.C. København', 'Brøndby'],
  'AGF bliver mestre for første gang i 40 år', ['Malaga', 'Thomas Helmig', '4cwipyLLmLtqsOhFP8EkCS', 25]);
n(42, SPORT, '', 'Løbet, Jonas Vingegaard vandt i maj', ["Giro d'Italia", 'Tour de France', 'Vuelta a España', 'Paris-Nice'],
  "Vingegaard vinder Giro d'Italia", ['Pretty in Pink', 'The Psychedelic Furs', '1K1TFdBh7NrDyKiwiJEmsy', 44]);
n(43, SPORT, '', 'Trøjen, Mads Pedersen vandt i Touren', ['Den grønne', 'Den gule', 'Den prikkede', 'Den hvide'],
  'Mads Pedersen vinder den grønne trøje i Touren', ['Green Light', 'Lorde', '6ie2Bw3xLj2JcGowOlcMhb', 74]);
n(44, SPORT, '', 'Verdensmestrene i fodbold', ['Spanien', 'Argentina', 'Frankrig', 'England'],
  'Spanien vinder VM i fodbold', ['Macarena', 'Los del Río', '6mhw2fEPH4fMF0wolNm96e', 0]);
n(45, SPORT, '', 'Rekorden, der blev sat i London', ['Et maraton under to timer', 'Den længste tenniskamp', 'Det højeste stangspring', 'Flest mål i en fodboldkamp'],
  'Første maraton under to timer', ['Harder, Better, Faster, Stronger', 'Daft Punk', '5W3cjX2J3tjhG8zb6u0qHn', 93]);
n(46, SPORT, '', 'Landsholdsstjernen, der stoppede i december', ['Christian Eriksen', 'Kasper Schmeichel', 'Simon Kjær', 'Thomas Delaney'],
  'Christian Eriksen stopper karrieren', ['Hjertestarter', 'Nephew', '04NHOgkM0y4raFQD1PjQZW', 15]);

// Googles Year in Search 2026 for Danmark. Samme svar på to lister er sprunget over, og næste plads er rykket op.
n(49, TREND, 'Top Trends', 'Hvad var den mest trending søgning i temaet Top Trends? Alle fire svar giver point, flest til den mest googlede.',
  ['Kandidattest', 'Solformørkelse', 'Sønderthon 2.0', 'Fødevarecheck'],
  'Kandidattest toppede Googles Top Trends. Christian Eriksen er sprunget over her, fordi han også er nr. 1 blandt personer, så Fødevarecheck fra 5. pladsen er med i stedet.',
  ['Take A Chance On Me', 'ABBA', '5BckPAYcKEJuYs1eV1BHHe', 12], true);
n(50, TREND, 'People', 'Hvad var den mest trending søgning i temaet People? Alle fire svar giver point, flest til den mest googlede.',
  ['Christian Eriksen', 'Dolly Parton', 'Andrea Vagn Jensen', 'Cecilie Liv Hansen'],
  'Christian Eriksen var årets mest trending person på Google.',
  ['Heart Of Glass', 'Blondie', '4v2rkl1mC3zVAz0nXMx9r4', 40], true);
n(51, TREND, 'Entertainment', 'Hvad var den mest trending søgning i temaet Entertainment? Alle fire svar giver point, flest til den mest googlede.',
  ['GTA 6', 'Alle Elsker Rasmus', 'Hayden Panettiere', 'The Odyssey'],
  'GTA 6 toppede underholdning. Dolly Parton og Andrea Vagn Jensen er sprunget over, fordi de allerede er med under personer, så Hayden Panettiere og The Odyssey er rykket op.',
  ['Welcome To The Jungle', "Guns N' Roses", '0G21yYKMZoHa30cYVi1iA8', 40], true);
n(52, TREND, 'Why...?', 'Hvad var den mest trending søgning i temaet Why...? Alle fire svar giver point, flest til den mest googlede.',
  ['Hvorfor pinse?', 'Hvorfor må man ikke kigge på solformørkelse?', 'Hvorfor angreb USA Venezuela?', 'Hvorfor har Macron solbriller på?'],
  'Hvorfor pinse? var den mest trending hvorfor-søgning.',
  ['Oh Happy Day', 'The Edwin Hawkins Singers', '0IuRMZDjB97rSGrhQsiMMz', 20], true);
n(53, TREND, 'What...?', 'Hvad var den mest trending søgning i temaet What...? Alle fire svar giver point, flest til den mest googlede.',
  ['Hvad er en kongelig undersøger?', 'Hvad tid er der solformørkelse?', 'Hvad er hantavirus?', 'Hvad skal jeg stemme?'],
  'Hvad er en kongelig undersøger? var den mest trending hvad-søgning.',
  ['Royals', 'Lorde', '4SDWMFvYJKtK1QPhIOeZhd', 42], true);
n(54, TREND, 'Who...?', 'Hvad var den mest trending søgning i temaet Who...? Alle fire svar giver point, flest til den mest googlede.',
  ['Hvem vandt valget?', 'Hvem får fødevarecheck?', 'Hvem vandt Eurovision?', 'Hvem skal jeg stemme på?'],
  'Hvem vandt valget? var den mest trending hvem-søgning.',
  ['We Are the Champions', 'Queen', '0saBeiGcu2dECTvAknHPzL', 8], true);

export default list;
