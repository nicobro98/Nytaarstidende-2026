// Finalen, ca. 60 sekunder. Holdene er små mennesker, som året 2026 udrydder ét hold ad gangen.
// Til sidst: ulv med laserøjne, en falsk vinder, en falden engel og en høtyv.
import { CHARS } from './chars.js';
import { clamp, lerp, prog, outCubic, inCubic, inOut, outBack, hash, stage, burst, calm, TAU,
  rocket, larva, sun, eclipse, sandworm, longship, iceberg } from './fx.js';
import { INK, PAPER, RED, SERIF, SANS, FIELDS, tick, cutout, put, folk, wingCut, forkCut, wolfCut, wolfEyes, rip, shatter, burnEyes, eyeFire, shades, burn, splash, lensBlood,
  headline, ransom, turn, grain, misprint, bits, amp, frontPage, spinPage } from './paper.js';
import { EVENTS, DEADLY, landscape, prop, month, chase, hud, hostCut, poster } from './year.js';

export const FINALE_END = 120; // FINALE_MS i quiz/worker.js skal passe hertil
// Året fylder altid YEAR sekunder. Måneder, hvor nogen ryger, får KILL sekunder, resten deles ligeligt.
const A = 7, YEAR = 69, KILL = 6.6, B = A + YEAR, SHOT1 = B + 3.2, SHOT2 = B + 5.6, ZAP = B + 8.2, FAKE = B + 10.2, TWIST = B + 14.2, MASK = B + 16.2, PRANK = MASK + 1, RISE = B + 23.6, FORK = RISE + 2.6, CHARGE = FORK + 1.4, STAB = CHARGE + 1, POSTER = STAB + 2.4, WIN = POSTER + 4.6, PAGE = WIN + 3;
const num = n => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, '.');

const who = (x, i) => (x.members ?? x.name.split(' + ')).slice(0, 6).map((m, j) => ({ char: m.char ?? (i * 3 + j * 7) % CHARS.length, seed: i * 7 + j + 1 }));
export function plan(f) {
  const teams = f.teams.map((x, i) => ({ ...x, i, who: who(x, i), size: who(x, i).length }));
  const top = f.winners0 ?? f.lige ?? teams.filter(x => x.score === teams[0].score).map(x => x.id);
  const win = teams.filter(x => top.includes(x.id)), rest = teams.filter(x => !top.includes(x.id));
  const duel = win.length > 1 ? win : [win[0], ...rest.slice(0, 1)];
  const out = teams.filter(x => !duel.includes(x)).reverse(); // lavest først
  const slots = EVENTS.map((act, i) => ({ act, out: [] }));
  const n = Math.min(out.length, DEADLY.length), fatal = slots.filter(s => DEADLY.slice(0, n).includes(s.act[1])); // i kalenderrækkefølge
  fatal.forEach((s, j) => { s.out = out.slice(Math.floor(j * out.length / n), Math.floor((j + 1) * out.length / n)); });
  const calmD = (YEAR - n * KILL) / (EVENTS.length - n); let from = A;
  for (const s of slots) { s.from = from; s.D = s.out.length ? KILL : calmD; s.hit = from + (s.out.length ? 3 : s.D * 0.58); from += s.D; }
  // Blandet opstilling, så placeringen ikke afslører noget
  let alive = teams.slice().sort((a, b) => hash(f.seed % 9973 + a.i * 13) - hash(f.seed % 9973 + b.i * 13));
  const lvl = [[A, 0]];
  slots.forEach((s, i) => {
    s.alive = alive; s.aim = !s.act[2] ? [] : s.out.length ? s.out : [alive[Math.floor(hash(f.seed % 9973 + i) * alive.length)]];
    alive = alive.filter(x => !s.out.includes(x)); s.after = alive;
    if (s.out.length) lvl.push([s.hit, Math.max(...s.out.map(x => x.score))]);
  });
  lvl.push([B - 1, Math.max(lvl.at(-1)[1], Math.min(...duel.map(x => x.score)))]); // tæller videre til nummer to, så den også virker med et eller to hold
  // Fælles tæller: går kun op, og et hold falder fra, når dets pointtal er nået
  const level = t => { for (let i = 1; i < lvl.length; i++) if (t < lvl[i][0]) return lerp(lvl[i - 1][1], lvl[i][1], inOut(prog(t, lvl[i - 1][0], lvl[i][0]))); return lvl.at(-1)[1]; };
  const tie = win.length > 1, solo = teams.length === 1;
  const hero = tie ? win.slice(1) : win, fake = tie ? win[0] : duel[1] ?? null;
  return { teams, win, duel: alive, slots, level, hero, fake, tie, solo, peace: tie || solo, seed: f.seed % 9973 };
}

