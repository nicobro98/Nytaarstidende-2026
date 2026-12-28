// Overraskelseskort, Desertøren og Muldvarperne. Al tilfældighed og alle hemmeligheder bor her på serveren.
// g.ev er det, der sker lige nu. Kun evView() bestemmer, hvad en telefon eller værten får at se.
import { NEWS, REST } from './likely.js';
import SONGS from './songs.js';
const trendSong = id => SONGS.find(s => s.id === id)?.trend;

// Et rigtigt svar giver 5000 point i første sekund og 3000 i det sidste, så beløbene svarer til ½-2 sange.
export const VALUE = { tax: 1500, box: 5000, share: 2500, steal: 5000, bomb: 4000, desert: 1500, mole: 250, moleMax: 30, bid: 250 };
const nf = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const TEMPO = 1; // testene sætter farten op
const DRAW = 16000, WHEEL = 14500, VOTE = 15000, RESULT = 7000, BID = 25000; // DRAW og WHEEL følger animationerne i spil/kort.js og spil/wheel.js
const QUIZ = 30000, LEAD = 3000; // Kahoot-versionen: svartid, og et forspring mens sangen går i gang
const ms = x => x * TEMPO, rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

export const CARDS = {
  uddel: ['DU BESTEMMER!', 'Hjulet vælger en spiller, der bestemmer, hvilken modstander der skal bunde én genstand.'],
  bund: ['BUND!', 'Hjulet vælger et hold. Hele holdet bunder.'],
  rov: ['MENNESKEROV', 'Hjulet vælger et hold. De stjæler en spiller fra et andet hold.'],
  likely: ['MOST LIKELY', 'Fem udsagn. Alle stemmer. Vinderen drikker.'],
  gidsel: ['GIDSLET', 'Hjulet vælger kidnapperne. De tager en modstander som gidsel.'],
  dom: ['DOMMEDAGSHJULET', 'Ét hold mister ALLE deres point.'],
  skat: ['SKATTEFAR', `Førerholdet betaler ${nf(VALUE.tax)} point til hvert af de andre hold.`],
  boks: ['DEN SORTE BOKS', `Plus eller minus ${nf(VALUE.box)} point. Behold den, eller giv den væk.`],
  del: ['DEL ELLER STJÆL', 'Hjulet vælger to hold. De vælger i hemmelighed.'],
  bombe: ['BOMBEN', `Send den til et andet hold, før den springer. Den koster ${nf(VALUE.bomb)} point.`],
  auktion: ['AUKTIONEN', 'Hjulet vælger et hold. De skal sælge en af deres egne.'],
};
const EARLY = ['rov', 'likely', 'auktion'], ANY = ['bund', 'uddel', 'gidsel', 'skat', 'boks', 'del', 'bombe'];
const WORDS = [['hybridkrig', /hybrid\s*-?krig/], ['synergi', /synergi/], ['lurendrejer', /lurendrej/], ['maxxe', /maxx/]];
const and = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' og ' + a.at(-1));
const people = ms => ms.map(({ id, name, char }) => ({ id, name, char }));

// Hvilke sange (0-baseret) der afbrydes: Dommedag lige før slutningen.
// Planen går altid op: alle kort, hvis der er sange nok, ellers så mange, der er plads til.
// Er der færre kort (fx når alle spiller alene), bliver der lidt længere imellem, så de stadig rækker hele aftenen.
export function plan(n, cards = Object.keys(CARDS).length, dom = true) {
  if (n < 4 || !cards) return { list: [], doom: -1, half: n };
  const end = n - 2 - (n > 40 ? rnd(3) : 0), count = Math.min(cards, Math.floor(end / 2)), max = count > 1 ? Math.max(4, Math.ceil((end - 6) / (count - 1))) : 4;
  const low = Math.max(1, end - (count - 1) * max), high = Math.max(low, Math.min(4, end - (count - 1) * 2));
  const first = count > 1 ? low + rnd(Math.min(3, high - low + 1)) : dom ? end : 1 + rnd(end), gaps = Array(Math.max(0, count - 1)).fill(2);
  for (let left = count > 1 ? end - first - 2 * gaps.length : 0; left > 0; left--) gaps[pick(gaps.flatMap((g, i) => (g < max ? [i] : [])))]++;
  const at = [first]; for (const g of gaps) at.push(at.at(-1) + g);
  return { list: dom ? at.slice(0, -1) : at, doom: dom ? end : -1, half: Math.max(Math.floor(n / 2), (at[2] ?? n) + 1) };
}

export class Cards {
  constructor(room) { this.room = room; }
  get g() { return this.room.g; }
  team(id) { return this.g.teams.find(t => t.id === id); }
  find(id) { for (const t of this.g.teams) { const m = t.members.find(p => p.id === id); if (m) return { m, t }; } }
  name(t) { return t.members.map(m => m.name).join(' + '); }
  points() { const s = this.room.scores(true); return Object.fromEntries(this.g.teams.map(t => [t.id, s[t.id].score])); }

