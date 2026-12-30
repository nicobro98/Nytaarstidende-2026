import { DurableObject } from 'cloudflare:workers';
import SONGS from './songs.js';
import { Cards } from './cards.js';

const LIGE = 5000; // hold, der er højst ét hurtigt, rigtigt svar efter førerholdet, deler førstepladsen og får valget om bussen
const FINALE_MS = 120_000;
const BUS_MS = 33_000, BEGGE_MS = 43_000, ILD_MS = 52_000, VALG_MS = 30_000; // BUS_END i spil/bus.js, ILD_END i spil/ild.js, og den sidste er tid til at vælge efter det første valg
const og = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' og ' + a.at(-1) : a[0];
const STIK_MS = 55_000; // længden af spil/stik.js med ét offer, plus et sekund pr. ekstra (højst fem)
const KEEP_MS = 3 * 24 * 3600 * 1000;
const byId = new Map(SONGS.map(s => [s.id, s]));
const clean = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const CHARS = 26; // antal figurer i spil/chars.js
const rnd = n => Math.floor(Math.random() * n);
const teamName = t => t.members.map(m => m.name).join(' + ');

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    let path = url.pathname;
    try { path = decodeURIComponent(path).normalize('NFC').toLowerCase(); } catch {}

    if (path === '/') return Response.redirect(new URL('/nytår', url).href, 302);

    if (path === '/nytår' || path === '/nytår/')
      return env.ASSETS.fetch(new Request(new URL('/nytaar', url), req));

    if (path === '/api/quiz/new' && req.method === 'POST') {
      for (let i = 0; i < 8; i++) {
        const code = String(100000 + rnd(900000));
        const key = await env.QUIZ.get(env.QUIZ.idFromName(code)).create(code);
        if (key) return Response.json({ code, key });
      }
      return new Response('Ingen ledig kode, prøv igen', { status: 503 });
    }

    const m = path.match(/^\/api\/quiz\/ws\/(\d{6})$/);
    if (m) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket', { status: 426 });
      return env.QUIZ.get(env.QUIZ.idFromName(m[1])).fetch(req);
    }
    return env.ASSETS.fetch(req);
  },
};

