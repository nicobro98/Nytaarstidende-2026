// Prøveudgaver af de store animationer, til knapperne hos gamemaster og på demosiden.
import { CHARS } from './chars.js';
import { finale, finaleEvents } from './finale.js';
import { sceneRun, sceneEvents } from './bus.js';
import { mixAnim, mixEvents } from './mixfx.js';
export const TRIALS = { mix: 'Bland hold', finale: 'Finalen', lige: 'Finalen, når to hold står lige', bus: 'Ét hold under bussen', begge: 'Begge hold under bussen', stik: 'Rygstikket', stik3: 'Rygstik mod et helt hold', ild: 'Holdet deler: Krudtminister Frede' };
const N = 'Asta,Simon,Freja,Malthe,Ida,Oskar,Clara,Viggo,Alma,Noah,Karla,Emil,Luna,William,Agnes,Carl,Ella,Victor,Sofie,Lucas'.split(',');
export function trialOf(kind, at) { // {run(canvas, now, slut), events, at}
  const off = Math.floor(Math.random() * CHARS.length), who = i => ({ name: N[(off + i) % N.length], char: (off * 7 + i) % CHARS.length }), team = i => { const members = [who(i * 2), who(i * 2 + 1)]; return { id: 't' + i, name: members.map(m => m.name).join(' + '), members }; };
  if (kind === 'mix') {
    const teams = [0, 1, 2, 3, 4].map(i => {
      const members = i < 2 ? [who(i * 3), who(i * 3 + 1), who(i * 3 + 2)] : [who(6 + (i - 2) * 2), who(7 + (i - 2) * 2)];
      return { id: 't' + i, name: members.map(m => m.name).join(' + '), members };
    });
    const m = { at, teams };
    return { at, run: (c, now, end) => mixAnim(c, m, now, end), events: mixEvents() };
  }
  if (kind === 'finale' || kind === 'lige') {
    const teams = [0, 1, 2, 3, 4, 5].map(i => ({ ...team(i), score: 120000 - 9000 * (kind === 'lige' ? Math.max(0, i - 1) : i) })), f = { at, seed: Math.floor(Math.random() * 1e9), teams, winners0: teams.filter(t => t.score === 120000).map(t => t.id) };
    return { at, run: (c, now, end) => finale(c, f, now, end), events: finaleEvents(f) };
  }
  const f = kind === 'ild' ? { at, kind, crew: [0, 1, 2].map(who) } : kind.startsWith('stik') ? { at, by: who(0), outs: [1, 2, 3].slice(0, kind === 'stik3' ? 3 : 1).map(who) } : { at, kind: 'bus', both: kind === 'begge', by: [team(0)], outs: [team(1)], win: [team(kind === 'begge' ? 2 : 0)] };
  return { at, run: (c, now, end) => sceneRun(c, f, now, end), events: sceneEvents(f) };
}