  start() {
    const g = this.g;
    Object.assign(g, { deck: g.nokort ? [] : shuffle(Object.keys(CARDS)), cardWait: false, adj: [], fired: [], lastCard: -9, paused: -1, cardDue: 0, ev: null, undo: [], lone: g.nokort ? null : {}, reveal: [], claims: [], slots: g.nokort ? { list: [], doom: -1, half: g.order.length } : plan(g.order.length, Object.keys(CARDS).filter(k => this.can(k)).length, this.can('dom')) }); // kun kort, der kan lade sig gøre med de hold, der er
    g.opt = null; this.deal();
    const w = pick(WORDS);
    g.mole = !g.nomuld && g.teams.length > 1 ? { team: pick(g.teams).id, word: w[0], n: 0, last: 0, open: false, claimed: [], solved: false, paid: false } : null;
    this.track();
  }

  deal() { this.g.opt ??= Object.fromEntries(this.g.order.map(id => [id, shuffle([0, 1, 2, 3])])); } // svarenes rækkefølge, 0 er det rigtige

  // ---------- fortryd ----------
  snap(label) {
    const g = this.g, { adj, deck, lone, reveal, mole, claims } = g;
    g.undo.push(JSON.stringify({ label, adj, deck, lone, reveal, mole, claims, mem: g.teams.map(t => [t.id, t.members]) })); if (g.undo.length > 12) g.undo.shift();
  }
  undo() {
    const g = this.g; if (!g.undo?.length) return;
    const { label, mem, ...rest } = JSON.parse(g.undo.pop()), taps = g.mole?.n; Object.assign(g, rest); if (g.mole && taps > g.mole.n) g.mole.n = taps;
    for (const [id, members] of mem) { const t = this.team(id); if (t) t.members = members; }
    g.ev = null; return true;
  }

  // ---------- point og holdskift ----------
  add(id, d, why) { if (d) this.g.adj.push({ team: id, d, why }); }
  lose(id, amount, why) { const d = Math.min(amount, this.points()[id]); this.add(id, -d, why); return d; }
  pay(from, to, amount, why) { const d = this.lose(from, amount, why); this.add(to, d, why); return d; }
  move(memberId, toId) {
    const f = this.find(memberId), to = this.team(toId); if (!f || !to || f.t === to || f.t.members.length < 2) return false;
    f.t.members = f.t.members.filter(p => p !== f.m); to.members.push(f.m); this.track(); return true;
  }
  gone(id) { // et hold er fjernet: intet må pege på det bagefter
    const g = this.g; if (!g.slots) return; g.undo = []; g.claims = g.claims.filter(c => c.team !== id);
    if (g.mole?.team === id) { if (g.phase === 'ready' && g.teams.length > 1) g.mole.team = pick(g.teams).id; else g.mole = null; }
    this.track();
  }
  // Nedtælling til Desertøren for hold, der ER BLEVET til én person. Tallet sendes aldrig til nogen.
  track() {
    const g = this.g; if (!g.lone) return;
    for (const t of g.teams) { if (t.members.length > 1) { t.had = true; delete g.lone[t.id]; } else if (t.had && !g.lone[t.id]) g.lone[t.id] = { from: g.cur, need: 1 + rnd(4) }; }
    for (const id of Object.keys(g.lone)) if (!this.team(id)) delete g.lone[id];
  }