export const bassLine = [55, 55, 65.4, 55, 82.4, 73.4, 65.4, 49];
export function finaleEvents(f) {
  const p = plan(f), ev = [[0, 'boom'], [0.1, 'howl'], [3, 'boom'], [4, 'boom'], [5, 'boom']], add = (...e) => ev.push(...e);
  const notes = bassLine;
  for (const [i, s] of p.slots.entries()) if (i) add([s.from - 0.05, 'noise', 0.3, 5000, 0.45, 1200]); // papir der rives
  add([0, 'whoosh', 0.9], [PAGE, 'whoosh', 0.9], [PAGE + 0.9, 'boom']);
  for (let t = 6, i = 0; t < ZAP; i++) {
    const heat = prog(t, 6, ZAP);
    add([t, 'bass', notes[i % 8] * (t > B ? 1.33 : 1), 0.09 + 0.08 * heat]);
    if (i % 4 === 0) add([t, 'kick', 0.7]); if (i % 8 === 4) add([t, 'snare']);
    t += lerp(0.15, 0.1, heat);
  }
  const splat = t => add([t, 'noise', 0.35, 900, 1, 110], [t + 0.03, 'tone', 190, 0.25, 'sine', 0.6, 45], [t + 0.16, 'noise', 0.2, 500, 0.5, 160]);
  for (const s of p.slots) {
    if (!s.act[2]) { add([s.from + 0.2, 'whoosh', 0.7], [s.from + 0.7, 'coin'], [s.from + 1.5, 'coin']); continue; }
    hops(p, s).forEach(([t]) => add([t, 'tick', 1.2])); add([s.hit - 0.9, 'whoosh', 0.9]);
    if (s.act[1] === 'gta') { for (let i = 0; i < 7; i++) add([s.from + i * 0.4, 'tone', 620, 0.38, 'triangle', 0.16, i % 2 ? 620 : 980]); add([s.hit - 0.5, 'noise', 0.6, 2600, 0.6, 1500]); }
    if (!s.out.length) { add([s.hit + 0.35, 'coin']); continue; }
    add([s.hit, 'boom']);
    if (s.act[2] === 'splat') splat(s.hit);
    else if (s.act[2] === 'ice') for (let i = 0; i < 7; i++) add([s.hit + 0.1 + i * 0.05, 'tone', 2200 + 500 * (i % 3), 0.12, 'triangle', 0.2]);
    else add([s.hit, 'noise', 1.2, 3500, 0.6, 900]);
  }
  add([B, 'howl']);
  for (const [t, len] of [[SHOT1, 1.5], [SHOT2, 1.5], [ZAP, 1.2]]) add([t, 'tone', 1900, len, 'sawtooth', 0.22, 180], [t, 'tone', 950, len, 'square', 0.12, 90], [t, 'noise', len, 4000, 0.4, 1500]);
  add([ZAP - 2, 'riser', 2], [ZAP + 0.9, 'boom']);
  if (!p.peace) { add([FAKE, 'chord', 262, 1], [FAKE + 0.5, 'chord', 349, 0.5], [FAKE + 1, 'chord', 392, 2]); for (let i = 0; i < 12; i++) add([FAKE + 0.4 + i * 0.16, 'coin']); }
  add([TWIST, 'scratch'], [MASK, 'whoosh', 0.7], [PRANK, 'boom'], [POSTER - 0.3, 'whoosh', 0.4], [POSTER + 0.1, 'boom'], [POSTER + 1.4, 'boom']);
  for (const [i, n] of [392, 392, 523, 392, 659, 523].entries()) add([PRANK + 0.1 + i * 0.14, 'tone', n, 0.16, 'square', 0.13]); // tv-jingle
  for (let i = 0; i < 9; i++) add([PRANK + 1.1 + i * 0.19, 'noise', 0.13, 900 + 350 * (i % 3), 0.3, 700]); // dåselatter
  for (const [i, n] of [220, 262, 330, 440, 523, 659].entries()) add([RISE + i * 0.3, 'tone', n, 3.2, 'sine', 0.13, n, 0.8]); // mørkt kor
  add([FORK, 'whoosh', 0.4], [FORK + 0.4, 'boom'], [FORK + 0.4, 'tone', 1400, 0.7, 'triangle', 0.3, 1300], [CHARGE - 1, 'riser', 1.9], [STAB, 'boom'], [WIN, 'boom'], [WIN + 0.6, 'boom']);
  splat(STAB); splat(STAB + 0.45);
  [262, 262, 262, 349, 392, 349, 392, 523].forEach((n, i) => add([WIN + [0, 0.2, 0.4, 0.6, 1.2, 1.8, 2.1, 2.4][i], 'chord', n, i === 7 ? 3.5 : 0.5, 0.12]));
  for (let i = 0; i < 24; i++) add([WIN + 0.5 + i * 0.19, 'coin']);
  return ev;
}

// Lyskeglen hopper mellem holdene og bremser, før den vælger
function hops(p, s) {
  const n = 10, end = s.hit - Math.min(1, s.D * 0.27);
  return Array.from({ length: n }, (_, i) => [lerp(s.from, end, (i / (n - 1)) ** 1.6), i === n - 1 ? s.aim[0] : s.alive[Math.floor(hash(p.seed + s.from * 3 + i) * s.alive.length)]]);
}

// Rækker af hold: {x, y (fødder), u (skala), w (plads)}
function layout(list, W, H) {
  const per = Math.max(1, W > H ? Math.min(8, Math.ceil(list.length / (list.length > 8 ? 2 : 1))) : list.length > 12 ? 5 : list.length > 8 ? 4 : list.length > 4 ? 3 : 2);
  const rows = Math.ceil(list.length / per), top = H * 0.46, bottom = H * 0.885, rh = Math.min((bottom - top) / rows, H * 0.3), pos = new Map();
  for (let r = 0; r < rows; r++) {
    const row = list.slice(r * per, (r + 1) * per), w = Math.min(W * 0.98 / row.length, W * 0.5, H * 0.46);
    row.forEach((team, i) => pos.set(team.id, { x: W / 2 + (i - (row.length - 1) / 2) * w, y: bottom - (rows - 1 - r) * rh - rh * 0.2, w, rh, u: Math.min(rh * 0.82 / 140, w * 0.94 / (60 * team.size + 24)) }));
  }
  return pos;
}
const DPR = () => Math.min(devicePixelRatio || 1, 2);
function group(c, team, spot, fn) {
  for (let i = 0; i < team.size; i++) {
    c.save(); c.translate(spot.x + (i - (team.size - 1) / 2) * 60 * spot.u, spot.y); c.scale(spot.u, spot.u);
    fn(i, team.who[i], spot.u * DPR()); c.restore();
  }
}
const label = (c, team, s) => headline(c, team.name, s.x, s.y + s.rh * 0.12, clamp(s.rh * 0.12, 11, 24), { max: s.w * 0.95, font: SANS, weight: 800, lines: team.size > 1 && s.w < 150 ? 2 : 1, bg: '#fff', seed: team.i, rot: (hash(team.i) - 0.5) * 0.06 });

