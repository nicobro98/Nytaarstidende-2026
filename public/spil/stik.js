// Rygstikket: vises, når nogen på vinderholdet snupper hele præmien. Lejlighed, tvivl, kniv, reb.
import { TAU, clamp, lerp, prog, outCubic, inCubic, inOut, outBack, hash, stage, burst, calm } from './fx.js';
import { INK, PAPER, RED, SERIF, SANS, FIELDS, tick, cutout, put, folk, headOf, sheet, splash, lensBlood, headline, ransom, grain, misprint, bits, amp, frontPage, spinPage } from './paper.js';

// Hurtige klip med tvivl: [sekunder, billede, tekst]. Aldrig under 0,35 s, så det ikke blinker for voldsomt.
const CUTS = [[1, 'kniv', 'Hvad nu hvis …'], [1, 'foto', 'Nej. Vi er jo venner'], [0.85, 'pokal', 'Men præmien …'], [0.85, 'sved', 'Nej, nej, nej'], [0.75, 'ven', 'Så sød og så dum'], [0.65, 'kniv', 'Den er lige der'], [0.6, 'foto', ''], [0.5, 'sved', ''], [0.45, 'pokal', ''], [0.4, 'kniv', ''], [0.35, 'ven', ''], [0.35, 'pokal', ''], [0.9, 'ond', 'OKAY SÅ']];
const TALK = 3, SEE = 6.4, KNIFE = 8.8, EYES = 10.8, MONT = 12.8, LOOK = MONT + CUTS.reduce((a, x) => a + x[0], 0), SNEAK = LOOK + 2.2, STAB = SNEAK + 2.8;
// Er der flere ofre, bliver de stukket på stribe, og resten af scenen rykker tilsvarende. STIK_MS i quiz/worker.js skal passe hertil.
const victims = f => f.outs ?? [f.out];
const times = f => { const n = victims(f).length, more = Math.min(5, n - 1), gap = n > 1 ? more / (n - 1) : 0, hits = Array.from({ length: n }, (_, i) => STAB + i * gap), DOWN = hits.at(-1), TAKE = DOWN + 4, BAG = TAKE + 3.4, SAY = BAG + 3.2, THROW = SAY + 3.6, JUMP = THROW + 1.4, SLIDE = JUMP + 1.2, LAND = SLIDE + 4.6, PAGE = LAND + 1.6; return { hits, DOWN, TAKE, BAG, SAY, THROW, JUMP, SLIDE, LAND, PAGE, END: Math.ceil(STAB + 4 + 3.4 + 3.2 + 3.6 + 1.4 + 1.2 + 4.6 + 1.6 + 5) + more }; };
export const stikEnd = f => times(f).END;
const list = a => a.length > 3 ? 'hele holdet' : a.length > 1 ? a.slice(0, -1).join(', ') + ' og ' + a.at(-1) : a[0];
export const WX = 330;
const KX = -95, VX = 85, HIT = 225; // stikkerens plads, offerets plads, vinduet, og hvor offeret står ved vinduet

export function stikEvents(f) {
  const { hits, TAKE, BAG, SAY, THROW, JUMP, SLIDE, LAND, PAGE } = times(f);
  const ev = [[0, 'whoosh', 0.6], [0.5, 'chord', 262, 1.6, 0.06], [1.6, 'chord', 349, 1.6, 0.06], [SEE, 'tone', 220, 2.2, 'sine', 0.25, 110], [KNIFE, 'tone', 2400, 1, 'triangle', 0.22, 2100], [KNIFE, 'boom'], [EYES, 'boom']], add = (...e) => ev.push(...e);
  for (let t = SEE, i = 0; t < STAB - 0.2; i++) { const gap = lerp(1, 0.42, prog(t, SEE, LOOK)); add([t, 'kick', 0.9], [t + gap * 0.3, 'kick', 0.5]); t += gap; } // hjertet
  let at = MONT; for (const [d, k] of CUTS) { add([at, 'tick', 0.7], [at, 'noise', 0.12, 2600, 0.35, 900]); if (k === 'kniv') add([at, 'tone', 2600, 0.35, 'triangle', 0.16, 2300]); if (k === 'pokal') add([at, 'coin']); at += d; }
  for (let t = MONT; t < LOOK; t += 0.5) add([t, 'tone', 311 + (t - MONT) * 28, 0.5, 'sawtooth', 0.06]);
  for (let t = LOOK + 0.2; t < STAB; t += 1.1) add([t, 'noise', 0.5, 1800, 0.18, 400]); // fyrværkeri udenfor
  for (let i = 0; i < 6; i++) add([SNEAK + 0.2 + i * 0.36, 'tone', i % 2 ? 98 : 92, 0.25, 'sawtooth', 0.2]);
  add([STAB - 0.9, 'riser', 0.85]); for (const STAB of hits) add([STAB, 'boom'], [STAB, 'scratch'], [STAB, 'noise', 0.35, 900, 1, 110], [STAB + 0.05, 'tone', 1250, 0.5, 'sawtooth', 0.2, 1180], [STAB + 0.45, 'tone', 1250, 0.5, 'sawtooth', 0.2, 1180], [STAB + 1.5, 'boom']);
  add([TAKE + 1.4, 'chord', 392, 1.4], ...[0, 1, 2, 3, 4].map(i => [TAKE + 1.4 + i * 0.15, 'coin']), [BAG, 'whoosh', 0.4], [BAG + 0.5, 'boom'], [BAG + 1.3, 'coin'], [SAY + 0.2, 'chord', 196, 2.6, 0.07]);
  add([THROW + 0.3, 'whoosh', 0.8], [JUMP, 'whoosh', 0.7], [SLIDE, 'tone', 1300, LAND - SLIDE, 'sine', 0.22, 180], [SLIDE, 'noise', LAND - SLIDE, 3200, 0.22, 900], [LAND, 'boom'], [PAGE, 'whoosh', 0.9], [PAGE + 0.9, 'boom']);
  for (let i = 0; i < 10; i++) add([LAND + 0.2 + i * 0.14, 'tick', 0.6]);
  return ev;
}

