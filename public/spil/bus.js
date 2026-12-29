// Under bussen: vises, når to hold står lige, og mindst ét af dem vil have præmien alene.
import { TAU, clamp, lerp, prog, outCubic, inCubic, inOut, outBack, hash, stage, burst, calm } from './fx.js';
import { INK, PAPER, RED, SERIF, SANS, FIELDS, tick, cutout, put, sheet, splash, lensBlood, headline, ransom, grain, misprint, bits, amp, frontPage, spinPage } from './paper.js';
import { P, R, O, cup, item, doll, facade, stik, stikEvents, stikEnd } from './stik.js';
import { ild, ildEvents, ILD_END } from './ild.js';
import { drawFrede, giantRocket, jetFlames } from './frede.js';

export const BUS_END = { one: 33, both: 43 }; // BUS_MS og BEGGE_MS i quiz/worker.js skal passe hertil
const TALK = 3, BUS = 6, EYES = 9;
const times = f => f.both ? { PUSH: 12.2, AIR: 14.8, HIT: 16.6, AFTER: 20.2, THIRD: 23, LAND: 26, ROCKET: 31.2, PAGE: 37.8, END: BUS_END.both } : { PUSH: 11.2, AIR: 12.8, HIT: 14.6, AFTER: 17.8, ROCKET: 21.8, PAGE: 28.0, END: BUS_END.one };
const og = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' og ' + a.at(-1) : a[0] ?? '';
const names = ts => og(ts.map(t => amp(t.name)));
const cast = (ts, s) => ts.flatMap(t => t.members).slice(0, 8).map((m, i) => ({ char: m.char ?? 0, seed: s + i * 3 }));
const cross = (f, i) => times(f).HIT + 0.28 + i * 0.09; // hvornår bussen rammer nr. i

export function busEvents(f) {
  const { PUSH, AIR, HIT, AFTER, THIRD, LAND, ROCKET, PAGE } = times(f), ev = [[0, 'whoosh', 0.6], [0.4, 'chord', 262, 1.4, 0.06], [1.5, 'chord', 349, 1.4, 0.06]], add = (...e) => ev.push(...e);
  const horn = (t, len) => add([t, 'tone', 330, len, 'square', 0.2], [t, 'tone', 415, len, 'square', 0.16]);
  add([BUS, 'noise', 3, 180, 0.5, 420, 1], [BUS, 'tone', 62, 3, 'sawtooth', 0.22, 96]); horn(BUS + 1.5, 0.3); horn(BUS + 1.9, 0.6);
  add([EYES, 'boom']); if (f.both) add([10.6, 'boom']); for (let t = EYES; t < PUSH; t += 0.55) add([t, 'kick', 0.9], [t + 0.17, 'kick', 0.5]);
  add([PUSH + 0.35, 'whoosh', 0.5], [PUSH + 0.6, 'scratch']); if (f.both) for (let i = 0; i < 9; i++) add([PUSH + 0.6 + i * 0.2, 'noise', 0.12, 700 + 300 * (i % 3), 0.6, 300], [PUSH + 0.65 + i * 0.2, 'kick', 0.7]);
  horn(AIR + 0.1, HIT - AIR); add([AIR, 'riser', HIT - AIR], [AIR + 0.6, 'noise', 1.2, 3800, 0.35, 2600]);
  add([HIT + 0.25, 'boom'], [HIT + 0.28, 'noise', 0.4, 900, 1, 110], [HIT + 0.3, 'tone', 190, 0.3, 'sine', 0.6, 45], [HIT + 0.9, 'boom'], [HIT + 0.4, 'noise', 2, 420, 0.5, 120], [HIT + 0.4, 'tone', 100, 2.2, 'sawtooth', 0.2, 50]);
  if (!f.both) { add([AFTER, 'chord', 392, 1.4]); for (let i = 0; i < 10; i++) add([AFTER + 0.1 + i * 0.2, 'coin']); }
  else { add([AFTER, 'tone', 500, THIRD - AFTER, 'sine', 0.2, 1500], [LAND - 1, 'tone', 1500, 1, 'sine', 0.2, 300], [LAND, 'tone', 1900, 0.7, 'triangle', 0.4, 1800], [LAND, 'kick', 1], [LAND + 1.4, 'chord', 392, 1.6]); for (let i = 0; i < 14; i++) add([LAND + 1.5 + i * 0.2, 'coin']); }
  // Krudtminister Fredes kæmperaket-afgang
  add([ROCKET, 'boom'], [ROCKET, 'whoosh', 0.9], [ROCKET + 0.2, 'tone', 250, PAGE - ROCKET - 0.3, 'sawtooth', 0.16, 960], [ROCKET + 0.2, 'noise', PAGE - ROCKET - 0.3, 2200, 0.28, 700]);
  for (let t = ROCKET + 0.5; t < PAGE; t += 0.65) add([t, 'boom'], [t + 0.08, 'noise', 0.2, 2600, 0.22, 800]);
  add([PAGE, 'whoosh', 0.9], [PAGE + 0.9, 'boom']); return ev;
}