export function finale(canvas, f, now, onEnd) {
  const p = plan(f), beats = [...p.slots.map(s => s.hit), ZAP + 0.9, PRANK, STAB, POSTER, WIN];
  let ended = false, buzz = -1;
  return stage(canvas, (c, W, H) => {
    const t = (now() - f.at) / 1000;
    if (t >= FINALE_END && !ended) { ended = true; onEnd?.(); }
    draw(c, W, H, t, p);
    const n = beats.filter(x => x <= t).length;
    if (buzz >= 0 && n > buzz) try { navigator.vibrate?.(n > p.slots.length ? [200, 60, 300] : 90); } catch {}
    buzz = n;
  });
}

function draw(c, W, H, t, p) {
  const big = Math.min(W * 0.14, H * 0.1), mid = W / 2, max = W * 0.95, si = p.slots.findIndex(s => t >= s.from && t < s.from + s.D), slot = p.slots[si];
  const hits = [3, 4, 5, ZAP + 0.9, PRANK, FORK + 0.4, STAB, POSTER + 0.1, WIN, PAGE + 0.85, ...p.slots.filter(s => s.out.length).map(s => s.hit)];

  // ---------- kamera: hug ind på hvert slag ----------
  let shake = 0, punch = 0;
  for (const x of hits) if (t > x) { shake += 22 * Math.exp(-(t - x) * 6); punch += 0.13 * Math.exp(-(t - x) * 5); }
  for (const x of [SHOT1, SHOT2, ZAP]) if (t > x && t < x + 1.3) shake += 5;
  if (slot?.out.length && t < slot.hit) punch += 0.07 * inCubic(prog(t, slot.from, slot.hit));
  if (t > CHARGE && t < STAB) punch += 0.16 * inCubic(prog(t, CHARGE, STAB));
  if (calm) shake = punch = 0;
  c.save(); c.translate(mid + Math.sin(t * 91) * shake, H / 2 + Math.cos(t * 77) * shake); c.rotate(calm ? 0 : 0.012 * Math.sin(t * 0.9) + shake * 0.0009 * Math.sin(t * 50)); c.scale(1.03 + punch, 1.03 + punch); c.translate(-mid, -H / 2);

  // ---------- siderne, der rives af ----------
  const pages = [[-9, PAPER], [3, FIELDS[0]], ...p.slots.map((s, i) => [i ? s.from : 4.4, s.act[5]]), [B, FIELDS[0]], ...(p.peace ? [] : [[FAKE, FIELDS[5]]]), [TWIST, INK], [PRANK - 0.1, FIELDS[5]], [RISE - 0.2, INK], [STAB - 0.02, PAPER], [POSTER, FIELDS[1]], [WIN, FIELDS[0]]];
  const pi = pages.findLastIndex(x => t >= x[0]), now = Math.max(0, pi);
  turn(c, W, H, pages[Math.max(0, now - 1)][1], pages[now][1], pages[now][0] === STAB - 0.02 ? 1 : prog(t, pages[now][0], pages[now][0] + 0.45), t, now);

  if (t >= 4.4 && t < B) { landscape(c, W, H, t, p.slots, Math.max(0, si)); if (slot && !slot.act[2]) prop(c, W, H, t, slot); crowd(c, W, H, t, p, slot); }
  if (t >= B) duel(c, W, H, t, p, big);
  if (t > WIN) bits(c, t, W, H, 110);
  c.restore();
  for (const s of p.slots) if (s.out.length && s.act[2] === 'splat') lensBlood(c, W, H, t - s.hit, s.from | 0);
  if (slot?.act[1] === 'gta') hud(c, W, H, t, slot);
  lensBlood(c, W, H, t - STAB, 5, 15);

  // ---------- skrift ----------
  const pop = (a, d = 0.25) => { const k = prog(t, a, a + d); return k <= 0 ? 0 : lerp(1.9, 1, outBack(k)); }, H1 = H * 0.075;
  if (t < 3) {
    if (t < 0) ransom(c, 'GØR JER KLAR', mid, H * 0.45, big * 1.2, t + 4, { max });
    else spinPage(c, frontPage('start' + p.seed, { kicker: '31. december', head: 'Kun ét hold overlever natten', sub: `${p.teams.length} hold kæmper om sejren`, field: FIELDS[5], photo: c => { const v = wolfCut(1, 2); c.save(); c.translate(0, -130); c.scale(1.5, 1.5); put(c, v); wolfEyes(c, 1); c.restore(); } }), W, H, prog(t, 0, 0.95), t);
  } else if (t < 6) {
    const n = Math.floor(t), d = t - n, z = lerp(2.4, 1, outBack(prog(d, 0, 0.3))) * (1 + d * 0.1), low = prog(t, 4.9, 5.1);
    c.save(); c.translate(mid, H * lerp(0.46, 0.17, low)); c.rotate((n % 2 ? 1 : -1) * 0.07); c.scale(z, z); c.font = `400 ${big * lerp(6, 2.6, low)}px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText(6 - n, 0, 0); c.restore();
  } else if (slot) {
    const lost = slot.out.length, d = t - slot.hit, x = Math.min(W * 0.27, H * 0.17) * 1.22, tw = W - x - W * 0.02;
    month(c, W, H, t, slot, p.slots[si - 1]);
    headline(c, slot.act[0], x + tw / 2, H1, big * 0.72, { max: tw, lines: 2, scale: pop(slot.from + 0.15), rot: -0.02, bg: INK, fg: PAPER });
    if (d > 0.12 && slot.aim.length) headline(c, slot.aim.map(x => x.name).join(' og '), mid, H * 0.18, big * 0.55, { max, lines: 2, font: SANS, weight: 800, bg: '#fff', scale: pop(slot.hit + 0.12), rot: 0.015 });
    if (d > (lost ? 0.8 : 0.25) && slot.aim.length) lost ? slot.act[1] !== 'gta' && ransom(c, slot.act[3], mid, H * 0.305, big, d - 0.8, { max, rot: -0.05, seed: si }) : headline(c, 'Klarede den', mid, H * 0.285, big * 0.8, { max, bg: '#fff', scale: pop(slot.hit + 0.25), rot: -0.05 });
  } else if (t >= B && t < ZAP + 0.9) t < SHOT1 ? headline(c, p.solo ? 'Alene mod ulven' : p.duel.length > 2 ? 'Finalen' : 'Den sidste duel', mid, H1, big * 1.05, { max, bg: INK, fg: PAPER, scale: pop(B + 0.2), rot: -0.02 }) : ransom(c, 'LASERULV!', mid, H1, big * 1.25, t - SHOT1, { max, rot: -0.03 });
  else if (t >= ZAP + 0.9 && t < FAKE) ransom(c, 'ÅH NEJ!', mid, H * 0.1, big * 1.6, t - ZAP - 0.9, { max });
  else if (t >= FAKE && t < TWIST) {
    if (p.peace) headline(c, 'Er det slut?', mid, H * 0.09, big * 1.2, { max, scale: pop(FAKE) });
    else { headline(c, 'Vinderen er fundet', mid, H * 0.06, big * 0.55, { max, font: SANS, weight: 900, bg: INK, fg: PAPER, scale: pop(FAKE + 0.1) }); headline(c, amp(p.fake.name), mid, H * 0.19, big * 1.1, { max, lines: 2, scale: pop(FAKE + 0.45), rot: -0.03 }); }
  } else if (t >= TWIST && t < FORK) {
    if (t >= PRANK && t < RISE) { ransom(c, 'DET VAR EN PRANK', mid, H * 0.085, big * 1.25, t - PRANK, { max, rot: -0.03 }); if (t > PRANK + 1) headline(c, 'Ulven var bare Martin Johannes Larsen', mid, H * 0.185, big * 0.52, { max, lines: 2, font: SANS, weight: 800, bg: '#fff', scale: pop(PRANK + 1) }); if (t > PRANK + 2.2 && !p.peace) headline(c, `${amp(p.fake.name)} har slet ikke vundet`, mid, H * 0.94, big * 0.62, { max, lines: 2, bg: INK, fg: PAPER, scale: pop(PRANK + 2.2), rot: 0.02 }); }
    else headline(c, t < RISE ? 'Vent lige lidt …' : 'Vi retter en fejl:', mid, H * 0.075, big * 0.95, { max, scale: pop(TWIST + 0.35) });
    if (t > RISE + 0.6) headline(c, 'nogen rejser sig', mid, H * 0.17, big * 0.85, { max, scale: pop(RISE + 0.6), bg: RED, fg: '#fff', rot: -0.03 });
  } else if (t >= FORK && t < STAB) ransom(c, t < CHARGE ? 'MED EN HØTYV' : 'AAAAARGH!', mid, H * 0.1, big * 1.3, t - (t < CHARGE ? FORK + 0.3 : CHARGE), { max, rot: calm ? 0 : 0.03 * Math.sin(t * 28), gap: 0.025 });
  else if (t >= STAB && t < POSTER) ransom(c, 'STANGET!', mid, H * 0.12, big * 1.75, t - STAB, { max, rot: -0.07, gap: 0.02 });
  else if (t >= POSTER && t < WIN) frame(c, W, H, t, p);
  else if (t >= WIN) {
    const names = p.win.map(x => amp(x.name)).join(' og ');
    if (t < PAGE + 0.5) { headline(c, p.tie ? 'Uafgjort! Delt sejr' : 'Rettelse: den rigtige vinder er', mid, H * 0.06, big * 0.52, { max, font: SANS, weight: 900, bg: INK, fg: PAPER, scale: pop(WIN) }); headline(c, names, mid, H * 0.235, big * 1.25, { max, lines: p.tie ? 3 : 2, scale: pop(WIN + 0.15), rot: -0.03 }); }
    spinPage(c, frontPage('win' + p.seed + names, { kicker: num(p.win[0].score) + ' point', head: p.tie ? `${names} deler sejren` : `${names} genopstår og vinder`, sub: p.peace ? 'Ulvemasken spiddet med høtyv' : `${p.fake.name} spiddet med høtyv`, field: FIELDS[0], photo: (c, ph) => winners(c, p, ph) }), W, H, prog(t, PAGE, PAGE + 0.9), t);
  }
  if (t >= 6 && t < B) headline(c, num(p.level(t)) + ' point', slot?.act[1] === 'gta' ? W * 0.62 : mid, H * 0.955, big * 0.55, { max, font: SANS, weight: 900, bg: INK, fg: PAPER, seed: 4 });
  for (const x of hits) misprint(c, W, H, t - x, x === STAB ? 1.6 : 1);
  grain(c, W, H, t);
}

function frame(c, W, H, t, p) { // plakaten falder ned på sit søm og svinger
  const d = t - POSTER, team = p.fake && !p.peace ? p.fake : p.win[0], h = Math.min(H * 0.84, W * 0.88 / 0.778), w = h * 0.778, y = lerp(-H * 1.1, 0, inCubic(prog(d, 0, 0.12))), swing = 0.16 * Math.exp(-d * 1.5) * Math.cos(d * 8);
  c.save(); c.translate(W / 2, H * 0.03 + y); c.rotate(calm ? 0 : swing); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-w * 0.3, H * 0.08); c.lineTo(0, 0); c.lineTo(w * 0.3, H * 0.08); c.stroke(); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + 10, H * 0.08 + 14, w, h); c.drawImage(poster(p.seed + team.id, team, !p.peace), -w / 2, H * 0.08, w, h);
  if (d > 1.4 && !p.peace) { const k = outBack(prog(d, 1.4, 1.6)), z = lerp(3, 1, k); c.save(); c.translate(0, H * 0.08 + h * 0.6); c.rotate(-0.25); c.scale(z, z); c.globalAlpha = Math.min(1, k); c.font = `900 ${w * 0.115}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.strokeStyle = RED; c.lineWidth = w * 0.018; c.fillRect(-w * 0.43, -w * 0.09, w * 0.86, w * 0.18); c.strokeRect(-w * 0.43, -w * 0.09, w * 0.86, w * 0.18); c.fillStyle = RED; c.fillText('TAGET AF PLAKATEN', 0, w * 0.008, w * 0.8); c.restore(); }
  c.restore();
}
function winners(c, p, ph) {
  const all = p.win.flatMap(team => team.who), u = Math.min(ph / 200, 620 / (all.length * 84 + 60));
  for (const pass of [0, 1]) all.forEach((o, i) => { c.save(); c.translate((i - (all.length - 1) / 2) * 84 * u, 0); c.scale(u, u); if (!pass) put(c, wingCut(1, 2)); else { put(c, folk(0, o, 'glad', 2)); c.translate(24, -52); c.rotate(-1.35); put(c, forkCut(2)); } c.restore(); });
}