export class QuizRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.cards = new Cards(this);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => { this.g = await ctx.storage.get('g');
      const g = this.g; if (g?.phase === 'wheel') g.phase = 'q'; if (g?.order.some(id => !byId.has(id))) { g.cur -= g.order.slice(0, Math.max(0, g.cur)).filter(id => !byId.has(id)).length; g.order = g.order.filter(id => byId.has(id)); g.seen = g.seen.filter(id => byId.has(id)); } // en nyhed er slettet, siden spillet blev oprettet
      if (g && g.phase !== 'lobby') this.cards.deal(); // spil fra før, alle spørgsmål fik fire svar
    });
  }

  async create(code) {
    if (this.g) return null;
    this.g = {
      code, key: crypto.randomUUID(), phase: 'lobby', phones: {}, mixed: false, stik: true, nextId: 1, teams: [],
      off: [], order: [], cur: -1, open: false, seen: [], answers: {}, final: null, keep: Date.now() + KEEP_MS,
    };
    await this.save();
    return this.g.key;
  }

  async alarm() {
    const g = this.g, now = Date.now();
    if (g && now < (g.keep ?? 0)) { try { this.due(now + 80) || this.cards.tick(now + 80); } catch (e) { await this.rescue(e); } await this.save(); return this.broadcast(); }
    for (const ws of this.ctx.getWebSockets()) ws.close(4000, 'slut');
    await this.ctx.storage.deleteAll();
    this.g = undefined;
  }

  async rescue(e) { // ukendt fejl: gå tilbage til sidste gode tilstand og drop det, der var i gang, så aftenen kan fortsætte
    console.error(e); const g = this.g = await this.ctx.storage.get('g'); if (!g) return;
    g.ev = null; g.cardDue = 0; g.paused = g.cur; g.reveal &&= [];
  }

  async save() { // én alarm: næste kort eller nedtælling, ellers sletning
    const g = this.g; g.keep ??= Date.now() + KEEP_MS; this.cards.clock();
    if (g.phones && g.phase === 'lobby' && g.teams.some(t => ![2, 3].includes(t.members.length))) g.mixed = false;
    await this.ctx.storage.setAlarm(Math.max(Date.now() + 10, Math.min(g.keep, g.final?.stage === 'tie' && g.final.due || Infinity, (g.ev ? g.ev.due : Math.min(g.cardDue || Infinity, g.ends || Infinity)) || Infinity)));
    return this.ctx.storage.put('g', g);
  }

  async fetch() {
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    if (!this.g) { server.send(JSON.stringify({ t: 'gone' })); server.close(4004, 'findes ikke'); }
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketClose(ws) { try { ws.close(); } catch {} this.broadcast(ws); }
  webSocketError(ws) { this.broadcast(ws); }

  // ---------- visninger ----------
  scores(closedOnly) { // closedOnly: regn ikke den sang med, der stadig svares på
    const { teams, answers, open, cur, adj = [] } = this.g, order = this.g.order.filter((_, i) => !(closedOnly && open && i === cur));
    const out = Object.fromEntries(teams.map(t => [t.id, { score: 0, fast: 0, rows: {} }]));
    for (const id of order) {
      const all = Object.entries(answers[id] || {});
      const first = all.filter(([, a]) => a.grade === 1).sort((x, y) => x[1].ts - y[1].ts)[0]?.[0];
      for (const [tid, a] of all) {
        if (!out[tid]) continue;
        const pts = Math.round(a.grade * (a.fast ?? 3000));
        out[tid].score += pts;
        if (tid === first) out[tid].fast++;
        out[tid].rows[id] = { pts, first: tid === first };
      }
    }
    for (const a of adj) if (out[a.team]) out[a.team].score += a.d;
    for (const x of Object.values(out)) x.score = Math.max(0, x.score);
    return out;
  }

  view(who, online) {
    const g = this.g, id = g.order[g.cur], song = byId.get(id);
    const v = {
      t: 'state', now: Date.now(), code: g.code, phase: g.phase, n: g.cur + 1, total: g.order.length,
      cat: song?.cat ?? null, sub: song?.sub ?? '', ask: song?.ask ?? '', open: g.open, final: g.final,
      teams: g.teams.map(t => ({ id: t.id, name: teamName(t), members: t.members, online: online.has(t.id) })),
    };
    v.individual = !!g.phones;
    v.mixed = !!g.mixed;
    if (who.member) v.member = who.member;
    if (g.phase === 'ready') {
      v.mixAt = g.mixAt || 0;
      v.introAt = g.introAt;
      v.trends = g.order.some(id => byId.get(id)?.trend);
      v.cardsOn = !g.nokort;
      v.moleOn = !g.nomuld && g.teams.length > 1;
      v.stikOn = !!g.stik;
      v.multipleTeams = g.teams.length > 1;
      v.teamPlay = g.teams.some(t => t.members.length > 1);
    }
    if (who.host) {
      const sc = this.scores();
      Object.assign(v, {
        host: true, connected: [...online].filter(id => id?.startsWith("m")), kort: !g.nokort, stik: !!g.stik, reopen: g.reopen ?? [], off: g.off, order: g.order, cur: g.cur, seen: g.seen, answers: g.answers,
        songs: SONGS,
        scores: Object.fromEntries(Object.entries(sc).map(([k, x]) => [k, { score: x.score, rows: x.rows }])),
      });
    } else {
      const me = g.teams.find(t => t.id === who.team);
      v.me = me ? { id: me.id, name: teamName(me), members: me.members } : null;
      if (song && g.phase === 'q' && !g.open) v.facit = { news: song.news, title: song.song.title, artist: song.song.artist }; // først når svaret er vist
      if (g.final && me) {
        const rows = this.scores()[me.id].rows;
        v.recap = g.order.filter(x => g.seen.includes(x)).map(x => ({
          cat: byId.get(x).cat, sub: byId.get(x).sub, ask: byId.get(x).ask, right: byId.get(x).opts[0], mine: g.answers[x]?.[me.id]?.text ?? '', pts: rows[x]?.pts ?? 0, trend: !!byId.get(x).trend,
        }));
      }
    }
    this.cards.view(who, v);
    return v;
  }

  // Telefonen følger spilleren ved lodtrækning, holdskift og fortrydelse.
  identity(ws) {
    const who = ws.deserializeAttachment();
    if (!who?.member) return who;
    const team = this.cards.find(who.member)?.t.id;
    if (!team) { this.bye(ws); return null; }
    return { ...who, team };
  }

  mix() {
    const g = this.g, people = g.teams.flatMap(t => t.members);
    for (let i = people.length - 1; i > 0; i--) {
      const j = rnd(i + 1);
      [people[i], people[j]] = [people[j], people[i]];
    }
    // Vælg et antal hold, så hver spiller får en plads uden enlige spillere.
    const count = Math.round(people.length / 2.5);
    const triples = people.length - count * 2;
    g.teams = Array.from({ length: count }, (_, i) => ({
      id: 't' + g.nextId++, members: people.splice(0, i < triples ? 3 : 2),
    }));
    g.mixed = true;
  }

  broadcast(closing) {
    if (!this.g) return;
    const g = this.g, all = this.ctx.getWebSockets().filter(w => w !== closing && w.readyState === 1);
    const socks = all.map(ws => [ws, this.identity(ws)]);
    const online = new Set(socks.filter(([, a]) => a).flatMap(([, a]) => [a.team, a.member]));
    const players = g.teams.flatMap(t => t.members);
    const takenMsg = JSON.stringify({
      t: 'taken',
      chars: [...new Set(players.map(p => p.char))],
      open: players.filter(p => g.reopen?.includes(p.id)).map(({ id, name }) => ({ id, name })),
    });
    for (const [ws, who] of socks) try { ws.send(who ? JSON.stringify(this.view(who, online)) : takenMsg); } catch {}
  }

  // ---------- beskeder ----------
  async webSocketMessage(ws, raw) {
    if (!this.g) return ws.close(4004, 'findes ikke');
    if (typeof raw !== 'string' || raw.length > 4000) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'time') return ws.send(JSON.stringify({ t: 'time', c: m.c, s: Date.now() }));

    const who = this.identity(ws);
    if (m.t === 'poke') { let hit; try { hit = who && (this.due(Date.now() - 300) || this.cards.tick(Date.now() - 300)); } catch (e) { await this.rescue(e); hit = true; } if (hit) { await this.save(); this.broadcast(); } return; } // livline, hvis vækkeuret svigter
    const err = msg => ws.send(JSON.stringify({ t: 'error', msg }));
    if (who?.host && m.t === 'end') return this.end();
    let changed;
    try {
      if (!who) changed = this.hello(ws, m, err);
      else if (who.host) changed = this.host(m, err);
      else changed = this.player(who.team, m, err, who.member);
    } catch (e) { await this.rescue(e); changed = true; }
    if (changed) { await this.save(); this.broadcast(); }
  }

  hello(ws, m, err) {
    const g = this.g;
    if (m.t === 'host') {
      if (m.key !== g.key) return err('Forkert nøgle');
      ws.serializeAttachment({ host: true });
      return true;
    }
    const players = g.teams.flatMap(t => t.members);
    const used = new Set(players.map(p => p.char));
    const attach = (p, issue) => {
      ws.serializeAttachment({ member: p.id });
      if (issue) {
        const token = g.phones[p.id] = crypto.randomUUID();
        ws.send(JSON.stringify({ t: 'joined', token }));
      }
      return true;
    };
    if (m.t === 'rejoin') {
      if (m.token && g.phones) {
        const p = players.find(p => g.phones[p.id] === m.token);
        if (p) {
          if (g.reopen) g.reopen = g.reopen.filter(id => id !== p.id);
          return attach(p, false);
        }
      }
      const old = m.token && g.teams.find(t => t.token === m.token);
      if (!old) return void ws.send(JSON.stringify({ t: 'unknown' }));
      ws.serializeAttachment({ team: old.id });
      return true;
    }
    const opened = players.filter(p => g.reopen?.includes(p.id));
    if (m.t === 'look') return void ws.send(JSON.stringify({ t: 'taken', chars: [...used], open: opened.map(({ id, name }) => ({ id, name })) }));
    if (m.t === 'takeover') {
      const p = opened.find(p => p.id === m.team);
      if (!p) return err('Bed værten om at åbne for din telefon igen');
      g.reopen = g.reopen.filter(id => id !== p.id);
      for (const old of this.ctx.getWebSockets()) if (old.deserializeAttachment()?.member === p.id) this.bye(old);
      return attach(p, true);
    }
    if (m.t === 'join') {
      if (g.phase !== 'lobby') return err('Spillet er startet. Bed værten om hjælp.');
      if (!g.phones) return err('Opret et nyt spil for at bruge personlige telefoner.');
      if (!Array.isArray(m.names) || m.names.length !== 1) return err('Tilmeld én spiller pr. telefon.');
      const name = clean(m.names[0], 24);
      if (!name) return err('Skriv dit navn');
      if (players.length >= 75) return err('Spillet er fyldt');
      if (players.some(p => p.name.toLowerCase() === name.toLowerCase())) return err(`"${name}" er allerede med. Tilføj fx et efternavnsbogstav.`);
      let char = m.chars?.[0];
      const free = Array.from({ length: CHARS }, (_, i) => i).filter(i => !used.has(i));
      if (!free.length) {
        ws.send(JSON.stringify({ t: 'taken', chars: [...used] }));
        return err('Alle figurer er allerede taget.');
      }
      if (!Number.isInteger(char) || char < 0 || char >= CHARS) char = free[rnd(free.length)];
      else if (used.has(char)) {
        ws.send(JSON.stringify({ t: 'taken', chars: [...used] }));
        return err('Figuren er allerede taget. Vælg en anden.');
      }
      const p = { id: 'm' + g.nextId++, name, char };
      g.teams.push({ id: 't' + g.nextId++, members: [p] });
      g.mixed = false;
      return attach(p, true);
    }
  }

  async end() { // værten slutter spillet: alt slettes, og alle telefoner sendes tilbage til kodesiden
    this.g = undefined; await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll();
    for (const ws of this.ctx.getWebSockets()) try { ws.send(JSON.stringify({ t: 'gone', ended: true })); ws.close(4000, 'slut'); } catch {}
  }
  bye(ws) { try { ws.serializeAttachment(null); ws.send(JSON.stringify({ t: 'unknown' })); ws.close(4001, 'fjernet'); } catch {} }
  drop(id) { // holdet er ude af spillet
    const g = this.g; g.teams = g.teams.filter(t => t.id !== id); g.reopen = (g.reopen ?? []).filter(x => x !== id);
    for (const a of Object.values(g.answers)) delete a[id];
    for (const ws of this.ctx.getWebSockets()) if (ws.deserializeAttachment()?.team === id) this.bye(ws);
    this.cards.gone(id); return true;
  }

  player(tid, m, err, member) {
    const g = this.g, team = g.teams.find(t => t.id === tid);
    if (!team) return;
    if (m.t === 'ev') return this.cards.act(tid, m, err, member);
    if (m.t === 'mole') return g.mole?.team === tid && this.cards.moleTap(false, 1);
    if (m.t === 'accuse') return this.cards.accuse(tid, m.target, m.word, err);
    if (m.t === 'answer') {
      const id = g.order[g.cur], count = g.opt[id]?.length ?? 4, i = Number.isInteger(m.i) && m.i >= 0 && m.i < count ? m.i : -1;
      if (g.ev) return err('Vent, til kortet er spillet');
      if (g.phase !== 'q' || !g.open || m.n !== g.cur + 1) return err('Der er lukket for svar');
      const a = (g.answers[id] ??= {});
      if (i < 0 || a[tid]) return; // hurtigt svar giver flest point; når alle er færdige, vises svaret
      const rank = g.opt[id][i], song = byId.get(id);
      a[tid] = { text: this.option(id, rank), i, ts: Date.now(), grade: song.trend ? [1, 0.75, 0.5, 0.25][rank] : +(rank === 0), fast: this.cards.worth() };
      const on = new Set(this.ctx.getWebSockets().map(w => this.identity(w)?.team)); if (g.teams.every(t => a[t.id] || !on.has(t.id))) this.cards.shut();
      return true;
    }
    const f = g.final;
    if (!f || Date.now() < f.at + FINALE_MS - 500 || !f.winners.includes(tid)) return;
    if (m.t === 'tie' && f.stage === 'tie') {
      if (f.shared.includes(tid)) return; // valget er hemmeligt: telefonerne ser kun, hvem der har valgt
      f.shared.push(tid); if (m.solo) (g.bus ??= []).push(tid);
      if (f.winners.every(w => f.shared.includes(w))) this.bus(); else f.due ??= Date.now() + VALG_MS;
      return true;
    }
    if (m.t === 'dump' && f.stage === 'solo' && f.left[tid]?.length > 1 && !f.settled.includes(tid)) {
      const left = f.left[tid];
      if (m.by || m.member) { // to på holdet: tryk på offeret. Flere: tryk på dit eget navn, og stik alle de andre
        const by = m.by ? left.find(p => p.id === m.by) : left.length === 2 && left.find(p => p.id === m.member) && left.find(p => p.id !== m.member);
        if (!by || member && by.id !== member) return;
        const outs = left.filter(p => p !== by), who = ({ name, char }) => ({ name, char }), names = outs.map(p => p.name);
        f.left[tid] = [by]; f.settled.push(tid);
        this.show({ by: who(by), outs: outs.map(who) });
        f.log.push(`${by.name} stak ${og(names)} i ryggen og stak af med præmien!`);
      } else {
        f.settled.push(tid); f.log.push(`${og(left.map(p => p.name))} deler præmien.`);
        if (!f.stabs?.some(x => x.kind === 'ild')) { this.show({ kind: 'ild', crew: left.map(({ name, char }) => ({ name, char })) }); f.log.push('Krudtminister Frede rullede en kæmperaket ind og skød hele holdet til himmels!'); } // kun én krudtfest pr. aften
      }
      if (f.winners.every(w => f.settled.includes(w))) f.stage = 'done';
      return true;
    }
  }

  option(id, i) { return byId.get(id).opts[i]; }
  due(now) { const f = this.g.final; return f?.stage === 'tie' && f.due > 0 && f.due <= now && (this.bus(), true); }
  show(x) { // scener efter finalen spilles én ad gangen
    const f = this.g.final, old = f.stabs?.at(-1), len = old && (old.kind === 'ild' ? ILD_MS : old.kind === 'bus' ? (old.both ? BEGGE_MS : BUS_MS) : STIK_MS + 1000 * Math.min(5, (old.outs?.length ?? 1) - 1));
    (f.stabs ??= []).push({ at: Math.max(Date.now() + 1000, old ? old.at + len : 0), ...x });
  }
  bus() { // valgene er inde. Én kaster: resten dør. Flere kaster: kasterne dør, og de overlevende eller næste plads vinder
    const f = this.g.final, tied = f.winners, thrown = this.g.bus ?? [], info = id => { const t = f.teams.find(x => x.id === id); return { name: t.name, members: t.members }; }; f.due = 0;
    if (!thrown.length) { f.log.push('Holdene deler sejren som ægte venner.'); return this.solo(); }
    const both = thrown.length > 1, dead = both ? thrown : tied.filter(w => w !== thrown[0]), name = id => info(id).name; let win = tied.filter(w => !dead.includes(w)); const spared = both && win.length > 0;
    if (!win.length) { const rest = f.teams.filter(t => !tied.includes(t.id)); win = rest.filter(t => t.score === rest[0].score).map(t => t.id); }
    f.winners = win;
    this.show({ kind: 'bus', both, spared, by: both ? [info(dead[0])] : win.map(info), outs: (both ? dead.slice(1) : dead).map(info), win: win.map(info) });
    f.log.push(both ? `${og(dead.map(name))} kastede hinanden under bussen og døde. ${win.length ? og(win.map(name)) : 'Buschaufføren'} vinder!` : `${name(win[0])} kastede ${og(dead.map(name))} under bussen!`);
    this.solo();
  }
  solo() {
    const f = this.g.final;
    f.stage = 'solo';
    f.left = Object.fromEntries(f.winners.map(w => [w, this.g.teams.find(t => t.id === w).members.slice()]));
    f.settled = f.winners.filter(w => !this.g.stik || f.left[w].length < 2);
    if (f.settled.length === f.winners.length) f.stage = 'done';
  }

  goto(i) {
    const g = this.g, id = g.order[i];
    if (!id) return false;
    g.phase = 'q'; g.cur = i; g.ends = g.left = 0;
    g.open = !g.seen.includes(id);
    if (g.open) { g.seen.push(id); }
    this.cards.arm(i);
    return true;
  }

  host(m, err) {
    const g = this.g;
    if (g.final && m.t !== 'finish' && m.t !== 'replay') return;
    if (g.ev && !['rulesnext', 'evnext', 'evskip', 'undo', 'grade', 'opts', 'mole', 'moleminus'].includes(m.t)) return;
    switch (m.t) {
      case 'toggle': {
        if (g.phase !== 'lobby' || !Array.isArray(m.ids)) return;
        const ids = m.ids.filter(id => byId.has(id));
        g.off = m.on ? g.off.filter(x => !ids.includes(x)) : [...new Set([...g.off, ...ids])];
        return true;
      }
      case 'mix':
        if (!g.phones || g.phase !== 'lobby') return;
        if (g.teams.flatMap(t => t.members).length < 2) return err('Der skal være mindst to spillere.');
        this.mix();
        return true;
      case 'start':
        if (g.phase !== 'lobby') return;
        g.order = SONGS.map(s => s.id).filter(id => !g.off.includes(id));
        if (!g.order.length) return err('Vælg mindst én sang');
        if (g.phones) {
          if (g.teams.flatMap(t => t.members).length < 2) return err('Der skal være mindst to spillere.');
          this.mix();
          g.mixAt = Date.now();
        } else {
          g.mixAt = 0;
        }
        this.cards.start(); g.introAt = g.mixAt ? g.mixAt + 14000 : Date.now(); g.phase = 'ready'; return true;
      case 'opts': if (typeof m.big === 'boolean') g.big = m.big;
        if (g.phase === 'lobby') { if (typeof m.kort === 'boolean') g.nokort = !m.kort; if (typeof m.muld === 'boolean') g.nomuld = !m.muld; if (typeof m.stik === 'boolean') g.stik = m.stik; } return true;
      case 'mole': return this.cards.moleTap(true, 1);
      case 'moleminus': return this.cards.moleTap(true, -1);
      case 'moleexpose': return this.cards.moleExpose();
      case 'undo': return this.cards.undo();
      case 'card': return g.phase === 'q' && this.cards.trigger(m.card);
      case 'rulesnext':
        if (g.ev?.stage !== 'rules' || g.ev.id !== m.id) return;
        this.cards.begin(g.ev);
        return true;
      case 'evnext': case 'evskip': {
        const ev = g.ev; if (!ev || m.t === 'evnext' && ev.stage !== 'done') return;
        g.ev = null; return ev.pause ? this.host({ t: 'next' }, err) || true : true;
      }
      case 'close': this.cards.shut(); return true;
      case 'next':
        if (g.phase === 'lobby') return;
        if (g.phase === 'ready') return this.goto(0);
        if (g.phase === 'q' && (g.cardDue || g.cardWait) && this.cards.trigger()) return true; // planlagt kort, der ikke nåede at falde
        g.open = false;
        if (g.phase === 'q' && this.cards.pause()) return true;
        if (g.phase !== 'review' && !this.goto(g.cur + 1)) g.phase = 'review';
        return true;
      case 'goto': return !['lobby', 'ready'].includes(g.phase) && Number.isInteger(m.i) && g.seen.includes(g.order[m.i]) && this.goto(m.i);
      case 'review': if (g.phase === 'lobby' || g.phase === 'ready') return; g.cardDue = 0; g.cardWait = false; g.phase = 'review'; g.open = false; return true;
      case 'grade': {
        const a = g.answers[m.song]?.[m.team];
        if (!a || ![0, 0.25, 0.5, 0.75, 1].includes(m.v)) return;
        a.grade = m.v; return true;
      }
      case 'kick':
        return g.teams.some(t => t.id === m.team) && this.drop(m.team);
      case 'reopen': if (!g.phones || !this.cards.find(m.team)) return; g.reopen = [...new Set([...(g.reopen ?? []), m.team])]; return true;
      case 'leave': { // én spiller går hjem
        const t = g.teams.find(t => t.members.some(p => p.id === m.member)); if (!t) return;
        if (t.members.length < 2) return this.drop(t.id);
        if (g.slots) this.cards.snap('En spiller gik hjem'); t.members = t.members.filter(p => p.id !== m.member); return true;
      }
      case 'move': case 'swap': {
        const from = g.teams.find(t => t.members.some(p => p.id === m.member));
        const p = from?.members.find(p => p.id === m.member);
        if (!p) return;
        const before = () => g.slots && this.cards.snap('Holdskift');
        if (m.t === 'move') {
          const to = g.teams.find(t => t.id === m.to);
          if (!to || to === from) return;
          if (from.members.length < 2) { to.members.push(p); from.members = []; return this.drop(from.id); } // den sidste flytter: holdet nedlægges
          before(); from.members = from.members.filter(x => x !== p); to.members.push(p);
        } else {
          const to = g.teams.find(t => t.members.some(q => q.id === m.to));
          if (!to || to === from) return;
          before(); const i = from.members.indexOf(p), j = to.members.findIndex(q => q.id === m.to);
          [from.members[i], to.members[j]] = [to.members[j], from.members[i]];
        }
        return true;
      }
      case 'announce': {
        if (g.phase !== 'review' || !g.teams.length) return;
        if (this.cards.revealPending()) return true;
        if (this.cards.moleEnd()) return true;
        const sc = this.scores();
        const teams = g.teams.map(t => ({ id: t.id, name: teamName(t), members: t.members.map(({ name, char }) => ({ name, char })), score: sc[t.id].score })).sort((a, b) => b.score - a.score);
        const winners = teams.filter(t => t.score === teams[0].score || t.score > 0 && teams[0].score - t.score <= LIGE).map(t => t.id);
        g.phase = 'final';
        g.final = { at: Date.now() + 4000, seed: rnd(1e9), teams, winners, lige: winners, stage: 'tie', shared: [], left: {}, settled: [], log: [] };
        if (winners.length === 1) this.solo();
        return true;
      }
      case 'finish': if (g.final) { if (g.final.stage === 'tie') this.bus(); g.final.stage = 'done'; return true; }
    }
  }
}