// ---------- ting ----------
export const P = (c, pts, col) => { c.beginPath(); for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); };
export const R = (c, x, y, w, h, col, r = 0) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); };
export const O = (c, x, y, rx, ry, col) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = col; c.fill(); };
const knife = () => cutout('stikkniv', 136, 40, 40, 20, 3, c => { R(c, -32, -7, 38, 14, '#7a2a1c', 5); for (const x of [-24, -12]) O(c, x, 0, 2.4, 2.4, '#fff'); R(c, 4, -10, 6, 20, '#8b8f98', 2); P(c, [10, -9, 66, -8, 88, 4, 70, 9, 10, 9], '#f1f4f8'); P(c, [10, 3, 82, 4, 70, 9, 10, 9], '#9aa3b0'); }, 3);
export const cup = () => cutout('stikpokal', 110, 120, 55, 112, 3, c => {
  c.lineWidth = 8; c.strokeStyle = '#e0a800'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 30, -76, 14, 17, 0, 0, TAU); c.stroke(); }
  P(c, [-31, -102, 31, -102, 24, -62, 8, -44, -8, -44, -24, -62], '#ffd21f'); R(c, -6, -46, 12, 24, '#e0a800'); R(c, -25, -24, 50, 22, INK, 3); O(c, 0, -78, 15, 15, '#fff');
  c.fillStyle = RED; c.font = `900 24px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1', 0, -77);
}, 4);
// Klatrereb: tyndt, rødt med små sorte streger
const rope = (c, w, trace) => { c.lineCap = c.lineJoin = 'round'; for (const [k, col, dash] of [[w + 3, '#fff'], [w, RED], [w, INK, [w * 0.6, w * 3.6]]]) { c.strokeStyle = col; c.lineWidth = k; if (dash) { c.setLineDash(dash); c.lineCap = 'butt'; } c.beginPath(); trace(); c.stroke(); } c.setLineDash([]); };
export const coil = (c, x, y, s) => { // lagt i lange bugter, bundet om foroven
  c.save(); c.translate(x, y); c.scale(s, s); rope(c, 2.6, () => { for (let i = 0; i < 3; i++) { const q = (i - 1) * 4.6; c.moveTo(q * 0.5, -46); c.bezierCurveTo(q - 7, -20, q - 6, 44 - i * 4, q, 45 - i * 4); c.bezierCurveTo(q + 6, 44 - i * 4, q + 7, -20, q * 0.5 + 1, -46); } });
  rope(c, 2.6, () => { for (let i = 0; i < 3; i++) { c.moveTo(-6.5, -30 + i * 3.4); c.lineTo(6.5, -31 + i * 3.4); } }); c.restore(); };
export const bag = () => cutout('stiktaske', 96, 136, 48, 128, 4, c => { // sort klatrerygsæk
  const line = (pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke(); };
  c.fillStyle = '#4a4a52'; c.beginPath(); c.moveTo(-20, -114); c.quadraticCurveTo(0, -122, 20, -114); c.quadraticCurveTo(36, -108, 35, -78); c.lineTo(37, -20); c.quadraticCurveTo(36, -3, 22, -2); c.lineTo(-22, -2); c.quadraticCurveTo(-36, -3, -37, -20); c.lineTo(-35, -78); c.quadraticCurveTo(-36, -108, -20, -114); c.fill();
  c.save(); c.clip(); R(c, -40, -56, 80, 46, '#101013'); for (let i = -20; i < 21; i++) { line([i * 5, -56, i * 5 + 28, -10], '#55555e', 0.9); line([i * 5, -56, i * 5 - 28, -10], '#55555e', 0.9); } R(c, -40, -11, 80, 12, '#34343a'); c.restore();
  P(c, [-25, -114, 0, -120, 25, -114, 9, -92, -9, -92], '#26262b'); line([-9, -92, 9, -92], '#8d8d96', 1); // rulletoppen
  for (const q of [-1, 1]) { line([q * 6, -88, q * 34, -80], '#9a4a45', 1.6); line([q * 34, -68, q * 7, -57], '#9a4a45', 1.6); line([q * 35, -36, q * 3, -14], '#9a4a45', 1.6); }
  R(c, -4, -92, 8, 82, '#77777f'); for (let i = 0; i < 9; i++) { line([-3, -72 + i * 7, -1.5, -69 + i * 7], RED, 1.2); line([1.5, -72 + i * 7, 3, -69 + i * 7], RED, 1.2); }
  c.strokeStyle = RED; c.lineWidth = 3; c.beginPath(); c.roundRect(-5.5, -82, 11, 11, 3); c.stroke(); c.beginPath(); c.arc(0, -85, 4, 2.6, 6); c.stroke(); // den røde krog
  P(c, [10, -76, 17, -80, 16, -71], '#fff'); c.fillStyle = '#fff'; c.font = `italic 700 6.5px ${SERIF}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Klättermusen', 6, -65, 29);
}, 4);
export const cord = (c, pts, w = 3.2) => rope(c, w, () => pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)));
export const item = (c, v, x, y, s = 1, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); put(c, v, 3); c.restore(); };