  // ---------- hvornår ----------
  arm(i) { // kaldes, når en sang starter
    const g = this.g, s = g.slots; g.cardDue = 0; g.cardWait = false; if (!s || g.fired.includes(i)) return;
    const doom = i === s.doom; if (!doom && !s.list.includes(i)) return;
    if (g.lastCard === i - 1) { if (doom) { if (i + 1 < g.order.length) s.doom = i + 1; } else if (i + 1 < (s.doom < 0 ? g.order.length : s.doom - 1)) s.list = s.list.map(x => (x === i ? i + 1 : x)); return; } // aldrig to i træk
    g.cardWait = true; // kortet venter, til svaret er vist
  }
  // ---------- uret ----------
  shut() { const g = this.g; g.open = false; if (g.cardWait) { g.cardWait = false; g.cardDue = Date.now() + ms(6000 + rnd(4000)); } }
  clock() { // uret går kun, mens der kan svares, og står stille under et kort
    const g = this.g; if (!g.open || g.phase !== 'q') { g.ends = 0; return; }
    if (g.ev) { if (g.ends) { g.left = Math.max(1000, g.ends - Date.now()); g.ends = 0; } } else if (!g.ends) g.ends = Date.now() + (g.left || ms(QUIZ + LEAD));
  }
  worth() { const sek = 30 - (this.g.ends - Date.now()) / ms(QUIZ) * 30; return 5000 - Math.round(2000 * Math.min(1, Math.max(0, (sek - 1) / 28))); } // 5000 i første sekund, jævnt ned til 3000 i det sidste
  can(k) {
    const ts = this.g.teams, big = ts.filter(t => t.members.length > 1); if (!ts.length) return false;
    if (k === 'rov') return ts.some(t => big.some(b => b !== t)); if (k === 'auktion') return big.length > 0 && ts.length > 1;
    if (k === 'bund') return true; if (k === 'likely') return ts.flatMap(t => t.members).length > 1; return ts.length > 1;
  }
  choose() {
    const g = this.g, has = a => a.filter(k => g.deck.includes(k) && this.can(k));
    if (g.cur === g.slots.doom) return has(['dom'])[0];
    if (g.cur >= g.slots.half) return pick(has(ANY)) ?? pick(has(EARLY));
    const must = has(EARLY), left = g.slots.list.filter(i => i >= g.cur && i < g.slots.half && !g.fired.includes(i)).length;
    return pick(left <= must.length ? must : [...must, ...has(ANY)]) ?? pick(has(ANY));
  }
  trigger(card) {
    const g = this.g; g.cardDue = 0; g.cardWait = false; g.fired.push(g.cur); card ??= this.choose(); if (!card || !g.deck.includes(card) || !this.can(card)) return false;
    this.snap(CARDS[card][0]); const n = 10; g.deck = g.deck.filter(k => k !== card); g.lastCard = g.cur;
    g.ev = { id: g.nextId++, card, stage: 'draw', at: Date.now() + 300, n, due: Date.now() + ms(DRAW) }; return true;
  }
  pause() { // mellem to sange: højst én ting ad gangen, efter sidste sang tømmes køen
    const g = this.g, last = g.cur === g.order.length - 1; if (!g.slots || !last && (g.lastCard === g.cur || g.paused === g.cur)) return false;
    const go = (card, label, fn) => { this.snap(label); g.paused = g.cur; g.ev = { id: g.nextId++, card, pause: true, at: Date.now() }; fn(g.ev); return true; };
    if (g.claims.length) return go('mole', 'Anklagen', ev => this.judge(ev));
    const first = g.reveal[0]; if (first?.first && (last || g.cur >= first.from + 2)) return go('expose', 'Afsløringen', ev => this.expose(ev));
    const due = Object.entries(g.lone ?? {}).filter(([, l]) => g.cur - l.from >= l.need).sort((a, b) => a[1].from + a[1].need - b[1].from - b[1].need)[0];
    if (due) return go('desert', 'Desertøren', ev => this.desert(ev, due[0]));
    if (g.mole && !g.mole.open && g.cur + 1 >= g.order.length / 2) return go('mole', 'Muldvarpe-beskeden', () => { g.mole.open = true; this.done('MULDVARPE!', 'Der er muldvarper iblandt os. Hvert hold kan anklage ét hold, én gang, og skal også gætte deres hemmelige ord. Knappen ligger på telefonen.'); });
    return false;
  }

  // ---------- fælles trin ----------
  wait(t) { this.g.ev.due = Date.now() + ms(t); this.g.ev.until = this.g.ev.due; }
  show(stage, head, text, figs = [], more = {}) { const ev = this.g.ev; Object.assign(ev, { stage, at: Date.now(), due: 0, until: 0, scr: { head, text, figs: people(figs), ...more } }); }
  done(head, text, figs, more) { this.show('done', head, text, figs, more); return true; }
  spin(list, next, title, doom) { // list: hold eller {m,t}
    const ev = this.g.ev, i = doom ? 0 : rnd(list.length), names = list.map(x => (x.m ? x.m.name : this.name(x)));
    const w = { solo: true, at: Date.now() + 700, seed: rnd(1e9), p: 0, penalties: [{ text: title }], names, chars: list.map(x => (x.m ? [x.m.char] : x.members.map(m => m.char))), w: i };
    if (doom) { w.doom = doom.i; w.free = doom.text; }
    Object.assign(ev, { stage: 'wheel', at: w.at, w, next, due: w.at + ms(WHEEL), until: 0, scr: null }); ev.hit = list[i].m ? list[i].m.id : list[i].id;
  }

