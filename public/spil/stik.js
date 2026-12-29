// Rygstikket: vises, når nogen på vinderholdet snupper hele præmien. Lejlighed, tvivl, kniv, Krudtminister Fredes kæmperaket.
import { TAU, clamp, lerp, prog, outCubic, inCubic, inOut, outBack, hash, stage, burst, calm } from './fx.js';
import { INK, PAPER, RED, SERIF, SANS, FIELDS, tick, cutout, put, folk, headOf, sheet, splash, lensBlood, headline, ransom, grain, misprint, bits, amp, frontPage, spinPage } from './paper.js';
import { drawFrede, giantRocket, jetFlames } from './frede.js';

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
  add([THROW, 'tick', 0.8], [THROW + 0.25, 'noise', 1.1, 3000, 0.35, 900], [JUMP, 'boom'], [JUMP, 'whoosh', 0.9], [SLIDE, 'tone', 260, LAND - SLIDE, 'sawtooth', 0.18, 920], [SLIDE, 'noise', LAND - SLIDE, 2400, 0.32, 700]);
  for (let t = SLIDE + 0.4; t < PAGE; t += 0.65) add([t, 'boom'], [t + 0.05, 'noise', 0.2, 2600, 0.22, 800]);
  add([LAND, 'boom'], [LAND + 0.2, 'chord', 392, 1.4], [PAGE, 'whoosh', 0.9], [PAGE + 0.9, 'boom']);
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
const rideRocket = (c, t, o, x, y, rot = -0.18, s = 0.86, fire = true) => {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  if (fire) { c.save(); c.translate(-88, 0); c.rotate(Math.PI / 2); jetFlames(c, t, 0, 0, 1.1); c.restore(); }
  item(c, giantRocket(), 0, 0, 1.05);
  doll(c, t, o, 14, -18, 'cheer', { s: 0.82, eyes: [1, -0.3], front: () => item(c, cup(), 4, -108, 0.6, 0.08 * Math.sin(t * 9)) });
  c.restore();
};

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