// Store øjne, der kan kigge. Alle figurer har øjnene samme sted.
function look(c, x, y, brow = 0) {
  for (const s of [-1, 1]) { O(c, s * 9, -92, 8.6, 9.4, INK); O(c, s * 9, -92, 7.2, 8, '#fff'); O(c, s * 9 + x * 3.6, -92 + y * 4.2, 3.4, 3.8, INK); }
  if (brow) { c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 2, -102 + brow * 4); c.lineTo(s * 18, -102 - brow * 4); c.stroke(); } }
}
export function doll(c, t, o, x, y, state, { eyes, rot = 0, s = 1, back, front } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); back?.(); put(c, folk(state === 'dead' ? 0 : t, o, state, 2, !!eyes)); if (eyes) { c.save(); headOf(c, t, o, state); c.translate(0, 88); look(c, ...eyes); c.restore(); } front?.(); c.restore();
}
const packed = (c, prize) => ({ back: () => { if (prize) item(c, cup(), -24, -52, 0.62, -0.25); item(c, bag(), -8, -16, 0.72, -0.06); }, front: () => { for (const [q, col] of [[7, '#fff'], [4.5, '#2b2b30']]) for (const s of [-1, 1]) { c.strokeStyle = col; c.lineWidth = q; c.beginPath(); c.moveTo(s * 11, -64); c.lineTo(s * 12, -40); c.stroke(); } } });