  begin(ev) {
    const ts = this.g.teams;
    switch (ev.card) {
      case 'bund': return this.spin(ts, 'bund', 'BUND!');
      case 'rov': return this.spin(ts.filter(t => ts.some(o => o !== t && o.members.length > 1)), 'rov', 'Menneskerov');
      case 'gidsel': return this.spin(ts, 'kidnap', 'Kidnapperne');
      case 'boks': return this.spin(ts, 'boks', 'Den sorte boks');
      case 'del': return this.spin(ts, 'del1', 'Del eller stjæl');
      case 'uddel':
      case 'bombe': return this.spin(ts.flatMap(t => t.members.map(m => ({ m, t }))), ev.card, ev.card === 'uddel' ? 'Du bestemmer!' : 'Bomben');
      case 'auktion': return this.spin(ts.filter(t => t.members.length > 1), 'saelg', 'Auktionen');
      case 'dom': { const p = this.points(), top = Math.max(...Object.values(p)); return this.spin(ts, 'fri', 'Mister ALLE point', { i: ts.indexOf(pick(ts.filter(t => p[t.id] === top))), text: 'ALLE GÅR FRI' }); }
      case 'skat': {
        const p = this.points(), top = Math.max(...Object.values(p)), t = pick(ts.filter(x => p[x.id] === top)); if (!top) return this.done('SKATTEFAR', 'Ingen har nogen point. Skattefar går skuffet hjem.');
        const each = Math.min(VALUE.tax, Math.floor(top / (ts.length - 1))); for (const o of ts) if (o !== t) this.pay(t.id, o.id, each, 'Skattefar');
        return this.done('SKATTEFAR', `${this.name(t)} fører og betaler ${nf(each)} point til hvert af de andre hold.`, t.members, { coins: true });
      }
      case 'likely': {
        const g = this.g, seen = g.order.slice(0, g.cur).filter(id => g.seen.includes(id)), news = shuffle(NEWS.filter(x => seen.includes(x.song))).slice(0, 2).map(x => x.text);
        ev.items = shuffle([...news, ...shuffle(REST).slice(0, 5 - news.length)]); ev.res = []; return this.ask5(ev);
      }
    }
  }
  after(ev) { // hjulet er landet
    const f = this.find(ev.hit), t = f?.t ?? this.team(ev.hit); if (!t) return this.done('AFLYST', 'Holdet er her ikke længere.');
    ev.team = t.id; const nm = this.name(t);
    switch (ev.next) {
      case 'uddel': return this.show('pick', 'DU BESTEMMER!', `${f.m.name} vælger en modstander, der skal bunde én genstand.`, [f.m]);
      case 'bund': return this.done('BUND!', `${nm} bunder alt, hvad de har i glasset.`, t.members, { drink: true });
      case 'rov': return this.show('pick', 'MENNESKEROV', `${nm} vælger, hvem de vil stjæle.`, t.members);
      case 'kidnap': return this.show('pick', 'KIDNAPPET', `${nm} vælger et gidsel.`, t.members);
      case 'boks': ev.value = rnd(2) ? VALUE.box : -VALUE.box; return this.show('pick', 'DEN SORTE BOKS', `${nm} beholder boksen eller giver den væk. Ingen ved, hvad der er i den.`, t.members);
      case 'del1': ev.a = t.id; return this.spin(this.g.teams.filter(x => x !== t), 'del2', `${nm} mod …`);
      case 'del2': { ev.b = t.id; ev.ch = {}; const a = this.team(ev.a); return this.show('pick', 'DEL ELLER STJÆL', `${this.name(a)} mod ${nm}. De vælger i hemmelighed. I må gerne lyve for hinanden.`, [...a.members, ...t.members]); }
      case 'bombe': ev.holder = f.m.id; this.show('pick', 'BOMBEN', `${f.m.name} har bomben!`, [f.m], { bomb: true }); ev.lock = Date.now() + ms(2000); ev.due = Date.now() + ms(10000 + rnd(32000)); return;
      case 'saelg': return this.show('pick', 'AUKTIONEN', `${nm} skal sælge en af deres egne.`, t.members);
      case 'fri': return this.done('ALLE GÅR FRI', 'Ingen mister noget. Denne gang.', [], { party: true });
    }
  }
  ask5(ev) {
    ev.votes = {}; const q = ev.res.length; this.show('vote', 'MOST LIKELY', `Hvem er mest likely til at ${ev.items[q]}?`, [], { q: q + 1 });
    this.wait(VOTE + 5000 * (Math.max(...this.g.teams.map(t => t.members.length)) - 1)); // én telefon pr. hold: lidt tid til at sende den rundt
  }
  tally(ev) {
    const c = {}; for (const v of Object.values(ev.votes)) c[v] = (c[v] ?? 0) + 1; const top = Math.max(0, ...Object.values(c)), win = top ? this.find(pick(Object.keys(c).filter(k => c[k] === top))) : null;
    const text = ev.items[ev.res.length], nm = id => this.find(id)?.m; ev.res.push({ text, win: win && people([win.m])[0], votes: Object.entries(ev.votes).map(([a, b]) => ({ from: people([nm(a)])[0], to: nm(b)?.name })) });
    this.show('voteres', win ? win.m.name : 'INGEN STEMTE', win ? `er mest likely til at ${text}. Drik!` : 'Så drikker alle.', win ? [win.m] : [], { drink: true, q: ev.res.length }); this.wait(RESULT);
  }
  expose(ev) {
    const g = this.g, r = g.reveal.shift(), votes = r.votes.map(v => `${v.from.name} stemte på ${v.to}`), voters = r.votes.filter(v => r.win && v.to === r.win.name && v.from.id !== r.win.id).map(v => v.from);
    const w = r.first && r.win ? this.find(r.win.id) : null; ev.voters = voters; ev.team = w?.t.id;
    if (w && voters.length) return this.show('pick', 'AFSLØRET', `Hvem er mest likely til at ${r.text}? ${r.win.name} vælger en af sine stemmere, som skal bunde.`, [w.m], { lines: votes });
    return this.done('AFSLØRET', `Hvem er mest likely til at ${r.text}?`, r.win ? [r.win] : [], { lines: votes });
  }
  desert(ev, id) {
    ev.team = id; const t = this.team(id); delete this.g.lone[id]; const nm = t.members[0].name;
    if (!this.g.teams.some(x => x.members.length > 2)) return this.revenge(ev);
    this.show('desert', 'DESERTØREN', `${nm} er helt alene. Hold med mindst tre kan lade en spiller skifte. Den første tager ${nf(VALUE.desert)} point med.`, t.members); this.wait(10000);
  }
  revenge(ev) {
    const t = this.team(ev.team), max = Math.max(...this.g.teams.filter(x => x !== t).map(x => x.members.length), 0); if (max < 2) return this.done('DESERTØREN', `${t.members[0].name} er helt alene, og der er ingen at stjæle.`, t.members);
    this.show('pick', 'HÆVNEN', `${t.members[0].name} stjæler en valgfri spiller fra det største hold.`, t.members);
  }
  judge(ev) {
    const g = this.g, c = g.claims.shift(), t = this.team(c.team), m = g.mole; if (!t || !m) return this.done('ANKLAGEN', 'Anklagen er trukket tilbage.');
    const mole = this.team(m.team), who = this.team(c.target), says = `${this.name(t)} anklager ${who ? this.name(who) : 'et hold'} for at være muldvarper med ordet "${c.word}".`;
    if (m.solved) return this.done('FOR SENT', `${says} Men muldvarperne er allerede fundet.`, t.members);
    if (c.target === m.team && WORDS.find(w => w[0] === m.word)[1].test(c.word.toLowerCase())) { m.solved = true; const p = m.n * VALUE.mole; this.add(t.id, p, 'Fangede muldvarperne'); return this.done('AFSLØRET!', `${says} Det er RIGTIGT. Ordet blev sagt ${m.n} gange, og ${nf(p)} point er stjålet.`, mole?.members ?? [], { party: true }); }
    return this.done('FORKERT!', `${says} Det er forkert. ${this.name(t)} bunder.`, t.members, { drink: true });
  }
  moleEnd() { // før vinderne; true, hvis der var noget at vise
    const g = this.g, m = g.mole, go = (card, label) => { this.snap(label); return g.ev = { id: g.nextId++, card }; };
    if (g.claims?.length) { this.judge(go('mole', 'Anklagen')); return true; } // spillet blev stoppet, før de nåede at falde
    if (g.reveal?.length) { this.expose(go('expose', 'Afsløringen')); return true; }
    if (!m || m.solved || m.paid || !this.team(m.team)) return false;
    this.snap('Muldvarpernes point'); m.paid = true; const t = this.team(m.team), p = m.n * VALUE.mole; this.add(t.id, p, 'Muldvarper'); g.ev = { id: g.nextId++, card: 'mole' };
    return this.done('MULDVARPERNE', `Det var holdet ${this.name(t)}. Ordet var "${m.word}". De fik det sagt ${m.n} gange og får ${nf(p)} point.`, t.members, { party: true });
  }