export function facade(c, t, char) { // Lille rødt træsommerhus på grøn græsplæne, rullende bakker med sommerhuse, bugt og Aarhus i det fjerne
  // 1. Bugten i horisonten (Aarhus Bugt) + måne/fyrværkeri-spejling
  const waterY = -910;
  // Blødt byskær over Aarhus i det fjerne
  const glow = c.createRadialGradient(540, waterY - 12, 10, 540, waterY - 12, 260);
  glow.addColorStop(0, 'rgba(255,210,80,.28)'); glow.addColorStop(1, 'rgba(255,210,80,0)');
  c.fillStyle = glow; c.fillRect(180, waterY - 220, 740, 230);
  // Fyrværkeri langt ude over bugten og Aarhus by
  const nb = Math.floor(t / 0.85);
  for (let i = nb - 3; i <= nb; i++) {
    burst(c, t, i * 0.85, 220 + 620 * hash(i * 5 + 1), -1190 + 190 * hash(i * 7 + 2), { n: 28, seed: i + 30, speed: 95, g: 38, life: 1.5, size: 3.5, colors: [FIELDS[i % 6 < 0 ? 0 : i % 6], '#ffd21f', '#fff'] });
  }
  // Aarhus by i det fjerne (skyline på den anden side af bugten: Domkirken, Lighthouse, havn)
  c.fillStyle = '#181a2e';
  P(c, [
    160, waterY, 160, waterY - 16, 200, waterY - 16, 200, waterY - 26, 236, waterY - 26, 236, waterY - 18,
    275, waterY - 18, 275, waterY - 32, 310, waterY - 32, 310, waterY - 20, 355, waterY - 20,
    365, waterY - 62, 375, waterY - 20, // Aarhus Domkirkes spir
    415, waterY - 20, 415, waterY - 34, 465, waterY - 34, 465, waterY - 22,
    510, waterY - 22, 510, waterY - 46, 540, waterY - 46, 540, waterY - 26,
    575, waterY - 26, 582, waterY - 78, 602, waterY - 78, 608, waterY - 48, 622, waterY - 48, 622, waterY - 24, // Lighthouse på Aarhus Ø
    670, waterY - 24, 670, waterY - 38, 725, waterY - 38, 725, waterY - 20,
    785, waterY - 20, 785, waterY - 30, 860, waterY - 30, 860, waterY - 14, 980, waterY - 14, 980, waterY,
  ], '#191b32');
  // Små varme bylys i Aarhus
  for (let i = 0; i < 42; i++) {
    const lx = 185 + hash(i * 11) * 720, ly = waterY - 4 - hash(i * 17) * 24;
    R(c, lx, ly, 3.2, 2.4, i % 4 ? '#ffd21f' : '#ff9ec4');
  }
  for (let j = 0; j < 7; j++) R(c, 586 + (j % 2) * 8, waterY - 72 + j * 8, 3.5, 3, '#ffd21f'); // lys i Lighthouse
  // Vandet i bugten
  R(c, -600, waterY, 2200, 140, '#1c355e');
  R(c, -600, waterY, 2200, 3, 'rgba(255,255,255,.35)');
  for (let i = 0; i < 36; i++) {
    const rx = 140 + hash(i * 13) * 820, ry = waterY + 6 + hash(i * 19) * 58;
    const w = 14 + 26 * hash(i * 3) + 6 * Math.sin(t * 3 + i);
    R(c, rx, ry, w, 2.4, i % 3 ? 'rgba(255,210,80,.32)' : 'rgba(143,211,240,.35)', 1);
  }

  // 2. Rullende grønne bakker med små sommerhuse i mellemgrunden
  const hill = (pts, col, rim = '#fff') => {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 4) c.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]);
    c.lineTo(1600, 200); c.lineTo(-900, 200); c.closePath();
    c.fillStyle = col; c.fill();
    c.strokeStyle = rim; c.lineWidth = 4; c.stroke();
  };
  const miniHouse = (x, y, s, col) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    R(c, -28, -28, 56, 28, '#fff', 2); R(c, -25, -25, 50, 25, col, 1);
    P(c, [-34, -24, 0, -48, 34, -24], '#fff'); P(c, [-30, -24, 0, -44, 30, -24], '#2c3038');
    R(c, -16, -18, 10, 10, '#ffd21f', 1); R(c, 6, -18, 10, 10, '#ffd21f', 1);
    c.restore();
  };
  // Fjerneste grønne bakke
  hill([-900, -845, 80, -905, 420, -860, 720, -825, 1100, -885, 1380, -865, 1600, -850], '#276b3d', 'rgba(255,255,255,.65)');
  miniHouse(310, -870, 0.62, '#c73a32');
  miniHouse(520, -848, 0.54, '#d9a441');
  miniHouse(760, -858, 0.58, '#3d4f63');
  miniHouse(940, -872, 0.52, '#c73a32');

  // Mellemste grønne bakke
  hill([-900, -820, 140, -860, 480, -815, 760, -785, 1080, -840, 1350, -810, 1600, -800], '#34894d', 'rgba(255,255,255,.8)');
  miniHouse(255, -834, 0.78, '#b82924');
  miniHouse(615, -808, 0.72, '#3a4a3f');
  miniHouse(860, -820, 0.68, '#d45c3c');

  // 3. Forgrunds-bakke: grøn græsplæne som det røde sommerhus står på toppen af!
  hill([-900, -900, -280, -942, 160, -918, 390, -892, 620, -770, 1100, -740, 1600, -760], '#47a855', '#fff');
  // Græsstrå & tekstur på plænen
  c.strokeStyle = 'rgba(20,75,30,.28)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    const gx = -360 + i * 32, gy = -910 + Math.max(0, (gx - 120) * 0.25) + (i % 3) * 18;
    c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx - 4, gy - 10); c.moveTo(gx + 5, gy); c.lineTo(gx + 8, gy - 9); c.stroke();
  }

  // 4. Det lille røde træsommerhus på toppen af bakken (vinduet til højre sidder præcis på (40, -1010)!)
  const hx = -238, hw = 376, hy = -1086, hh = 160;
  // Hvid saksekant rundt om hele sommerhuset
  R(c, hx - 7, hy - 6, hw + 14, hh + 12, '#fff', 4);
  P(c, [hx - 36, hy + 8, hx + hw / 2, hy - 96, hx + hw + 36, hy + 8], '#fff');
  // Skorsten
  R(c, -152, hy - 92, 30, 56, '#fff', 2);
  R(c, -147, hy - 87, 20, 48, '#5a3420', 1);
  // Selve de røde træbrædder (svenskrødt træsommerhus)
  R(c, hx, hy, hw, hh, '#b82924', 2);
  c.fillStyle = 'rgba(0,0,0,.15)';
  for (let y = hy + 14; y < hy + hh; y += 14) c.fillRect(hx, y, hw, 2.5); // vandrette træbrædder
  // Hvide hjørnelister og sokkel
  R(c, hx, hy, 12, hh, '#fff'); R(c, hx + hw - 12, hy, 12, hh, '#fff');
  R(c, hx - 6, hy + hh - 10, hw + 12, 12, '#cfd6dd', 2);
  // Mørkt sadeltag med hvid vindskede
  P(c, [hx - 28, hy + 4, hx + hw / 2, hy - 88, hx + hw + 28, hy + 4], '#2a2d36');
  c.strokeStyle = '#fff'; c.lineWidth = 7; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(hx - 28, hy + 4); c.lineTo(hx + hw / 2, hy - 88); c.lineTo(hx + hw + 28, hy + 4); c.stroke();
  // Hvid trædør i midten med lille figur der kigger ud af ruden
  R(c, -76, -1042, 54, 108, '#fff', 3); R(c, -70, -1036, 42, 98, '#8d1e1a', 2);
  R(c, -62, -1026, 26, 36, '#ffd21f', 2);
  c.save(); c.beginPath(); c.rect(-62, -1026, 26, 36); c.clip();
  doll(c, t, { char: (char + 11) % 25, seed: 9 }, -49, -962, 'idle', { s: 0.56 });
  c.restore();
  O(c, -35, -982, 3.2, 3.2, '#ffd21f');
  // Venstre sommerhusvindue (præcis samme størrelse som højre: 92×116, med flere festende figurer!)
  R(c, -202, -1068, 92, 116, '#fff', 3); R(c, -195, -1061, 78, 102, '#ffd21f');
  c.save(); c.beginPath(); c.rect(-195, -1061, 78, 102); c.clip();
  doll(c, t, { char: (char + 3) % 25, seed: 2 }, -176, -934, 'party', { s: 0.72 });
  doll(c, t, { char: (char + 8) % 25, seed: 5 }, -136, -934, 'cheer', { s: 0.72 });
  doll(c, t, { char: (char + 14) % 25, seed: 7 }, -156, -922, 'party', { s: 0.76 });
  c.restore();
  R(c, -158, -1061, 4, 102, '#fff'); R(c, -195, -1012, 78, 4, '#fff');
  R(c, -210, -956, 108, 9, '#fff', 2);
  // Højre vindue (præcis samme størrelse 92×116 ved x = 40, y = -1010 — med figurer inde i stuen!)
  R(c, -6, -1068, 92, 116, '#fff', 3);
  R(c, 1, -1061, 78, 102, '#ffd21f');
  c.save(); c.beginPath(); c.rect(1, -1061, 78, 102); c.clip();
  doll(c, t, { char: (char + 5) % 25, seed: 4 }, 18, -932, 'party', { s: 0.68 });
  doll(c, t, { char: (char + 17) % 25, seed: 6 }, 62, -932, 'cheer', { s: 0.68 });
  c.restore();
  R(c, -14, -956, 108, 9, '#fff', 2);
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
  } else if (t < SAY) { // Krudtminister Frede ruller en enorm rød/guld nytårsraket ind!
    wall(FIELDS[1], 3); const s = Math.min(W / 320, H / 235), xIn = lerp(-W * 0.6, 0, outBack(prog(t, BAG, BAG + 0.55))), sway = 0.03 * Math.sin(t * 5), hot = prog(t, BAG + 1.1, BAG + 1.5);
    c.save(); c.translate(mid + xIn, H * 0.72); c.rotate(sway); c.scale(s, s);
    drawFrede(c, t, -118, 52, 'cheer', 1.06);
    item(c, giantRocket(), 42, 0, 1.05 + 0.03 * hot * Math.sin(t * 9));
    item(c, cup(), 46, -44, 0.52, -0.14);
    if (hot) { c.strokeStyle = RED; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 40 * hot; i++) { const a = -2 + i / 40 * TAU * 1.08; c.lineTo(42 + Math.cos(a) * (128 + i * 0.1), 0 + Math.sin(a) * (54 + i * 0.06)); } c.stroke(); }
    c.restore();
    top(hot ? 'En kæmpe nytårsraket!' : 'Krudtminister Frede ruller noget ind …', hot ? BAG + 1.1 : BAG + 0.2);
  } else if (t < SLIDE) { // Frede tænder kæmperaketten, og stikkeren drøner ud ad vinduet!
    wall(FIELDS[4]); const lit = t >= THROW + 0.2, j = prog(t, JUMP, JUMP + 1.1), kx = HIT - 12, fx = kx - 102;
    const inWin = j > 0.35, px = lerp(kx + 24, WX + 180, inCubic(j)), py = -42 - 76 * outCubic(clamp(j * 1.5));
    cam(HIT + 25, -86, lerp(400, 360, prog(t, SAY, THROW)), () => room(c, t, k, vs, {
      blade: false, prize: false, open: true, vDraw: body,
      kDraw: f => {
        if (!f) return;
        drawFrede(c, t, fx, 10, j > 0 ? 'cheer' : 'light', 0.98);
        c.save(); if (inWin) { c.beginPath(); c.rect(WX - 120, -400, 380, 360); c.clip(); }
        rideRocket(c, t, k, px, py, -0.14 - 0.18 * j, 0.84, lit);
        c.restore();
      },
      front: () => {
        if (lit) burst(c, t, THROW + 0.2, px - 80, py + 12, { n: 45, seed: 7, speed: 240, g: 300, life: 1.4, size: 5, colors: ['#ffd21f', '#ff6a00', RED, '#fff'] });
      },
    }));
    if (t < THROW) say('Jeg er Krudtminister!', fx, -144, SAY + 0.2);
    else if (j > 0) ransom(c, 'FULD KRUDT!', mid * 0.65, H * 0.12, big * 1.4, t - JUMP, { max: W * 0.55 });
  } else if (t < PAGE) outside();
  else { wall(FIELDS[0], 4); bits(c, t, W, H, 60); }
  if (t >= PAGE) spinPage(c, frontPage('stik-raket' + f.at + by + out, { kicker: '1. januar 2027 · KRUDTMINISTERIET', head: `${by} stak af på Fredes kæmperaket`, sub: `${out[0].toUpperCase() + out.slice(1)} blev stukket i ryggen — Krudtminister Frede leverede flugten`, field: FIELDS[1], photo: (c, ph) => { const s = Math.min(ph / 195, 580 / 360); c.scale(s, s); drawFrede(c, 0, -118, 22, 'cheer', 0.9); rideRocket(c, 0, k, 32, -18, -0.14, 0.84, true); } }), W, H, prog(t, PAGE, PAGE + 0.9), t);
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

  function outside() { // kæmperaket-flugt tværs over nattehimlen over sommerhuse, bakker, bugten og Aarhus!
    const q = prog(t, SLIDE, PAGE);
    const x = lerp(65, 760, q ** 1.1);
    const y = lerp(-985, -1040, q) - 85 * Math.sin(q * Math.PI);
    const tilt = -0.18 + 0.1 * Math.sin(q * Math.PI);
    wall(INK);
    const nb = Math.floor(t / 0.5);
    for (let i = nb - 3; i <= nb; i++) burst(c, t, i * 0.5, W * hash(i * 3), H * (0.12 + 0.42 * hash(i)), { n: 44, seed: i, speed: H * 0.42, g: 120, life: 1.6, size: 7, colors: [FIELDS[i % 6 < 0 ? 0 : i % 6], '#ffd21f', '#fff'] });
    cam(lerp(40, Math.min(500, x - 60), q), lerp(-960, -985, q), lerp(520, 640, q), () => {
      facade(c, t, k.char);
      // Frede vinker stolt fra sommerhusvinduet!
      c.save(); c.beginPath(); c.rect(1, -1061, 78, 102); c.clip();
      drawFrede(c, t, 40, -930, 'cheer', 0.85);
      c.restore();
      // Gnistspor efter kæmperaketten
      for (let i = 1; i <= 16; i++) {
        const qp = clamp(q - i * 0.016);
        const tx = lerp(65, 760, qp ** 1.1), ty = lerp(-985, -1040, qp) - 85 * Math.sin(qp * Math.PI);
        O(c, tx - 86 + (hash(i * 5 + tick(t, 12)) - 0.5) * 22, ty + 14 + (hash(i * 9 + tick(t, 12)) - 0.5) * 22, Math.max(2, 12 - i * 0.65), Math.max(2, 12 - i * 0.65), i % 2 ? '#ffd21f' : '#ff6a00');
      }
      rideRocket(c, t, k, x, y, tilt, 0.92, true);
    });
    if (t < LAND) top('Afsted på Fredes kæmperaket!', SLIDE + 0.2);
    else ransom(c, 'GODT NYTÅR!', mid, H * 0.12, big * 1.25, t - LAND, { max, rot: -0.03, gap: 0.02 });
  }
}