// ---------- del 1: udryddelsen ----------
function perish(c, t, d, kind, o, res) {
  if (kind === 'ash') return burn(c, folk(0, o, d < 0.1 ? 'fear' : 'char', res), d, o.seed * 31);
  if (kind === 'eyes') return burnEyes(c, folk(0, o, d < 0.35 ? 'fear' : 'char', res), d, o.seed * 31);
  if (kind === 'ice') return d < 0.1 ? put(c, folk(0, o, 'ice', res)) : shatter(c, folk(0, o, 'ice', res), d - 0.1, o.seed * 31);
  c.save(); c.globalCompositeOperation = 'multiply'; c.save(); c.scale(1, 0.32); splash(c, 0, 0, 62 * outCubic(prog(d, 0, 0.3)), o.seed * 13); c.restore();
  splash(c, 0, -80, 58 * outBack(prog(d, 0, 0.14)) * (1 - prog(d, 0.5, 1.1)), o.seed * 17, d * 60); c.restore();
  rip(c, folk(0, o, 'dead', res), d, o.seed * 31);
}
function crowd(c, W, H, t, p, slot) {
  const s = slot ?? p.slots[0], before = layout(s.alive, W, H), next = s.after.length ? layout(s.after, W, H) : before;
  const shift = inOut(prog(t, s.from + s.D - 0.5, s.from + s.D)), lit = slot && s.aim.length && hops(p, s).filter(h => h[0] <= t).at(-1)?.[1];
  const chosen = slot && s.aim.length && t > s.hit - Math.min(1, s.D * 0.27), at = team => { const a = before.get(team.id), b = next.get(team.id) ?? a; return Object.fromEntries(Object.keys(a).map(k => [k, lerp(a[k], b[k], shift)])); };
  const kind = s.act[2], d = t - s.hit;
  for (const team of s.alive) {
    const spot = at(team), hit = s.out.includes(team), aimed = chosen && s.aim.includes(team), drop = outBack(prog(t, 4.5 + team.i * 0.07, 5.1 + team.i * 0.07));
    if (lit === team && d < 0.3 || aimed && d < 0.3) mark(c, spot, team, t, aimed);
    spot.y -= (1 - drop) * H;
    if (hit && d >= 0) { if (shift < 0.7) group(c, team, spot, (i, o, res) => perish(c, t, Math.max(0, d - i * 0.15) * 0.55, kind, o, res)); continue; }
    const saved = !hit && s.aim.includes(team) && d > 0, state = hit && kind === 'ice' && d > -0.35 ? 'ice' : saved ? 'cheer' : (aimed || lit === team) && d < 0 ? 'fear' : chosen && d < 0.5 ? 'near' : slot && !s.act[2] && t > s.from + 0.8 ? 'party' : 'walk';
    group(c, team, spot, (i, o, res) => {
      const j = tick(t + o.seed, 7), hop = saved ? -46 * Math.abs(Math.sin(d * 7)) * Math.exp(-d) : state === 'walk' ? -8 * (j % 2) : state === 'party' ? -14 * (j % 2) : 0;
      c.translate(0, hop); c.rotate((hash(j + o.seed * 9) - 0.5) * (state === 'fear' ? 0.14 : 0.05)); put(c, folk(t, o, state, res));
      if (kind === 'eyes' && slot && t > s.from + 0.5) { const k = outBack(prog(t, s.from + 0.5 + (o.seed % 5) * 0.05, s.from + 0.8 + (o.seed % 5) * 0.05)); if (!hit) { c.translate(0, -70 * (1 - k)); if (k > 0) shades(c); } else if (d > -0.4) eyeFire(c, t, o.seed, 0.7 * prog(d, -0.4, 0)); }
    });
    if (drop > 0.9) label(c, team, spot);
  }
  if (slot && s.aim.length) { const spot = before.get(s.aim[0].id); s.act[1] === 'gta' ? chase(c, W, H, t, s, spot) : actor(c, W, H, t, s, spot, s.D); }
}
function mark(c, s, team, t, sure) { // redaktørens tusch: ring om den udvalgte
  c.save(); c.translate(s.x, s.y - 66 * s.u); c.rotate((hash(tick(t, 8)) - 0.5) * 0.12); c.strokeStyle = RED; c.lineWidth = Math.max(4, 8 * s.u) * (sure ? 1.5 : 1); c.lineCap = 'round';
  const rx = Math.min(s.w * 0.5, (30 + 25 * team.size) * s.u + 12), ry = 96 * s.u; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = -2.2 + i / 40 * TAU * 1.12, q = 1 + i / 40 * 0.09; c.lineTo(Math.cos(a) * rx * q, Math.sin(a) * ry * q); } c.stroke(); c.restore();
}