  // ---------- tiden løber ud ----------
  tick(now) {
    const g = this.g, ev = g.ev; if (!ev && g.open && g.phase === 'q' && g.ends && g.ends <= now) { this.shut(); return true; }
    if (!ev) return !!(g.cardDue && g.cardDue <= now && g.phase === 'q') && (this.trigger(), true);
    if (!ev.due || ev.due > now) return false; ev.due = 0; ev.until = 0;
    if (ev.stage === 'draw') this.begin(ev); else if (ev.stage === 'wheel') this.after(ev);
    else if (ev.stage === 'vote') this.tally(ev);
    else if (ev.stage === 'voteres') { if (ev.res.length < 5) this.ask5(ev); else { const hit = ev.res.filter(r => r.win && r.votes.some(v => v.to === r.win.name && v.from.id !== r.win.id)), one = pick(hit); g.reveal = one ? [{ ...one, first: true, from: g.cur }] : []; /* kun ét af de fem spørgsmål bliver afsløret */ this.done('MOST LIKELY', 'Det var det. For nu.', ev.res.flatMap(r => (r.win ? [r.win] : [])).filter((p, i, a) => a.findIndex(q => q.id === p.id) === i)); } }
    else if (ev.stage === 'desert') this.revenge(ev);
    else if (ev.stage === 'open') { const t = this.team(ev.box), v = ev.value; const d = v < 0 ? -this.lose(t.id, -v, 'Den sorte boks') : (this.add(t.id, v, 'Den sorte boks'), v); this.done(v > 0 ? 'JACKPOT' : 'AV!', `${this.name(t)} ${v > 0 ? 'får' : 'mister'} ${nf(Math.abs(d))} point.`, t.members, { party: v > 0, bang: v < 0 }); }
    else if (ev.stage === 'pick' && ev.card === 'bombe') { const f = this.find(ev.holder); if (!f) return this.done('BOMBEN', 'Bomben var en fuser.'); const d = this.lose(f.t.id, VALUE.bomb, 'Bomben'); this.done('BANG!', `Bomben sprang hos ${f.m.name}. ${this.name(f.t)} mister ${nf(d)} point.`, [f.m], { bang: true }); }
    else if (ev.stage === 'bid') this.sold(ev);
    return true;
  }
  sold(ev) {
    const f = this.find(ev.lot), seller = this.team(ev.team), b = ev.best && this.team(ev.best.team); if (!f) return this.done('AUKTIONEN', 'Varen er væk.');
    if (!b || !this.move(ev.lot, b.id)) return this.done('USOLGT', `Ingen ville give noget for ${f.m.name}, som må blive, hvor de er.`, [f.m]);
    const d = this.pay(b.id, seller.id, ev.best.sum, 'Auktionen'); return this.done('SOLGT!', `${f.m.name} er solgt for ${nf(d)} point og spiller nu med ${b.members.filter(m => m !== f.m).map(m => m.name).join(' + ')}.`, [f.m], { coins: true });
  }