// ---------- stuen ----------
function pane(c, t) { // vinduet med årets sidste fyrværkeri
  c.save(); c.translate(WX, -118); R(c, -74, -80, 148, 160, '#fff'); c.beginPath(); c.rect(-64, -70, 128, 140); c.clip(); R(c, -64, -70, 128, 140, '#1c1d3a'); O(c, 34, -44, 11, 11, PAPER);
  const n = Math.floor(t / 0.9); for (let i = n - 2; i <= n; i++) burst(c, t, i * 0.9 + 0.2, -40 + 80 * hash(i + 2), -45 + 45 * hash(i * 3), { n: 26, seed: i, speed: 75, g: 40, life: 1.5, size: 3, colors: [FIELDS[i % 6 < 0 ? 0 : i % 6], '#fff'] });
  P(c, [-64, 70, -64, 34, -40, 34, -40, 20, -16, 20, -16, 44, 6, 44, 6, 28, 24, 14, 42, 28, 42, 48, 64, 48, 64, 70], INK); for (let i = 0; i < 7; i++) R(c, -58 + i * 17, 52 + (i % 3) * 5, 5, 6, '#ffd21f'); c.restore();
}
function photo(c, k, vs, x, y, s) { c.save(); c.translate(x, y); c.rotate(-0.04); c.scale(s, s); R(c, -80, -62, 160, 124, INK); R(c, -73, -55, 146, 110, FIELDS[5]); c.beginPath(); c.rect(-73, -55, 146, 110); c.clip(); [k, ...vs].forEach((o, i, a) => doll(c, 0, o, lerp(-30, 30, i / (a.length - 1)) * (a.length > 2 ? 1.7 : 1), a.length > 3 ? 56 : 86, 'cheer', { s: a.length > 3 ? 0.62 : 1 })); c.restore(); }
export function room(c, t, k, vs, { kDraw, vDraw, front, prize = true, blade = true, open = false }) {
  R(c, -3000, -14, 6000, 3000, '#8f5b3e'); R(c, -3000, -20, 6000, 7, '#fff'); for (let i = -9; i < 14; i++) { c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(i * 84, 8 + (i & 1) * 26, 60, 3); }
  photo(c, k, vs, -5, -205, 0.62); pane(c, t); if (!open) { R(c, WX - 3, -188, 6, 140, '#fff'); R(c, WX - 64, -121, 128, 6, '#fff'); }
  R(c, WX - 84, -40, 168, 9, '#fff', 2); for (let i = 0; i < 7; i++) R(c, WX - 62 + i * 18, -30, 13, 24, '#e6e1d5', 5); // radiator
  R(c, -172, -84, 344, 80, '#fff', 20); R(c, -167, -79, 334, 74, '#2f8f6b', 16); R(c, -2, -76, 3, 40, 'rgba(0,0,0,.25)');
  kDraw?.(false); vDraw?.(false);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-146, -2, 300, 14); for (const x of [-138, 122]) R(c, x, -44, 16, 52, '#5a3420'); R(c, -156, -52, 312, 18, '#fff', 5); R(c, -152, -49, 304, 12, '#c98d5a', 3);
  R(c, -146, -92, 13, 42, '#1f6b45', 4); R(c, -143, -106, 7, 16, '#ffd21f', 2); // flaske
  if (prize) item(c, cup(), -8, -46, 0.72); if (blade) item(c, knife(), -66, -55, 0.6, 0.06);
  kDraw?.(true); vDraw?.(true); front?.();
}

export function facade(c, t, char) { // huset udefra. Øverste vindue til højre er lejligheden
  R(c, -900, -1180, 1060, 1200, '#fff'); R(c, -900, -1172, 1052, 1192, '#c4553f'); c.fillStyle = 'rgba(0,0,0,.14)'; for (let j = 0; j < 60; j++) for (let i = 0; i < 12; i++) if (hash(i * 7 + j * 13) > 0.6) c.fillRect(-600 + i * 62 + (j % 2) * 30, -1160 + j * 20, 30, 8);
  for (let fl = 0; fl < 6; fl++) for (const wx of [-300, -130, 40]) { const wy = -1010 + fl * 175, home = fl === 0 && wx === 40, lit = home || hash(fl * 5 + wx) > 0.35; R(c, wx - 46, wy - 58, 92, 116, '#fff'); R(c, wx - 39, wy - 51, 78, 102, lit ? '#ffd21f' : '#2b2b45'); if (!home) { if (lit) { c.save(); c.beginPath(); c.rect(wx - 39, wy - 51, 78, 102); c.clip(); doll(c, t, { char: (char + 3 + fl * 3 + (wx + 300) / 170) % 20, seed: fl }, wx, wy + 78, wx === 40 ? 'near' : 'party', { s: 0.85 }); c.restore(); } R(c, wx - 2, wy - 51, 4, 102, '#fff'); } R(c, wx - 54, wy + 54, 108, 8, '#fff'); }
  R(c, -3000, 0, 6000, 2000, '#fff'); R(c, -3000, 5, 6000, 2000, '#dfe6ea');
}

export function stik(canvas, f, now, onEnd) { // f: {at, by: {name, char}, outs: [{name, char}, …]}
  const k = { char: f.by.char ?? 0, seed: 1 }, vs = victims(f).map((o, i) => ({ char: o.char ?? 1, seed: 4 + i * 3 })), end = stikEnd(f); let ended = false, hit = false;
  return stage(canvas, (c, W, H) => {
    const t = (now() - f.at) / 1000; if (t >= end && !ended) { ended = true; onEnd?.(); }
    if (t >= STAB && !hit) { hit = true; if (t < STAB + 0.5) try { navigator.vibrate?.([250, 60, 400]); } catch {} }
    draw(c, W, H, t, f, k, vs);
  });
}