const FIG = { larva: [260, 130, 155, 65], ship: [270, 230, 125, 120], rocket: [120, 290, 60, 120], worm: [160, 300, 80, 70], berg: [220, 230, 110, 115], heat: [250, 250, 125, 125], eclipse: [300, 300, 150, 150] };
function figure(c, kind, t, u, k) {
  const f = tick(t, 9) % 5, q = f * 0.13, fn = { larva: c => larva(c, q), ship: c => longship(c, q), rocket: c => rocket(c, q), worm: c => sandworm(c, q), berg: iceberg, heat: c => sun(c, q), eclipse: c => eclipse(c, k, q) }[kind];
  const id = kind === 'eclipse' ? kind + k + f % 2 : kind === 'berg' ? kind : kind + f; put(c, cutout(id, ...FIG[kind], Math.min(2, Math.max(0.8, Math.round(u * DPR() * 2) / 2)), fn, 5), 7);
}
function actor(c, W, H, t, s, spot, D) {
  const start = s.hit - Math.min(1.2, D * 0.33), k = prog(t, start, s.hit), after = prog(t, s.hit + 0.12, Math.min(s.hit + 1.5, s.from + D)), miss = !s.out.length, kind = s.act[1];
  if (k <= 0 || after >= 1) return;
  const unit = clamp(spot.u * 1.25, Math.min(W, H) / 470, Math.min(W * 0.6, H * 0.4) / 200), dir = spot.x < W / 2 ? 1 : -1, body = spot.y - 60 * spot.u, off = miss ? dir * spot.w * 0.6 : 0;
  const show = (x, y, sc, flip = 1, rot = 0, jaw = 0) => { c.save(); c.translate(x, y); c.rotate(rot + (hash(tick(t, 9)) - 0.5) * 0.06); c.scale(unit * sc * flip, unit * sc); figure(c, kind, t, unit * sc, jaw); c.restore(); };
  const inX = lerp(spot.x + dir * W * 1.2, spot.x + dir * unit * 80, inCubic(k)), hop = miss ? -unit * 190 * Math.sin(Math.PI * clamp(k * 0.5 + after)) : 0, outX = inX - dir * W * 1.6 * inCubic(after);
  switch (kind) {
    case 'larva': return show(outX, spot.y - unit * 38 + hop, 1.2, -dir);
    case 'ship': return show(outX, spot.y - unit * 48 + hop, 1.25, -dir, -0.1 * dir * k);
    case 'rocket': return show(spot.x + off, k < 1 ? lerp(H * 1.4, body, inCubic(k)) : lerp(body, -H * 0.6, inCubic(prog(after, 0, 0.7))), 1.05);
    case 'worm': return show(spot.x + off, lerp(H * 1.4, body, outBack(k)) + H * 1.1 * inCubic(after), 1.25);
    case 'berg': c.save(); c.globalAlpha = 1 - prog(after, 0.15, 0.5); show(spot.x + off, lerp(-H * 0.4, spot.y - unit * 90, inCubic(k)), 1.05, 1, 0.2 * (1 - k)); return c.restore();
    case 'heat': { const sy = lerp(-H * 0.3, H * 0.36, outCubic(k)) - H * inCubic(after); if (k > 0.6 && after < 0.35) beam(c, W / 2, sy, spot.x + off, body, unit * 16, t, '#ffe45c'); return show(W / 2, sy, 0.95); }
    case 'eclipse': if (k > 0.8 && !miss && after < 0.45) s.out.forEach(team => beam(c, W / 2, H * 0.3, layout(s.alive, W, H).get(team.id).x, spot.y - 85 * spot.u, unit * 7, t, '#ffe45c')); return show(W / 2, H * 0.3 - H * inCubic(after), 0.85, 1, 0, Math.round(outCubic(k) * 6) / 6);
  }
}
function beam(c, x1, y1, x2, y2, w, t, col = RED) { // flad trykfarve med flosset kant
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1), f = tick(t, 14); c.save(); c.translate(x1, y1); c.rotate(a);
  for (const [m, k] of [[1, col], [0.36, '#fff']]) { c.fillStyle = k; c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(i / 12 * L, -w * m * (0.45 + 0.3 * hash(f + i)) * (0.7 + i / 24)); for (let i = 12; i >= 0; i--) c.lineTo(i / 12 * L, w * m * (0.45 + 0.3 * hash(f + i + 30)) * (0.7 + i / 24)); c.fill(); } c.restore();
  c.save(); c.translate(x2, y2); for (const [r, k] of [[w * 2.6, col], [w * 1.5, '#ffd21f'], [w * 0.8, '#fff']]) { c.fillStyle = k; c.beginPath(); for (let i = 0; i < 22; i++) { const q = i / 22 * TAU, z = r * (i % 2 ? 0.5 : 0.8 + 0.5 * hash(f + i)); c.lineTo(Math.cos(q) * z, Math.sin(q) * z); } c.fill(); } c.restore();
}