  // ---------- telefonerne trykker ----------
  options(ev, tid) { // hvilke knapper holdet har lige nu, ellers null
    const ts = this.g.teams, me = this.team(tid), mine = tid === ev.team, foes = ts.filter(t => t.id !== tid), p = m => ({ v: m.id, label: m.name, char: m.char }), T = t => ({ v: t.id, label: this.name(t) });
    if (!me) return null;
    if (ev.stage === 'desert') return tid !== ev.team && me.members.length > 2 ? { head: 'SKIFT HOLD', text: 'Tryk på den, der skifter. Den første vinder.', btns: me.members.map(p) } : null;
    if (ev.stage !== 'pick') return null;
    switch (ev.card) {
      case 'uddel': return mine ? { head: 'HVEM BUNDER?', text: `${this.find(ev.hit).m.name}, vælg en modstander, der skal bunde én genstand.`, btns: foes.flatMap(t => t.members.map(p)) } : null;
      case 'rov': return mine ? { head: 'STJÆL EN', text: 'Vælg en spiller. Spilleren er jeres resten af aftenen.', btns: foes.filter(t => t.members.length > 1).flatMap(t => t.members.map(p)) } : null;
      case 'desert': { const max = Math.max(...foes.map(t => t.members.length)); return mine ? { head: 'HÆVN', text: 'Stjæl en fra det største hold.', btns: foes.filter(t => t.members.length === max).flatMap(t => t.members.map(p)) } : null; }
      case 'expose': return mine ? { head: 'HVEM BUNDER?', text: 'Vælg en af dem, der stemte på dig.', btns: ev.voters.map(p) } : null;
      case 'gidsel':
        if (!ev.victim) return mine ? { head: 'TAG ET GIDSEL', text: 'Vælg en modstander.', btns: foes.flatMap(t => t.members.map(p)) } : null;
        { const f = this.find(ev.victim); return f?.t === me ? { head: 'DU ER GIDSEL', text: me.members.length > 1 ? `${f.m.name}, du må ikke sige et ord. Holdet kan købe dig fri.` : 'Betal dig fri, eller bund.', btns: [{ v: 'pay', label: `Betal løsesum: ${nf(Math.floor(this.points()[tid] / 2))} point` }, { v: 'drink', label: me.members.length > 1 ? 'Vi har bundet' : 'Jeg har bundet' }] } : null; }
      case 'boks': return mine ? { head: 'JERES BOKS', text: 'Behold den, eller giv den til et andet hold.', btns: [{ v: tid, label: 'Vi beholder den' }, ...foes.map(t => ({ v: t.id, label: `Giv den til ${this.name(t)}` }))] } : null;
      case 'del': return (tid === ev.a || tid === ev.b) && !ev.ch[tid] ? { head: 'DEL ELLER STJÆL?', text: `Deler begge: ${nf(VALUE.share)} point til hver. Stjæler kun den ene: ${nf(VALUE.steal)} til tyven. Stjæler begge: begge hold bunder.`, btns: [{ v: 'del', label: 'DEL' }, { v: 'tag', label: 'STJÆL' }] } : null;
      case 'bombe': { const f = this.find(ev.holder); return f?.t === me ? { head: 'TIK TAK', text: `${f.m.name}, send bomben videre!`, bomb: true, lock: ev.lock, btns: foes.flatMap(t => t.members).map(p) } : null; }
      case 'auktion': return mine ? { head: 'SÆLG EN', text: 'Hvem ryger på auktion?', btns: me.members.map(p) } : null;
    }
    return null;
  }
  act(tid, m, err) {
    const g = this.g, ev = g.ev; if (!ev || m.id !== ev.id) return;
    if (ev.stage === 'vote') {
      const f = this.find(m.m), to = this.find(m.v); if (f?.t.id !== tid || !to || m.v === m.m) return; ev.votes[m.m] = m.v;
      if (g.teams.every(t => t.members.every(p => ev.votes[p.id]))) this.tally(ev); return true;
    }
    if (ev.stage === 'bid') {
      const sum = Math.floor(Number(m.v)); if (tid === ev.team || !(sum >= VALUE.bid)) return; if (ev.best && sum <= ev.best.sum) return err(`Du skal byde over ${nf(ev.best.sum)}`); if (sum > this.points()[tid]) return err('Så mange point har I ikke');
      ev.best = { team: tid, sum }; const left = Date.now() + ms(8000); if (ev.due < left) ev.due = ev.until = left; ev.scr.text = `${this.name(this.team(tid))} byder ${nf(sum)} point for ${this.find(ev.lot).m.name}.`; return true;
    }
    const o = this.options(ev, tid); if (!o || !o.btns.some(b => b.v === m.v)) return;
    const v = m.v, me = this.team(tid), f = this.find(v), nm = this.name(me);
    if (ev.stage === 'desert') { const lone = this.team(ev.team), who = lone.members[0].name; if (!this.move(v, ev.team)) return; const d = this.pay(tid, ev.team, VALUE.desert, 'Desertøren'); return this.done('DESERTØR!', `${f.m.name} skifter til ${who} og tager ${nf(d)} point med.`, [f.m, ...lone.members.slice(0, 1)]); }
    switch (ev.card) {
      case 'uddel': return this.done('BUND!', `${this.find(ev.hit).m.name} har valgt ${f.m.name}, som skal bunde én genstand.`, [f.m], { drink: true });
      case 'rov': case 'desert': { const old = this.name(f.t); return this.move(v, tid) && this.done(ev.card === 'rov' ? 'STJÅLET!' : 'HÆVNET!', `${f.m.name} er stjålet fra ${old} og spiller nu med ${nm}.`, [f.m]); }
      case 'expose': { const p = ev.voters.find(x => x.id === v), lines = ev.scr.lines; return this.done('BUND!', `${p.name} skal bunde.`, [p], { lines, drink: true }); }
      case 'gidsel':
        if (!ev.victim) { ev.victim = v; this.show('pick', 'GIDSEL', f.t.members.length > 1 ? `${f.m.name} er gidsel og må ikke sige et ord. Holdet må betale eller bunde.` : `${f.m.name} er gidsel og må betale eller bunde for at slippe fri.`, [f.m], { jail: true }); return true; }
        { const h = this.find(ev.victim).m; if (v === 'pay') { const d = this.pay(tid, ev.team, Math.floor(this.points()[tid] / 2), 'Løsesum'); return this.done('KØBT FRI', `${nm} betalte ${nf(d)} point for at ${this.team(tid).members.length > 1 ? `få ${h.name} hjem` : 'slippe fri'}.`, [h], { coins: true }); } return this.done('FRI!', this.team(tid).members.length > 1 ? `${nm} bundede, og ${h.name} er fri.` : `${nm} bundede og er fri.`, [h], { drink: true }); }
      case 'boks': ev.box = v; this.show('open', 'DEN SORTE BOKS', v === tid ? `${nm} beholder boksen. Den åbnes nu …` : `${nm} giver boksen til ${this.name(this.team(v))}. Den åbnes nu …`, this.team(v).members, { box: true }); ev.due = Date.now() + ms(5000); return true;
      case 'del': {
        ev.ch[tid] = v; const a = this.team(ev.a), b = this.team(ev.b), x = ev.ch[ev.a], y = ev.ch[ev.b]; if (!x || !y) return true; const A = this.name(a), B = this.name(b), all = [...a.members, ...b.members];
        if (x === 'del' && y === 'del') { this.add(a.id, VALUE.share, 'Del eller stjæl'); this.add(b.id, VALUE.share, 'Del eller stjæl'); return this.done('DE DELTE', `${A} og ${B} får ${nf(VALUE.share)} point hver.`, all, { party: true }); }
        if (x === y) return this.done('BEGGE STJAL', `${A} og ${B} bunder.`, all, { drink: true });
        const w = x === 'tag' ? a : b, l = w === a ? b : a; this.add(w.id, VALUE.steal, 'Del eller stjæl'); return this.done('STJÅLET!', `${this.name(w)} stjal det hele og får ${nf(VALUE.steal)} point. ${this.name(l)} får 0.`, w.members, { coins: true });
      }
      case 'bombe': if (Date.now() < ev.lock - 60) return; ev.holder = v; ev.lock = Date.now() + ms(2000); Object.assign(ev.scr, { text: `${f.m.name} har bomben!`, figs: people([f.m]) }); return true;
      case 'auktion': ev.lot = v; this.show('bid', 'HVAD BYDES DER?', `${f.m.name} fra ${nm} er til salg. Højeste bud får spilleren.`, [f.m]); this.wait(BID); return true;
    }
  }
  accuse(tid, m, err) {
    const g = this.g, x = g.mole; if (!x?.open || x.solved || x.claimed.includes(tid) || g.phase !== 'q') return;
    const word = String(m.word ?? '').replace(/\s+/g, ' ').trim().slice(0, 40); if (!word || m.target === tid || !this.team(m.target)) return err('Vælg et hold, og skriv et ord'); x.claimed.push(tid); g.claims.push({ team: tid, target: m.target, word }); return true;
  }
  tap(tid) { const x = this.g.mole, now = Date.now(); if (!x || x.team !== tid || x.solved || x.paid || now - x.last < 3000 || x.n >= VALUE.moleMax) return; x.last = now; x.n++; return true; }