// ---------- bussen ----------
const YEL = '#ffc21a', GLASS = '#a9d8ee';
const label = (c, s, x, y, z, col = YEL) => { c.font = `900 ${z}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };
const side = () => cutout('bus-side', 480, 200, 240, 186, 2, c => {
  R(c, -226, -174, 452, 152, YEL, 20); R(c, -226, -70, 452, 12, '#fff'); R(c, -226, -40, 452, 18, '#d98e00', 6);
  for (let i = 0; i < 5; i++) { const x = -212 + i * 68; R(c, x, -146, 60, 62, GLASS, 7); O(c, x + 30, -100, 13, 15, ['#c98d5e', '#f3b996', '#6d6d72', '#ffc7a3', '#8a5a2e'][i]); R(c, x + 14, -88, 32, 6, INK); }
  R(c, 132, -146, 40, 118, GLASS, 5); R(c, 150, -146, 4, 118, '#fff'); R(c, 180, -146, 44, 74, GLASS, 10); R(c, 66, -170, 156, 20, INK, 4); label(c, 'NATBUS 2026', 144, -159, 17);
  R(c, 214, -54, 14, 16, '#fff', 4); for (const x of [-140, 122]) { O(c, x, -20, 32, 32, '#8a5a00'); O(c, x, -16, 27, 27, INK); O(c, x, -16, 12, 12, '#d9d9d9'); }
}, 5);
const face = () => cutout('bus-front', 250, 270, 125, 258, 3, c => {
  for (const s of [-1, 1]) { R(c, s * 78 - 18, -26, 36, 26, INK, 7); R(c, s * 112 - 8, -182, 16, 46, INK, 5); }
  R(c, -104, -248, 208, 232, YEL, 22); R(c, -84, -240, 168, 32, INK, 5); label(c, 'NATBUS 2026', 0, -223, 22); R(c, -90, -200, 180, 104, GLASS, 12);
  R(c, -104, -84, 208, 8, '#fff'); R(c, -48, -66, 96, 24, INK, 5); for (let i = 0; i < 5; i++) R(c, -44, -63 + i * 4, 88, 1.6, '#777'); for (const s of [-1, 1]) { O(c, s * 76, -54, 19, 19, '#fff'); O(c, s * 76, -54, 13, 13, '#fff3a0'); }
  R(c, -110, -34, 220, 15, '#444', 6); R(c, -34, -33, 68, 13, '#fff', 2); label(c, 'UPS 26', 0, -26, 11, INK);
}, 5);
const DRIVER = { char: 3, seed: 2 };
function front(c, t, s) { c.save(); c.scale(s, s); put(c, face(), 6); c.save(); c.beginPath(); c.roundRect(-90, -200, 180, 104, 12); c.clip(); doll(c, t, DRIVER, 34, -66, 'near', { eyes: [Math.sin(t * 9), -0.6] }); c.restore(); c.restore(); }
function sideBus(c, t, x, y, bump = 0) {
  c.save(); c.translate(x, y - bump + (tick(t, 12) % 2) * 1.5); c.rotate(bump * 0.004); put(c, side(), 8);
  for (const w of [-140, 122]) { c.save(); c.translate(w, -16); c.rotate(x / 27); c.strokeStyle = '#d9d9d9'; c.lineWidth = 4; c.beginPath(); c.moveTo(-22, 0); c.lineTo(22, 0); c.moveTo(0, -22); c.lineTo(0, 22); c.stroke(); c.restore(); } c.restore();
}

// ---------- gaden ----------
const ROAD = 84;
function street(c, x0) { // huse og fortov omkring x0
  for (let i = Math.floor(x0 / 170) - 5; i < x0 / 170 + 6; i++) { const h = 190 + 130 * hash(i * 3), x = i * 170; R(c, x, -h, 166, h, '#fff'); R(c, x + 4, -h + 4, 158, h, ['#c4553f', '#5b6fa8', '#d98a3c', '#3f7f6b', '#8a5aa0'][((i % 5) + 5) % 5]); for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) if (-h + 24 + r * 62 < -50) R(c, x + 20 + q * 46, -h + 24 + r * 62, 28, 36, hash(i * 9 + r * 4 + q) > 0.45 ? '#ffd21f' : '#22233f', 2); }
  R(c, x0 - 3000, -14, 6000, 44, '#c9c6bd'); R(c, x0 - 3000, -16, 6000, 4, '#fff'); R(c, x0 - 3000, 28, 6000, 8, '#fff'); R(c, x0 - 3000, 36, 6000, 3000, '#3b3b49');
  for (let i = Math.floor(x0 / 110) - 9; i < x0 / 110 + 10; i++) R(c, i * 110, 124, 62, 8, '#fff');
}
const stop = (c, x) => { R(c, x - 3, -150, 7, 150, '#fff'); R(c, x - 1, -150, 3, 150, INK); R(c, x - 27, -178, 54, 40, '#fff', 5); R(c, x - 23, -174, 46, 32, RED, 4); label(c, 'BUS', x, -157, 17, '#fff'); };
function flat(c, o, x, y) { // kørt helt flad, med dækspor
  c.save(); c.globalCompositeOperation = 'multiply'; c.translate(x, y); c.scale(1, 0.26); splash(c, 0, 0, 66, o.seed); c.restore();
  c.save(); c.translate(x - 84, y + 6); c.scale(1.22, 0.42); c.rotate(1.52); doll(c, 0, o, 0, 0, 'dead'); c.restore();
  c.fillStyle = 'rgba(19,19,19,.72)'; for (let i = 0; i < 14; i++) for (const q of [-17, 5]) P(c, [x - 78 + i * 12, y + q, x - 72 + i * 12, y + q, x - 75 + i * 12, y + q + 9, x - 81 + i * 12, y + q + 9], 'rgba(19,19,19,.72)');
}

export function bus(canvas, f, now, onEnd) { // f: {at, both, spared, by: [hold], outs: [hold], win: [hold]}, hold = {name, members: [{char}]}
  const a = cast(f.by, 1), b = cast(f.outs, 30), w = cast(f.win ?? [], 60), T = times(f); let ended = false, hit = false;
  return stage(canvas, (c, W, H) => {
    const t = (now() - f.at) / 1000; if (t >= T.END && !ended) { ended = true; onEnd?.(); }
    if (t > T.HIT + 0.28 && !hit) { hit = true; if (t < T.HIT + 0.8) try { navigator.vibrate?.([300, 80, 300]); } catch {} }
    draw(c, W, H, t, f, a, b, w, T);
  });
}

function draw(c, W, H, t, f, a, b, w, { PUSH, AIR, HIT, AFTER, THIRD, LAND, ROCKET, PAGE }) {
  const big = Math.min(W * 0.13, H * 0.1), mid = W / 2, max = W * 0.94, pop = x => { const q = prog(t, x, x + 0.25); return q <= 0 ? 0 : lerp(1.8, 1, outBack(q)); }, A = names(f.by), B = names(f.outs), C = names(f.win ?? []), bob = -5 * (tick(t, 6) % 2);
  const most = Math.max(a.length, b.length), step = Math.min(38, 130 / Math.max(1, most - 1)), X = (s, i) => s * (62 + i * step), dead = f.both ? [...a, ...b] : b, laneX = i => (i - (dead.length - 1) / 2) * Math.min(64, 330 / dead.length) + (f.both ? 0 : 50), wide = Math.max(330, 2 * X(1, most - 1) + 130);
  let z = 1, cx = 0, cy = 0;
  const cam = (x, y, w, fn) => { if (H > W) w *= 0.9; z = Math.min(W / w, H / (w * 0.6)); cx = x; cy = y; let sh = 0; for (const q of [HIT + 0.28, HIT + 0.9, LAND]) if (t > q && !calm) sh += 20 * Math.exp(-(t - q) * 5); c.save(); c.translate(mid + Math.sin(t * 91) * sh, H * 0.58 + Math.cos(t * 77) * sh); c.scale(z, z); c.translate(-x, -y); fn(); c.restore(); };
  const top = (s, at, o = {}) => headline(c, s, mid, H * 0.1, big * 0.85, { max, lines: 2, rot: -0.02, bg: INK, fg: PAPER, scale: pop(at), ...o });
  const say = (str, wx, wy, at) => { const s = pop(at); if (!s) return; const size = Math.min(big * 0.6, W * 0.06), px = mid + (wx - cx) * z, py = H * 0.58 + (wy - cy) * z, y = Math.min(py - size * 2.6, Math.max(H * 0.2, py - size * 3.6)), x = clamp(px, W * 0.36, W * 0.64); P(c, [x - size * 0.6, y, x + size * 0.6, y, px, py - 6], '#fff'); headline(c, str, x, y, size, { max: Math.min(max, size * 16), lines: 3, font: SANS, weight: 800, bg: '#fff', scale: s }); };
  const night = () => { sheet(c, W, H, INK, t, 1); const n = Math.floor(t / 0.8); for (let i = n - 2; i <= n; i++) burst(c, t, i * 0.8, W * (0.1 + 0.8 * hash(i * 3)), H * (0.08 + 0.2 * hash(i)), { n: 34, seed: i, speed: H * 0.3, g: 90, life: 1.5, size: 6, colors: [FIELDS[((i % 6) + 6) % 6], '#fff'] }); };
  const row = (list, s, state, o = {}) => { for (let i = list.length - 1; i >= 0; i--) doll(c, t, list[i], X(s, i) + (o.dx ?? 0), 6 + (i % 2 ? bob : -5 - bob), state, { eyes: o.eyes ?? [-s, 0] }); };

  if (t < BUS) { // begge hold fejrer det ved stoppestedet
    night(); cam(0, -84, lerp(wide * 1.5, wide * 1.3, inOut(prog(t, 0, TALK))), () => { street(c, 0); stop(c, X(1, most - 1) + 60); row(a, -1, t < TALK ? 'cheer' : 'idle'); row(b, 1, t < TALK ? 'idle' : 'cheer'); item(c, cup(), 0, 8, 0.8, 0.04 * Math.sin(t * 6)); });
    if (t < TALK) top(`${A} og ${B} deler førstepladsen`, 0.3); else say('Vi deler bare præmien, ikke?', X(1, 0), -126, TALK + 0.2);
  } else if (t < EYES) { // bussen
    night(); const x = lerp(-900, 1900, prog(t, BUS, EYES)); cam(x + 30, -20, 580, () => { street(c, x); sideBus(c, t, x, ROAD + 12, 5 * Math.abs(Math.sin(t * 8))); c.fillStyle = 'rgba(255,255,255,.65)'; for (let i = 0; i < 7; i++) c.fillRect(x - 330 - 90 * hash(i + tick(t, 10)), -130 + i * 30, 90, 3); });
    top('Imens kommer natbussen', BUS + 0.2);
  } else if (t < PUSH) { // den onde tanke
    const second = f.both && t >= 10.6, from = second ? 10.6 : EYES, d = t - from, o = second ? b[0] : a[0], sure = d > (f.both ? 0.8 : 1.2), k = second ? -1 : 1; sheet(c, W, H, sure ? RED : second ? FIELDS[1] : FIELDS[4], t, second ? 3 : 2);
    const s = Math.min(W, H) / 94 * lerp(1, 1.12, prog(d, 0, 2)); c.save(); c.translate(mid, H * 0.56); c.scale(s, s); c.translate(0, 88); doll(c, t, o, 0, 0, 'idle', { eyes: sure ? [k, 0, 1.2] : d < 0.5 ? [k, 0] : [-k, 0.3] }); c.restore();
    headline(c, second ? (sure ? 'Præcis samme idé' : `${B} tænker også`) : sure ? 'Eller også gør vi ikke' : `${A} tænker sig om`, mid, H * 0.11, big * 0.9, { max, lines: 2, bg: sure ? INK : '#fff', fg: sure ? PAPER : INK, scale: pop(sure ? from + (f.both ? 0.8 : 1.2) : from), rot: second ? 0.03 : -0.03 });
  } else if (t < AIR) { // skubbet
    night(); const k = inCubic(prog(t, PUSH, PUSH + 0.4)), fly = prog(t, PUSH + 0.38, AIR - 0.1), e = outCubic(fly);
    cam(lerp(0, 40, e), lerp(-84, -20, e), wide * 1.3, () => {
      street(c, 0); stop(c, X(1, most - 1) + 60); item(c, cup(), 0, 8, 0.8);
      if (!f.both) { for (let i = a.length - 1; i >= 0; i--) doll(c, t, a[i], X(-1, i) + 74 * k * (1 - 0.4 * e), 6, k > 0 ? 'hold' : 'idle', { eyes: [1, 0.2, 1], rot: 0.22 * k * (1 - e) }); b.forEach((o, i) => doll(c, t, o, lerp(X(1, i), laneX(i) + 20, e), lerp(6, ROAD + 6, e) - 90 * Math.sin(Math.PI * fly), fly > 0 ? 'fear' : 'cheer', { eyes: fly > 0 ? [-0.4, -1] : [0.8, -0.8], rot: TAU * e })); }
      else if (k < 1) { a.forEach((o, i) => doll(c, t, o, lerp(X(-1, i), -16 - i * 8, k), 6, 'hold', { eyes: [1, 0, 1.1], rot: 0.2 * k })); b.forEach((o, i) => doll(c, t, o, lerp(X(1, i), 16 + i * 8, k), 6, 'near', { eyes: [-1, 0, 1.1], rot: -0.2 * k })); }
      else { // slagsmål i en støvsky, der ruller ud på vejen
        const y = lerp(-50, 26, inOut(prog(t, PUSH + 1.2, AIR))), g = tick(t, 9), puff = (seed, r0, col) => { for (let i = 0; i < 13; i++) { const q = i / 13 * TAU + hash(seed + g) * 0.6, r = r0 * (0.75 + 0.35 * hash(i * 3 + g)); O(c, Math.cos(q) * r, y + Math.sin(q) * r * 0.72, 27, 25, col); } };
        c.save(); puff(1, 66, INK); puff(1, 63, '#fff'); O(c, 0, y, 66, 50, '#fff'); [...a, ...b].slice(0, 6).forEach((o, i, l) => { const q = i / l.length * TAU + t * 6; doll(c, t, o, Math.cos(q) * 34, y + 40 + Math.sin(q) * 26, 'fear', { eyes: [Math.cos(q), Math.sin(q), 1], rot: Math.sin(t * 13 + i * 2) * 0.9, s: 0.62 }); }); for (let i = 0; i < 6; i++) { const q = hash(i + g) * TAU, r = 50 + 34 * hash(i * 5 + g); O(c, Math.cos(q) * r, y + Math.sin(q) * r * 0.7, 17, 15, i % 2 ? '#fff' : '#d8d4c8'); c.font = `900 26px ${SANS}`; c.fillStyle = RED; c.fillText('*!#?'[i % 4], Math.cos(q + 2) * 88, y + Math.sin(q + 2) * 62); } c.restore();
      }
    });
    if (!f.both) say('Ups!', X(-1, 0) + 50, -126, PUSH + 0.5); else if (t > PUSH + 0.4) ransom(c, t < PUSH + 1.5 ? 'DU FØRST!' : 'NEJ, DIG!', mid, H * 0.12, big * 1.3, t - (t < PUSH + 1.5 ? PUSH + 0.4 : PUSH + 1.5), { max, rot: t < PUSH + 1.5 ? -0.04 : 0.04, gap: 0.02 });
  } else if (t < HIT) { // forfra: den kommer lige imod
    const k = prog(t, AIR, HIT), s = Math.min(W, H) / 270 * lerp(0.55, 3.4, inCubic(k)), u = Math.min(W / Math.max(200, dead.length * 62 + 60), H / 260); sheet(c, W, H, INK, t, 2);
    P(c, [mid - W * 0.12, H * 0.42, mid + W * 0.12, H * 0.42, W * 1.3, H * 1.1, -W * 0.3, H * 1.1], '#3b3b49'); for (let i = 0; i < 6; i++) { const q = ((i / 6 + t * 1.6) % 1) ** 2; R(c, mid - 3 - 12 * q, lerp(H * 0.42, H * 1.1, q), 6 + 24 * q, 8 + 60 * q, '#fff'); }
    c.save(); c.globalAlpha = 0.25; for (const q of [-1, 1]) P(c, [mid + q * 76 * s, H * 0.62, mid + q * 76 * s - W * 0.5, H * 1.2, mid + q * 76 * s + W * 0.5, H * 1.2], '#fff3a0'); c.restore();
    c.save(); c.translate(mid + Math.sin(t * 60) * 5 * k, H * lerp(0.6, 1.02, k) + 54 * s * 0.4 * k); front(c, t, s); c.restore();
    c.save(); c.translate(mid, H * 0.97); c.scale(u, u); dead.forEach((o, i) => doll(c, t, o, (i - (dead.length - 1) / 2) * 58, 0, 'fear', { eyes: [Math.sin(t * 20 + i), -0.8], rot: 0.08 * Math.sin(t * 30 + i) })); c.restore();
    ransom(c, 'NEJ NEJ NEJ!', mid, H * 0.1, big * 1.25, t - AIR, { max, rot: 0.03 * Math.sin(t * 25) });
  } else if (t < AFTER) { // smæk
    night(); const x = lerp(-560, 1150, prog(t, HIT, HIT + 2)), done = dead.map((_, i) => t - (HIT + 0.28 + (laneX(i) - laneX(0)) / 855)), bump = done.reduce((s, d) => s + (d > 0 ? 24 * Math.exp(-d * 4) * Math.abs(Math.sin(d * 9)) : 0), 0) / Math.sqrt(dead.length);
    cam(20, -8, Math.max(wide * 1.3, 540), () => {
      street(c, 0); stop(c, X(1, most - 1) + 60); if (!f.both) { row(a, -1, t < HIT + 1.5 ? 'near' : 'cheer', { eyes: [1, t < HIT + 1.5 ? 0.9 : 0] }); }
      if (!f.both || t < HIT + 0.5) item(c, cup(), 0, 8, 0.8); else item(c, cup(), 0, 8 - 620 * prog(t, HIT + 0.5, HIT + 1.9), 0.8, (t - HIT) * 9);
      dead.forEach((o, i) => { const q = done[i]; if (q < 0) doll(c, t, o, laneX(i), ROAD + 6, 'fear', { eyes: [-1, 0] }); else { flat(c, o, laneX(i), ROAD + (i % 2) * 14); if (q > 0.3) { c.fillStyle = 'rgba(150,0,18,.55)'; for (const y of [-6, 15]) c.fillRect(laneX(i) + 40, ROAD + y, Math.min(700, 700 * q), 5); } } });
      if (x < 1100) sideBus(c, t, x, ROAD + 30, bump);
      dead.forEach((_, i) => burst(c, t, t - done[i], laneX(i), ROAD - 20, { n: 60, seed: 5 + i, speed: 420, g: 760, colors: [RED, RED, '#b8001a'], size: 6, life: 1.5 }));
    });
    dead.slice(0, 4).forEach((_, i) => lensBlood(c, W, H, done[i], 5 + i * 9, 6)); if (t > HIT + 0.3) ransom(c, f.both ? 'BEGGE UNDER BUSSEN' : 'UNDER BUSSEN', mid, H * 0.12, big * 1.35, t - HIT - 0.3, { max, rot: -0.04, gap: 0.02 });
  } else if (!f.both && t < ROCKET) { // vinderne danser videre
    night(); cam(-10, -24, Math.max(wide * 1.3, 560), () => { street(c, 0); stop(c, X(1, most - 1) + 60); for (let i = a.length - 1; i >= 0; i--) doll(c, t, a[i], X(-1, i) + 40, 6 - 22 * Math.abs(Math.sin(t * 6 + i)), 'cheer', { eyes: i ? [0.5, -0.4] : [0, -1], front: () => !i && item(c, cup(), 0, -124, 0.72, 0.06 * Math.sin(t * 9)) }); dead.forEach((o, i) => flat(c, o, laneX(i), ROAD + (i % 2) * 14)); });
    ransom(c, 'KUN VORES!', mid, H * 0.1, big * 1.3, t - AFTER, { max, rot: -0.03 }); if (t > AFTER + 1.4) headline(c, `Tak for i aften, ${B}`, mid, H * 0.21, big * 0.6, { max, lines: 2, bg: '#fff', scale: pop(AFTER + 1.4), rot: 0.02 });
  } else if (f.both && t < THIRD) { // pokalen på flugt
    night(); const s = Math.min(W, H) / 210; c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 12; i++) { const q = (hash(i) + t * 1.7) % 1; c.fillRect(W * hash(i * 3), H * q, 4, H * 0.12); }
    c.save(); c.translate(mid + Math.sin(t * 3) * W * 0.08, H * 0.58); c.rotate(t * 5); c.scale(s, s); c.translate(0, 56); put(c, cup(), 5); c.restore(); top('Hvem får så præmien?', AFTER + 0.2);
  } else if (f.both && t < ROCKET) third();
  else if (t < PAGE) { // Vinderholdet flyver væk på Krudtminister Fredes kæmperaket forbi sommerhuset!
    night();
    const hero = f.both ? (w.length ? w : [DRIVER]) : a;
    const q = prog(t, ROCKET, PAGE);
    const rx = lerp(60, 740, q ** 1.08), ry = lerp(-985, -1045, q) - 85 * Math.sin(q * Math.PI);
    const nb = Math.floor(t / 0.45);
    for (let i = nb - 4; i <= nb; i++) {
      burst(c, t, i * 0.45, W * (0.1 + 0.8 * hash(i * 3)), H * (0.08 + 0.42 * hash(i * 7)), { n: 44, seed: i, speed: H * 0.42, g: 110, life: 1.6, size: 6, colors: [FIELDS[((i % 6) + 6) % 6], '#ffd21f', '#fff'] });
    }
    cam(lerp(40, Math.min(500, rx - 50), q), lerp(-960, -985, q), lerp(520, 640, q), () => {
      facade(c, t, hero[0].char);
      // Gnistspor bag raketten
      for (let i = 1; i <= 18; i++) {
        const qp = clamp(q - i * 0.015);
        const tx = lerp(60, 740, qp ** 1.08), ty = lerp(-985, -1045, qp) - 85 * Math.sin(qp * Math.PI);
        O(c, tx - 90 + (hash(i * 5 + tick(t, 12)) - 0.5) * 24, ty + 16 + (hash(i * 9 + tick(t, 12)) - 0.5) * 24, Math.max(2, 13 - i * 0.6), Math.max(2, 13 - i * 0.6), i % 2 ? '#ffd21f' : '#ff6a00');
      }
      c.save(); c.translate(rx, ry); c.rotate(-0.18 + 0.1 * Math.sin(q * Math.PI)); c.scale(0.94, 0.94);
      c.save(); c.translate(-88, 0); c.rotate(Math.PI / 2); jetFlames(c, t, 0, 0, 1.15); c.restore();
      item(c, giantRocket(), 0, 0, 1.08);
      drawFrede(c, t, 46, -16, 'cheer', 0.84);
      const hn = hero.length;
      hero.forEach((m, i) => doll(c, t, m, lerp(4, -58, hn > 1 ? i / (hn - 1) : 0.4), -18, 'cheer', { s: 0.78, eyes: [1, -0.3], front: () => i === 0 && item(c, cup(), 4, -108, 0.56, 0.08 * Math.sin(t * 9)) }));
      c.restore();
    });
    if (t < ROCKET + 2.8) top('Jeg er Krudtminister! Afsted på raketten!', ROCKET + 0.15);
    else ransom(c, 'FULD KRUDT!', mid, H * 0.11, big * 1.3, t - (ROCKET + 2.8), { max, rot: -0.025, gap: 0.02 });
  }
  else { sheet(c, W, H, FIELDS[f.both ? 3 : 0], t, 4); bits(c, t, W, H, 60); }
  if (t >= PAGE) { const w1 = f.both ? (C || 'Buschaufføren') : A, hero = f.both ? (w.length ? w : [DRIVER]) : a;
    spinPage(c, frontPage('bus-raket' + f.at + !!f.both + A + B + C, { kicker: '1. januar 2027 · KRUDTMINISTERIET', head: f.both ? `${w1} vinder det hele` : `${A} kastede ${B} under bussen`, sub: f.both ? `${A} og ${B} røg under bussen — vinderne fløj væk på Fredes kæmperaket` : 'Vinderne fløj væk på Krudtminister Fredes kæmperaket', field: FIELDS[f.both ? 0 : 1], photo: (c, ph) => { const s = Math.min(ph / 185, 580 / 340); c.scale(s, s); c.save(); c.translate(10, -28); c.rotate(-0.14); c.scale(0.92, 0.92); item(c, giantRocket(), 0, 0, 1.08); drawFrede(c, 0, 46, -16, 'cheer', 0.84); const hn = hero.length; hero.forEach((o, i) => doll(c, 0, o, lerp(4, -58, hn > 1 ? i / (hn - 1) : 0.4), -18, 'cheer', { s: 0.78, eyes: [1, -0.3], front: () => i === 0 && item(c, cup(), 4, -108, 0.56) })); c.restore(); } }), W, H, prog(t, PAGE, PAGE + 0.9), t); }
  for (const q of [EYES, HIT + 0.28, LAND, ROCKET, PAGE + 0.85]) misprint(c, W, H, t - q, q === HIT + 0.28 ? 1.6 : 0.9);
  grain(c, W, H, t);

  function third() { // pokalen lander hos nummer tre, eller på bussens tag
    night(); const d = t - LAND, n = w.length, gap = Math.min(50, 260 / Math.max(1, n)), px = i => (i - (n - 1) / 2) * gap, lead = Math.floor((n - 1) / 2), go = inOut(prog(t, THIRD, LAND - 0.4)), drop = inCubic(prog(t, LAND - 0.9, LAND)), won = d > 1.4;
    if (n) {
      cam(0, -104, Math.max(430, n * gap + 260), () => { street(c, 0);
        w.forEach((o, i) => doll(c, t, o, px(i) - 230 * (1 - go), 6 + (go < 1 ? bob : won ? -24 * Math.abs(Math.sin(t * 6 + i)) : 0), won ? 'cheer' : go < 1 ? 'walk' : 'idle', { eyes: won ? [0, -0.8] : d > 0 ? [Math.sign(lead - i), -1] : [0.3, 1, -0.9], front: () => d > 0 && i === lead && item(c, cup(), won ? 0 : 6, won ? -124 : -116 - 20 * Math.abs(Math.sin(d * 7)) * Math.exp(-d * 3), 0.72, won ? 0.06 * Math.sin(t * 9) : 0.12) }));
        if (d < 0) item(c, cup(), px(lead) + 6, lerp(-460, -116, drop), 0.72, t * 9); });
      if (d < 0) top(f.spared ? `${C} ville bare dele` : `Længere nede ad gaden: ${C}, nummer tre`, THIRD + 0.3); else if (!won) ransom(c, 'KLONK', mid, H * 0.12, big * 1.6, d, { max, rot: 0.06 }); else ransom(c, 'VI VANDT?!', mid, H * 0.11, big * 1.4, d - 1.4, { max, rot: -0.03 });
    } else {
      cam(0, -110, 640, () => { street(c, 0); if (d > 1) { const up = outBack(prog(d, 1, 1.5)); c.save(); c.beginPath(); c.rect(-300, -600, 600, 520); c.clip(); doll(c, t, DRIVER, -20, lerp(70, -52, up), 'cheer', { eyes: [0, -0.8], front: () => item(c, cup(), 0, -124, 0.72, 0.06 * Math.sin(t * 9)) }); c.restore(); } sideBus(c, d > 0 ? 0 : t, 0, ROAD + 12, 0); if (d < 1) item(c, cup(), -20, d < 0 ? lerp(-560, -80, drop) : -80 - 16 * Math.abs(Math.sin(d * 7)) * Math.exp(-d * 3), 0.72, d < 0 ? t * 9 : 0.1); });
      if (d < 0) top('Der er ikke flere hold tilbage', THIRD + 0.3); else if (!won) ransom(c, 'KLONK', mid, H * 0.12, big * 1.6, d, { max, rot: 0.06 }); else ransom(c, 'TAK FOR TUREN!', mid, H * 0.1, big * 1.3, d - 1.4, { max, rot: -0.03 });
    }
  }
}

// ---------- alle scener efter finalen har samme indgang ----------
const KINDS = { bus: [bus, f => times(f).END, busEvents], ild: [ild, () => ILD_END, ildEvents], stik: [stik, stikEnd, stikEvents] }, kind = f => KINDS[f.kind ?? 'stik'];
export const sceneRun = (c, f, now, end) => kind(f)[0](c, f, now, end);
export const sceneEnd = f => kind(f)[1](f);
export const sceneEvents = f => kind(f)[2](f);