// ---------- del 2: laserulven, den faldne engel og høtyven ----------
function duel(c, W, H, t, p, big) {
  const n = p.duel.length, gy = H * 0.86, w = Math.min(W / n, H * 0.75);
  const spots = new Map(p.duel.map((team, i) => [team.id, { x: W / 2 + (i - (n - 1) / 2) * w, y: gy, w, rh: H * 0.3, u: Math.min(H * 0.25 / 140, w * 0.88 / (60 * team.size + 14)) }]));
  const heroX = p.hero.reduce((a, x) => a + spots.get(x.id).x, 0) / p.hero.length;
  const shots = [[SHOT1, 1.4, p.fake ?? p.hero[0]], [SHOT2, 1.4, p.hero[0]], [ZAP, 1.25, null]], live = shots.find(([a, len]) => t >= a && t < a + len), hurt = ZAP + 0.25;

  // brændemærker efter skud forbi
  for (const [a, len, near] of shots) if (near && t > a && t < STAB) { const s = spots.get(near.id), k = prog(t, a, a + len); c.strokeStyle = t > TWIST && t < PRANK || t > RISE ? PAPER : INK; c.globalAlpha = 0.85; c.lineWidth = big * 0.12; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 14 * k; i++) c.lineTo(s.x + lerp(-0.6, 0.6, inOut(i / 14)) * s.w, s.y + H * 0.035 + (hash(i + a) - 0.5) * big * 0.14); c.stroke(); c.globalAlpha = 1; }

  // ulven
  const ws = Math.min(W * 1.02 / 215, H * 0.5 / 220), slain = p.peace && t > STAB, charge = Math.max(...shots.map(([a]) => (t < a ? prog(t, a - 0.7, a) : 0))), f = tick(t, 8);
  const wx = W / 2 + (hash(f) - 0.5) * 4, wy = lerp(H * 1.3, H * 0.41, outBack(prog(t, B + 0.1, B + 1.1)));
  const off = inOut(prog(t, MASK, MASK + 0.8)), gone = inCubic(prog(t, RISE + 0.5, RISE + 1.5));
  if (off > 0 && gone < 1) { // tegnet vært bag masken; smutter inden høtyven
    const wow = t > RISE - 0.4 ? 1 : 0, z = ws * 0.9; c.save(); c.translate(W / 2 + (hash(f) - 0.5) * 4, H * lerp(0.42, 0.5, off) + gone * H); c.rotate((hash(f + 3) - 0.5) * 0.05 + (t > PRANK && !wow ? 0.05 * Math.sin(t * 9) : 0)); c.scale(z, z); put(c, hostCut(t > PRANK && !wow ? f % 2 : 0, wow, z * DPR()), 9); c.restore();
  }
  if (!(t > POSTER)) {
    c.save(); const z = ws * (1 + 0.1 * charge) * lerp(1, 0.52, off), px = lerp(wx, W * 0.83, off), py = lerp(wy, H * 0.3, off) - Math.sin(off * Math.PI) * H * 0.22, back = p.peace ? inOut(prog(t, RISE, RISE + 1)) : 0;
    c.globalAlpha = t >= TWIST && t < MASK ? 0.8 : 1; c.translate(lerp(px, wx, back), p.peace ? lerp(py, H * 0.4, back) : py + gone * H); c.rotate((hash(f + 5) - 0.5) * 0.03 + 0.04 * Math.sin(t * 1.4) + 0.35 * off * (1 - back)); c.scale(z, z); const v = wolfCut(live ? 1 : charge * 0.75, z * DPR());
    slain ? rip(c, v, t - STAB, 3, 1.4) : (put(c, v, 8), off < 0.3 ? wolfEyes(c, live ? 1 : t > TWIST ? 0 : charge) : hollow(c)); c.restore();
  }

  const lift = inOut(prog(t, RISE, FORK)), dash = inCubic(prog(t, CHARGE, STAB)), back = outCubic(prog(t, POSTER - 0.2, POSTER + 0.6));
  for (const team of p.duel) {
    const s = { ...spots.get(team.id) }, hero = p.hero.includes(team), scared = t > SHOT1 - 0.6 && t < ZAP + 1.2;
    const show = (o, res, state) => { c.rotate((hash(tick(t + o.seed, 7) + o.seed) - 0.5) * 0.07); put(c, folk(t, o, state, res)); };
    if (!hero) {
      if (!p.peace && t >= STAB) { impaled(team, s); continue; }
      group(c, team, s, (i, o, res) => { const state = scared || !p.peace && t > FORK ? 'fear' : t >= WIN || t > FAKE && t < PRANK && !p.peace ? 'cheer' : t >= PRANK && t < WIN ? 'near' : 'idle'; if (state === 'cheer') c.translate(0, -26 * Math.abs(Math.sin(t * 6 + i))); show(o, res, state); });
      label(c, team, s); continue;
    }
    // helten: ramt, falder om, rejser sig med sorte vinger
    const fall = inCubic(prog(t, hurt + 0.6, hurt + 1.1)) * (1 - lift);
    if (t > RISE - 0.2 && t < STAB) { c.save(); c.globalAlpha = prog(t, RISE - 0.2, RISE + 0.3); c.fillStyle = FIELDS[0]; c.beginPath(); c.moveTo(s.x - s.w * 0.07, -H * 0.1); c.lineTo(s.x + s.w * 0.07, -H * 0.1); c.lineTo(s.x + s.w * 0.47, s.y + H * 0.02); c.lineTo(s.x - s.w * 0.47, s.y + H * 0.02); c.fill(); c.restore(); }
    const target = p.peace ? { x: wx, y: wy + 90 * s.u } : spots.get(p.fake.id), side = (p.peace ? W / 2 : target.x) < s.x - 1 ? -1 : 1, reach = p.peace ? 0 : (60 * (team.size - 1) / 2 + 95) * s.u;
    const float = H * 0.055 * lift * (1 - dash) * (1 + 0.3 * Math.sin(t * 3)), go = dash * (1 - back), pos = { ...s, x: lerp(s.x, target.x - side * reach, go), y: lerp(s.y, target.y, go) - float };
    const angle = lerp(-1.35, p.peace ? -1.2 : -0.12, clamp(dash * 2)) * (1 - back) - 1.35 * back, state = t < hurt ? (scared ? 'fear' : 'idle') : t < hurt + 0.6 ? 'char' : t < RISE + 0.3 ? 'corpse' : t < WIN ? 'evil' : 'glad';
    if (dash > 0 && dash < 1) for (let g = 3; g > 0; g--) { const q = inCubic(prog(t - g * 0.07, CHARGE, STAB)); c.save(); c.globalAlpha = 0.18; group(c, team, { ...pos, x: lerp(s.x, target.x - side * reach, q), y: lerp(s.y, target.y, q) }, (i, o, res) => put(c, folk(t, o, state, res))); c.restore(); }
    if (lift > 0) group(c, team, pos, (i, o, res) => { const flap = 1 + 0.12 * Math.sin(t * 9 + i); c.scale(flap, 1); put(c, wingCut(lift, res), 7); });
    group(c, team, pos, (i, o, res) => {
      c.scale(side, 1); c.rotate(-1.5 * fall); show(o, res, state);
      if (lift > 0) { c.strokeStyle = FIELDS[0]; c.lineWidth = 6; c.beginPath(); c.ellipse(6, -142, 24, 8, 0.3, 0.5, TAU - 0.35); c.stroke(); }
      if (t > FORK + 0.75) { c.save(); c.translate(24, -52); c.rotate(angle); put(c, forkCut(res), 6); c.restore(); }
      if (t > hurt && t < RISE + 0.6) for (let q = 0; q < 4; q++) { const z = (t * 0.7 + q / 4) % 1; c.fillStyle = `rgba(120,120,120,${0.5 * (1 - z)})`; c.beginPath(); c.arc(Math.sin(q * 9 + t) * 18, -30 - z * 110, 8 + 15 * z, 0, TAU); c.fill(); }
    });
    if (t > FORK && t < FORK + 0.75) for (let i = 0; i < team.size; i++) { const k = inCubic(prog(t, FORK, FORK + 0.4)); c.save(); c.translate(s.x + ((i - (team.size - 1) / 2) * 60 + 28 * side) * s.u, lerp(-H * 0.3, s.y - 70 * s.u, k)); c.scale(s.u, s.u); c.rotate(Math.PI / 2 + (k === 1 ? 0.12 * Math.sin(t * 60) * (1 - prog(t, FORK + 0.4, FORK + 0.75)) : 0)); put(c, forkCut(s.u * DPR()), 6); c.restore(); }
    if (dash === 0 || back === 1) label(c, team, s);
    burst(c, t, RISE + 0.9, s.x, s.y - 60 * s.u, { n: 50, seed: 8, speed: H * 0.8, colors: [INK, '#3a3a3a', PAPER], size: 15, g: 180, life: 2.6 });
  }

  // den falske vinder spiddet: løftes på høtyven og rives over
  function hollow(c) { c.fillStyle = PAPER; for (const s of [-1, 1]) { c.beginPath(); [[20, -12], [48, -24], [42, -6], [26, -2]].forEach(([x, y]) => c.lineTo(x * s, y)); c.fill(); } }
  function impaled(team, s) {
    const d = t - STAB, dir = s.x < heroX ? -1 : 1;
    c.save(); c.globalCompositeOperation = 'multiply'; c.save(); c.translate(s.x, s.y); c.scale(1, 0.26); splash(c, 0, 0, s.w * 0.4 * outCubic(prog(d, 0, 0.5)), 9); c.restore();
    if (t < POSTER) splash(c, s.x, s.y - 90 * s.u, H * 0.13 * outBack(prog(d, 0, 0.16)), 21, d * H * 0.12); c.restore();
    if (d < 2) group(c, team, { ...s, x: s.x, y: s.y - H * 0.12 * outBack(prog(d, 0, 0.35)) }, (i, o, res) => { const v = folk(0, o, 'dead', res); if (d < 0.55) { c.translate(0, -60); c.rotate(dir * 0.35 * Math.sin(d * 22)); c.translate(0, 60); put(c, v); } else rip(c, v, d - 0.55, o.seed * 11, 1.5); });
  }
  const at = p.peace ? { x: wx, y: H * 0.4 } : { x: spots.get(p.fake.id).x, y: gy - 80 * spots.get(p.fake.id).u };
  for (const dt of [0, 0.55]) burst(c, t, STAB + dt, at.x, at.y, { n: 110, seed: 6 + dt * 10, speed: H * 1.2, colors: [RED, RED, '#b8001a'], wet: true, size: H * 0.013, life: 1.8 });

  if (live) {
    const [a, len, near] = live, k = (t - a) / len;
    for (const team of near ? [near] : p.hero) { const s = spots.get(team.id), y = near ? s.y + H * 0.035 : s.y - 55 * s.u, x = near ? s.x + lerp(-0.6, 0.6, inOut(k)) * s.w : s.x + Math.sin(t * 25) * 5; for (const e of [-34, 34]) beam(c, wx + e * ws, wy - 11 * ws, x + e * 0.14 * s.u, y, big * 0.27, t); }
  }
}