function draw(c, W, H, t, f, k, vs) {
  const { hits, DOWN, TAKE, BAG, SAY, THROW, JUMP, SLIDE, LAND, PAGE } = times(f), n = vs.length, wide = n > 1 ? Math.min(130, (n - 1) * 46) : 0;
  const seat = i => n > 1 ? lerp(48, 136, i / (n - 1)) : VX, post = i => HIT + (n > 1 ? wide * i / (n - 1) : 0), last = n - 1;
  const big = Math.min(W * 0.13, H * 0.1), mid = W / 2, max = W * 0.94, pop = a => { const q = prog(t, a, a + 0.25); return q <= 0 ? 0 : lerp(1.8, 1, outBack(q)); };
  let z = 1, cx = 0, cy = 0;
  const cam = (x, y, w, fn) => { if (H > W) w *= 0.8; z = Math.min(W / w, H / (w * 0.66)); cx = x; cy = y; let sh = 0; for (const a of [KNIFE, ...hits, DOWN + 1.5, LAND]) if (t > a && !calm) sh += 16 * Math.exp(-(t - a) * 6); c.save(); c.translate(mid + Math.sin(t * 91) * sh, H * 0.56 + Math.cos(t * 77) * sh); c.scale(z, z); c.translate(-x, -y); fn(); c.restore(); };
  const say = (str, wx, wy, a) => { // taleboble med snip ned til den, der taler
    const s = pop(a); if (!s) return; const size = Math.min(big * 0.62, W * 0.062), px = mid + (wx - cx) * z, py = H * 0.56 + (wy - cy) * z, y = Math.min(py - size * 2.9, Math.max(H * 0.19, py - size * 3.8)), x = clamp(px, W * 0.36, W * 0.64);
    P(c, [x - size * 0.6, y, x + size * 0.6, y, px, py - 6], '#fff'); headline(c, str, x, y, size, { max: Math.min(max, size * 17), lines: 3, font: SANS, weight: 800, bg: '#fff', scale: s });
  };
  const wall = (col, i = 1) => sheet(c, W, H, col, t, i), top = (str, a, o = {}) => headline(c, str, mid, H * 0.1, big * 0.9, { max, lines: 2, rot: -0.02, bg: INK, fg: PAPER, scale: pop(a), ...o });
  const by = f.by.name, out = list(victims(f).map(x => x.name)), bob = -5 * (tick(t, 6) % 2);

  if (t < SEE) { // hygge
    wall(FIELDS[4]);
    cam(lerp(40, 0, inOut(prog(t, 0, SEE))), -88, lerp(640, 420, inOut(prog(t, 0, TALK + 0.6))), () => room(c, t, k, vs, { kDraw: f => f || doll(c, t, k, KX, 4 + bob, 'idle', { eyes: [t > TALK ? 1 : 0, 0] }), vDraw: f => f || vs.forEach((v, i) => doll(c, t, v, seat(i), i % 2 ? 4 + bob : -1 - bob, t > TALK ? 'cheer' : 'idle', { eyes: [-1, 0] })) }));
    if (t < TALK) top('Senere samme nat …', 0.3); else say(`Vi vandt, ${by}! Vi deler præmien!`, seat(last), -128, TALK + 0.2);
  } else if (t < KNIFE) { // blikket falder på kniven
    wall(FIELDS[4]); const e = inOut(prog(t, SEE + 0.5, SEE + 1));
    cam(lerp(0, KX + 20, inOut(prog(t, SEE, SEE + 1.4))), lerp(-88, -76, prog(t, SEE, KNIFE)), lerp(420, 190, inOut(prog(t, SEE, SEE + 1.8))), () => room(c, t, k, vs, { kDraw: f => f || doll(c, t, k, KX, 4, 'idle', { eyes: [lerp(1, 0.75, e), e] }), vDraw: f => f || vs.forEach((v, i) => doll(c, t, v, seat(i), 4 + bob, 'cheer', { eyes: [-0.4, -0.6] })) }));
    if (t > SEE + 1.4) top(`${by} får øje på noget`, SEE + 1.4);
  } else if (t < EYES) close('kniv', KNIFE, EYES, 'En kniv');
  else if (t < MONT) close('ser', EYES, MONT, '');
  else if (t < LOOK) { let a = MONT, i = 0; while (i < CUTS.length - 1 && t >= a + CUTS[i][0]) a += CUTS[i++][0]; close(CUTS[i][1], a, a + CUTS[i][0], n > 1 && CUTS[i][2] === 'Så sød og så dum' ? 'Så søde og så dumme' : CUTS[i][2], i); }
  else if (t < TAKE) { // den anden kigger ud ad vinduet, og så sker det
    const done = hits.filter(x => t >= x).length, d = t - DOWN, prev = hits[done - 1], next = hits[done], go = inOut(prog(t, LOOK + 0.5, LOOK + 1.9)), creep = prog(t, SNEAK, STAB - 0.45), lunge = done > last ? 1 : inCubic(prog(t, next - 0.2, next));
    wall(done && t < prev + 0.35 ? RED : done ? FIELDS[2] : FIELDS[4]);
    const from = !done ? lerp(KX, HIT - 100, inOut(creep)) : done > last ? 0 : lerp(post(done - 1) - 74, post(done) - 100, inOut(prog(t, prev + 0.15, next - 0.25))), kx = done > last ? post(last) - 74 - 34 * outCubic(prog(d, 0.7, 1.2)) : lerp(from, post(done) - 74, lunge);
    const armed = t > SNEAK - 0.6 && d < 0.7, moving = done ? done <= last : creep > 0 && creep < 1, step = moving ? -7 * Math.abs(Math.sin(t * 8)) : 0, raise = done ? lerp(0, -0.7, prog(t, prev + 0.15, prev + 0.35)) : creep < 1 ? -0.5 : -0.7;
    cam(lerp(0, HIT - 20 + wide * 0.5, inOut(prog(t, LOOK + 0.4, SNEAK + 0.4))), lerp(-84, -70, prog(t, DOWN + 0.8, DOWN + 1.5)), lerp(420, 330 + wide * 0.5, inOut(prog(t, LOOK, STAB))) - (n > 1 ? 20 : 50) * lunge * (1 - prog(d, 0.1, 0.8)), () => room(c, t, k, vs, {
      blade: t < SNEAK - 0.6,
      kDraw: fr => fr === kx > 118 && doll(c, t, k, kx, 4 + step, armed ? 'hold' : d > 0 ? 'near' : 'idle', { eyes: d > 0.9 ? [0.6, 0.9] : [1, t < SNEAK ? 0.7 * Math.sin(t * 3) : -0.1, t > SNEAK ? 0.9 : 0], rot: 0.12 * lunge * (1 - prog(d, 0.7, 1)), front: () => armed && d < 0 && item(c, knife(), 26, -53, 0.7, lerp(raise, 0, lunge)) }),
      vDraw: fr => { for (const pass of [0, 1]) vs.forEach((v, i) => { // de faldne ligger forrest
        const vx = lerp(seat(i), post(i), go), dd = t - hits[i], lie = dd > 0; if (fr !== vx > 118 || pass !== +lie) return; const fall = i === last ? inCubic(prog(dd, 1, 1.5)) : inCubic(prog(dd, 0.3, 0.75));
        if (lie) pool(i, fall, outCubic(prog(dd, 0.2, 2)));
        doll(c, t, v, vx, 4 + (14 + i * 3) * fall + (go > 0 && go < 1 ? bob : 0), lie ? 'dead' : go >= 1 ? 'cheer' : 'walk', { eyes: lie ? null : [1, -0.6], rot: lie ? (dd < 1 ? 0.1 * Math.sin(dd * 20) * (1 - dd) : 0) + 1.5 * fall : 0, back: () => lie && i === last && item(c, knife(), -54, -53, 0.7) }); }); },
      front: () => hits.forEach((a, i) => { const dd = t - a, x = post(i) - 14; if (dd > 0 && dd < 1.2) { c.save(); c.globalCompositeOperation = 'multiply'; splash(c, x, -58, 40 * outBack(prog(dd, 0, 0.14)) * (1 - prog(dd, 0.6, 1.2)), 21 + i, dd * 40); c.restore(); } burst(c, t, a, x, -58, { n: 70, seed: 5 + i, speed: 330, g: 620, colors: [RED, RED, '#b8001a'], size: 5, life: 1.5 }); }),
    }));
    hits.forEach((a, i) => lensBlood(c, W, H, t - a, 5 + i * 11, n > 1 ? 5 : 9));
    if (t < SNEAK) say('Nej, se! Fyrværkeri!', lerp(seat(last), post(last), go), -128, LOOK + 0.2); else if (t < STAB - 0.2) top(`${by} sniger sig ind på ${out}`, SNEAK + 0.2);
    else if (done) { if (d < 0) headline(c, `Farvel, ${victims(f)[done - 1].name}`, mid, H * 0.12, big * 0.95, { max, bg: '#fff', scale: pop(prev), rot: done % 2 ? 0.03 : -0.03 }); else { ransom(c, 'STUKKET I RYGGEN', mid, H * 0.12, big * 1.3, d, { max, rot: -0.04, gap: 0.02 }); if (d > 1.7) headline(c, `Farvel, ${n > 1 ? 'venner' : out}`, mid, H * 0.24, big * 0.7, { max, bg: '#fff', scale: pop(DOWN + 1.7), rot: 0.02 }); } }
  } else if (t < BAG) { // præmien
    wall(FIELDS[0], 2); const go = inOut(prog(t, TAKE, TAKE + 1.1)), up = t > TAKE + 1.3;
    cam(lerp(120, 10, go), -98, 380, () => room(c, t, k, vs, { blade: false, prize: !up, vDraw: body, kDraw: f => f || doll(c, t, k, lerp(118, -8, go), 4 + (go < 1 ? bob : -12 * Math.abs(Math.sin(t * 7))), up ? 'cheer' : 'walk', { eyes: up ? [0, -1] : [-0.8, 0.6], front: () => up && item(c, cup(), 0, -124, 0.72, 0.05 * Math.sin(t * 9)) }) }));
    if (up) ransom(c, 'KUN MIN!', mid, H * 0.1, big * 1.3, t - TAKE - 1.3, { max, rot: -0.03 });
  } else if (t < SAY) { // rygsækken med det lille røde reb i siden
    wall(FIELDS[1], 3); const s = Math.min(W / 210, H / 225), y = lerp(H * 1.5, H * 0.9, outBack(prog(t, BAG, BAG + 0.45))), sway = 0.04 * Math.sin(t * 5), hot = prog(t, BAG + 1.1, BAG + 1.5);
    c.save(); c.translate(mid, y); c.rotate(sway); c.scale(s, s); item(c, cup(), -14, -104, 0.55, -0.2); put(c, bag(), 4); coil(c, 42, -56, 1 + 0.04 * hot * Math.sin(t * 9));
    if (hot) { c.strokeStyle = RED; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 40 * hot; i++) { const a = -2 + i / 40 * TAU * 1.08; c.lineTo(42 + Math.cos(a) * (21 + i * 0.06), -56 + Math.sin(a) * (60 + i * 0.06)); } c.stroke(); } c.restore();
    top(hot ? 'I siden sidder et lille rødt reb' : `${by} tager sin rygsæk`, hot ? BAG + 1.1 : BAG + 0.2);
  } else if (t < SLIDE) { // replikken, rebet, springet
    wall(FIELDS[4]); const th = prog(t, THROW + 0.3, THROW + 0.9), j = prog(t, JUMP, JUMP + 1.1), kx = HIT + 8, thrown = th >= 1;
    const inWin = j > 0.5, px = lerp(kx, WX, clamp(j * 2)), py = 4 - 56 * outCubic(clamp(j * 2)) - 30 * Math.sin(Math.PI * clamp(j * 2)) + 190 * inCubic(clamp(j * 2 - 1)), pack = packed(c, true);
    cam(HIT + 45, -82, lerp(330, 290, prog(t, SAY, THROW)), () => room(c, t, k, vs, {
      blade: false, prize: false, open: true, vDraw: body,
      kDraw: f => { if (!f) return; c.save(); if (inWin) { c.beginPath(); c.rect(WX - 64, -400, 128, 352); c.clip(); }
        doll(c, t, k, px, py, j > 0 ? 'cheer' : 'hold', { eyes: t < THROW ? [0, 0] : [1, 0.2], rot: 0.25 * Math.sin(Math.PI * j), ...pack, front: () => { pack.front(); if (t < THROW + 0.3) coil(c, 31, -36, 0.62); } }); c.restore(); },
      front: () => { if (th > 0) { const tip = [lerp(kx + 30, WX, th), -52 - 70 * Math.sin(Math.PI * th) + 3 * th]; cord(c, [[WX - 58, -20], [lerp(kx + 30, WX - 20, th), lerp(-20, -48, th)], tip], 3); if (!thrown) coil(c, ...tip, 0.62); } },
    }));
    if (t < THROW) say('Man ved aldrig, hvornår man har brug for et reb', kx, -128, SAY + 0.2); else if (j > 0) ransom(c, 'HOP!', mid * 0.6, H * 0.12, big * 1.4, t - JUMP, { max: W * 0.5 });
  } else if (t < PAGE) outside();
  else { wall(FIELDS[0], 4); bits(c, t, W, H, 60); }
  if (t >= PAGE) spinPage(c, frontPage('stik' + f.at + by + out, { kicker: '1. januar 2027', head: `${by} stak af med præmien`, sub: `${out[0].toUpperCase() + out.slice(1)} blev stukket i ryggen af ${n > 1 && n < 4 ? 'deres' : 'sin'} egen holdkammerat`, field: FIELDS[1], photo: (c, ph) => { const s = ph / 190; c.scale(s, s); cord(c, [[24, -400], [26, 20]], 3); doll(c, 0, k, 0, 0, 'hold', { eyes: [0, 0], ...packed(c, true) }); } }), W, H, prog(t, PAGE, PAGE + 0.9), t);
  for (const a of [KNIFE, ...hits, LAND, PAGE + 0.85]) misprint(c, W, H, t - a, a === DOWN ? 1.5 : 0.8);
  grain(c, W, H, t);

  function pool(i, fall, k) { c.save(); c.globalCompositeOperation = 'multiply'; c.translate(post(i) + 40 * fall, 14 + i * 3); c.scale(1, 0.28); splash(c, 0, 0, 74 * k, 9 + i); c.restore(); }
  function body(front) { if (front) vs.forEach((v, i) => { pool(i, 1, 1); doll(c, 0, v, post(i), 18 + i * 3, 'dead', { rot: 1.5, back: () => i === last && item(c, knife(), -54, -53, 0.7) }); }); }

  function close(kind, a, b, text, i = 0) { // nærbilleder
    const s = Math.min(W, H) * lerp(1, 1.12, prog(t, a, b)), d = t - a; wall({ kniv: FIELDS[2], foto: FIELDS[5], pokal: FIELDS[1], ven: FIELDS[3], ond: RED }[kind] ?? FIELDS[4], i);
    c.save(); c.translate(mid, H * 0.56);
    if (kind === 'kniv') { c.scale(s / 150, s / 150); item(c, knife(), -24, 0, 1.15, -0.28 + 0.02 * Math.sin(t * 9)); const g = prog(d % 1.2, 0.2, 0.6); if (g > 0 && g < 1) { c.translate(lerp(0, 66, g), lerp(-6, -24, g)); c.fillStyle = '#fff'; c.beginPath(); for (let q = 0; q < 8; q++) { const r = (q % 2 ? 2.5 : 13) * Math.sin(Math.PI * g); c.lineTo(Math.cos(q * TAU / 8) * r, Math.sin(q * TAU / 8) * r); } c.fill(); } }
    else if (kind === 'pokal') item(c, cup(), 0, s * 0.36, s / 135, 0.05 * Math.sin(t * 8));
    else if (kind === 'foto') photo(c, k, vs, 0, 0, s / 190);
    else { // ansigter
      const y = s / 94, me = kind !== 'ven'; c.scale(y, y); c.translate(0, 88);
      doll(c, t, me ? k : vs[i % n], 0, 0, me ? 'idle' : 'cheer', { eyes: kind === 'ond' ? [1, 0, 1.2] : kind === 'ven' ? [0, -0.4] : kind === 'ser' ? [[0.7, 1], [1, 0], [0.7, 1]][Math.min(2, Math.floor(d / 0.7))] : [d % 0.5 < 0.25 ? -1 : 1, 0.2, -0.8] });
      if (me && kind !== 'ond') for (let q = 0; q < 4; q++) { const w = (d * 0.8 + q * 0.27) % 1, x = [-24, 21, -15, 27][q], yy = -112 + w * 46; O(c, x, yy, 3.4, 4.6, '#fff'); P(c, [x - 3, yy - 1, x, yy - 9, x + 3, yy - 1], '#fff'); O(c, x, yy, 2.4, 3.6, '#2f9bff'); }
    }
    c.restore(); if (text) headline(c, text, mid, H * 0.11, big, { max, lines: 2, bg: kind === 'ond' ? INK : '#fff', fg: kind === 'ond' ? PAPER : INK, rot: i % 2 ? 0.03 : -0.03 });
  }

  function outside() { // ned ad facaden
    const q = prog(t, SLIDE + 0.2, LAND), y = lerp(-900, 0, q ** 1.6), run = prog(t, LAND + 0.35, PAGE), x = -26 + 620 * inCubic(run), sway = q < 1 ? 0.1 * Math.sin(t * 5) : 0; wall(INK);
    const nb = Math.floor(t / 0.7); for (let i = nb - 2; i <= nb; i++) burst(c, t, i * 0.7, W * hash(i * 3), H * (0.15 + 0.4 * hash(i)), { n: 40, seed: i, speed: H * 0.4, g: 120, life: 1.6, size: 7, colors: [FIELDS[i % 6], '#fff'] });
    cam(lerp(30, 90, run), Math.min(-90, y - 62), 380, () => {
      facade(c, t, k.char);
      const pts = []; for (let i = 0; i <= 30; i++) { const yy = -960 + i * 31.4; pts.push([yy < y - 60 ? lerp(0, sway * 60, prog(yy, -960, y - 60)) : 5 * Math.sin(i * 0.9 + t * 7) * (1 - q), yy]); } cord(c, pts, 3.4);
      doll(c, t, k, x + sway * 60, y + 4 + (run > 0 ? bob : 0), run > 0 ? 'walk' : 'hold', { eyes: run > 0 ? [1, 0] : [0.4, 0.9], rot: sway, ...packed(c, true) });
    });
    if (t < LAND) top('Ned ad rebet', SLIDE + 0.2); else ransom(c, 'GODT NYTÅR!', mid, H * 0.12, big * 1.2, t - LAND, { max, rot: -0.03, gap: 0.02 });
  }
}