  // ---------- hvad hver skærm får ----------
  view(who, v) {
    const g = this.g, ev = g.ev; if (who.host) v.deckLeft = g.deck?.length ?? 0; v.big = !!g.big; const song = g.order[g.cur];
    if (g.opt?.[song] && g.phase === 'q') { const o = g.opt[song], all = Object.values(g.answers[song] ?? {}), trend = !!trendSong(song); v.quiz = { ends: g.ends || 0, left: g.left || 0, len: ms(QUIZ), opts: o.map(i => this.room.option(song, i)), mine: g.answers[song]?.[who.team]?.i, ...(trend ? { trend: true } : {}), ...(g.open ? {} : { right: o.indexOf(0), count: o.map((_, i) => all.filter(a => a.i === i).length), pts: this.room.scores()[who.team]?.rows[song]?.pts ?? 0, ...(trend ? { ranks: o } : {}) }) }; }
    if (ev) {
      const e = v.ev = { id: ev.id, card: ev.card, name: CARDS[ev.card]?.[0], text: CARDS[ev.card]?.[1], stage: ev.stage, at: ev.at, until: ev.until, n: ev.n, w: ev.stage === 'wheel' ? ev.w : undefined, scr: ev.scr, pause: ev.pause };
      if (ev.stage === 'vote') e.count = [Object.keys(ev.votes).length, g.teams.flatMap(t => t.members).length];
      if (!who.host) {
        const me = this.team(who.team); e.ask = this.options(ev, who.team);
        if (ev.stage === 'vote' && me) e.ballot = { members: people(me.members), all: people(g.teams.flatMap(t => t.members)), mine: Object.fromEntries(me.members.map(m => [m.id, ev.votes[m.id]])) };
        if (ev.stage === 'bid' && who.team !== ev.team) e.bid = { best: ev.best?.sum ?? 0, mine: ev.best?.team === who.team, have: this.points()[who.team] ?? 0, min: Math.max(VALUE.bid, (ev.best?.sum ?? 0) + VALUE.bid) };
        if (ev.card === 'del' && ev.ch?.[who.team] && ev.stage === 'pick') e.wait = 'I har valgt. Hold masken.';
      }
    }
    if (who.host) { v.undo = g.undo?.length ? JSON.parse(g.undo.at(-1)).label : null; v.deck = g.phase === 'q' && !ev ? (g.deck ?? []).filter(k => this.can(k)).sort().map(k => [k, CARDS[k][0]]) : []; v.moleEnd = !!(g.mole && !g.mole.solved && !g.mole.paid); v.pending = !!(g.claims?.length || g.reveal?.length); }
    else {
      v.score = g.slots ? this.points()[who.team] ?? 0 : null; const x = g.mole; if (x?.team === who.team && !x.solved && !x.paid) v.mole = { word: x.word, n: x.n, max: VALUE.moleMax, each: VALUE.mole };
      v.accuse = !!(x?.open && !x.solved && g.phase === 'q' && !x.claimed.includes(who.team)); if (g.final) v.adj = (g.adj ?? []).filter(a => a.team === who.team).map(({ d, why }) => ({ d, why }));
    }
  }
}
