// Året 2026 som landskab: rekvisitter, årstider, biljagt, værten bag masken og plakaten.
import { TAU, clamp, lerp, prog, hash, outBack, outCubic, inCubic, longship } from './fx.js';
import { INK, PAPER, RED, SERIF, SANS, FIELDS, tick, cutout, put, folk, memo, splash, amp } from './paper.js';

const P = (c, pts, col) => { c.beginPath(); for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); };
const O = (c, x, y, rx, ry, col, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, TAU); c.fillStyle = col; c.fill(); };
const T = (c, s, x, y, z, col, f = `900 Zpx ${SANS}`, max) => { c.font = f.replace('Z', z); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y, max); };

// [titel, figur, undergang (null = sker bare), dom, måned, himmel, jord, træ]
export const EVENTS = [
  ['Grønlandskrisen', 'berg', 'ice', 'KNUST TIL IS', 'Januar', '#8fd3f0', '#ffffff', 'snow'],
  ['Bad Bunny vinder Grammy', 'bunny', null, '', 'Februar', '#c7b4ff', '#dfe6ea', 'bare'],
  ['Folketingsvalg', 'vote', null, '', 'Marts', '#ff8f8f', '#c9d6a3', 'bare'],
  ['Maraton under to timer', 'runner', null, '', 'April', '#ffd21f', '#a9d65c', 'bloom'],
  ['Bangaranga!', 'song', null, '', 'Maj', '#ff9ec4', '#7fce5a', 'bloom'],
  ['SpaceX går på børsen', 'rocket', 'ash', 'GRILLET', 'Juni', '#b8a4ff', '#5fbf5a', 'leaf'],
  ['37 grader i Ødum', 'heat', 'ash', 'BRÆNDT TIL ASKE', 'Juni', '#ff8a1f', '#e8c34a', 'leaf'],
  ['Larven fra helvede', 'larva', 'splat', 'ÆDT', 'Juli', '#d5ec5c', '#4aa84a', 'leaf'],
  ['Viking Row', 'ship', 'splat', 'SEJLET NED', 'Juli', '#7ea6ff', '#3fa36a', 'leaf'],
  ['Solformørkelsen', 'eclipse', 'eyes', 'GLEMTE BRILLERNE', 'August', INK, '#4b4a5e', 'leaf'],
  ['PISA-chok', 'pisa', null, '', 'September', '#7fe0b0', '#d9a441', 'autumn'],
  ['GTA VI', 'gta', 'splat', 'WASTED', 'November', '#ff6fa8', '#7a3fb0', 'palm'],
  ['Dune: Del 3', 'worm', 'splat', 'SLUGT', 'December', '#f0a94a', '#e3bd7a', 'rock'],
];
// Hvilke katastrofer der rammer, hvis der er få hold (de øvrige bliver næsten-ulykker)
export const DEADLY = ['gta', 'eclipse', 'larva', 'worm', 'berg', 'heat', 'ship', 'rocket'];

function tree(c, kind) {
  if (kind === 'palm') { c.lineCap = 'round'; c.strokeStyle = '#33244a'; c.lineWidth = 11; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(12, -80, -6, -150); c.stroke(); for (let i = 0; i < 7; i++) { c.save(); c.translate(-6, -150); c.rotate(-2.9 + i * 0.47); P(c, [0, -6, 34, -20, 78, 4, 36, -2, 0, 7], i % 2 ? '#00b67a' : '#0a8f66'); c.restore(); } return; }
  if (kind === 'rock') { P(c, [-60, 0, -42, -46, -8, -72, 26, -40, 62, 0], '#b57a3a'); P(c, [-8, -72, 26, -40, 62, 0, 4, 0], '#7d4f22'); return; }
  c.fillStyle = '#4b3527'; c.fillRect(-7, -70, 14, 70);
  if (kind === 'bare' || kind === 'snow') { c.strokeStyle = '#4b3527'; c.lineCap = 'round'; for (const [x, y, w] of [[-36, -128, 8], [30, -140, 8], [-6, -160, 9], [-52, -96, 5], [50, -100, 5]]) { c.lineWidth = w; c.beginPath(); c.moveTo(0, -60); c.lineTo(x, y); c.stroke(); } if (kind === 'snow') for (const [x, y] of [[-36, -128], [30, -140], [-6, -160], [-52, -96], [50, -100]]) O(c, x, y, 17, 9, '#fff'); return; }
  const col = { bloom: ['#ff6fb1', '#ffb0d4'], leaf: ['#1f9d4d', '#4fca5e'], autumn: ['#e2571e', '#ffae1f'] }[kind]; for (const [x, y, r, k] of [[-28, -96, 32, 0], [28, -98, 34, 0], [0, -132, 38, 1], [-14, -108, 24, 1]]) O(c, x, y, r, r, col[k]);
}

const PROP = {
  bunny(c, f) { // kanin med grammofon
    for (const s of [-1, 1]) { O(c, s * 17 - 30, -160, 11, 38, '#f2f2f2', s * 0.16); O(c, s * 17 - 30, -158, 5, 26, '#ff8fb8', s * 0.16); } O(c, -30, -52, 36, 50, '#e6e6e6'); O(c, -30, -112, 32, 28, '#f6f6f6');
    P(c, [-58, -122, -34, -122, -36, -108, -55, -108], INK); P(c, [-26, -122, -2, -122, -5, -108, -24, -108], INK); c.fillStyle = INK; c.fillRect(-36, -121, 12, 4); O(c, -30, -100, 5, 3.5, '#ff8fb8');
    c.save(); c.translate(48, -92 - f * 6); c.rotate(0.1); P(c, [-24, 48, 24, 48, 24, 26, -24, 26], '#7a4a12'); P(c, [-5, 26, 5, 26, 4, -8, -4, -8], '#ffc400'); P(c, [0, -4, 12, -52, 46, -34, 8, 6], '#ffc400'); O(c, 29, -43, 9, 21, '#ff9d00', 1.05); c.restore(); },
  vote(c, f) { P(c, [-60, 0, -60, -84, 60, -84, 60, 0], '#d9d9d9'); P(c, [-70, -84, 70, -84, 60, -100, -60, -100], '#9a9a9a'); c.fillStyle = INK; c.fillRect(-32, -96, 64, 7); T(c, 'STEM', 0, -40, 36, INK); c.save(); c.translate(0, -126 + f * 16); c.rotate(-0.1); P(c, [-26, -34, 26, -34, 26, 30, -26, 30], '#fff'); c.strokeStyle = RED; c.lineWidth = 8; c.beginPath(); c.moveTo(-13, -16); c.lineTo(13, 12); c.moveTo(13, -16); c.lineTo(-13, 12); c.stroke(); c.restore(); },
  runner(c, f) { // løber sprænger målsnoren
    c.lineCap = c.lineJoin = 'round'; const L = (w, col, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }, s = f ? 1 : -1;
    L(13, '#777', 0, -62, 26 * s, -42, 20 * s - 22, -6); L(13, '#555', 0, -62, -24 * s, -40, -44 * s - 6, -22); L(11, '#8a8a8a', 6, -108, -22 * s, -92, -8 * s, -72); L(11, '#8a8a8a', 6, -108, 30 * s, -96, 40 * s, -120); P(c, [-14, -58, 14, -58, 22, -116, -8, -116], '#ff8a00'); O(c, 14, -136, 18, 19, '#8a8a8a'); O(c, 20, -134, 3, 3, INK); O(c, 25, -126, 6, 3, '#fff'); L(8, RED, 24, -92, -30, -100, -72, -84, -110, -102);
    P(c, [-88, -186, 88, -186, 88, -160, -88, -160], INK); T(c, '1:59:30', 0, -172, 24, '#ffd21f'); },
  song(c, f) { // højttalere og mikrofon
    for (const s of [-1, 1]) { P(c, [s * 38, 0, s * 98, 0, s * 98, -124, s * 38, -124], '#2a2a2a'); for (const [y, r] of [[-38, 24], [-92, 17]]) { O(c, s * 68, y, r + f * 4, r + f * 4, '#aaa'); O(c, s * 68, y, r * 0.5, r * 0.5, INK); } }
    c.save(); c.rotate(f ? 0.09 : -0.09); P(c, [-5, 0, 5, 0, 8, -112, -8, -112], '#777'); O(c, 0, -130, 25, 27, '#00b67a'); for (let i = -2; i < 3; i++) { c.fillStyle = '#0a5a40'; c.fillRect(-23, -131 + i * 9, 46, 3); } c.restore(); T(c, '12', 0, -178, 38, RED); },
  pisa(c, f) { P(c, [-94, -20, 94, -20, 94, -146, -94, -146], '#b98a4a'); P(c, [-84, -30, 84, -30, 84, -136, -84, -136], '#1d4f3c'); T(c, f ? '2 + 2 = 5' : '2 + 2 = 22', 0, -98, 34, '#fff', `400 Zpx ${SERIF}`); T(c, 'PIZZA ER SKÆVT', 0, -56, 15, '#d8ffe8'); P(c, [-70, 0, -58, -20, -48, -20, -56, 0], '#7a5526'); P(c, [70, 0, 58, -20, 48, -20, 56, 0], '#7a5526'); },
};

const TRIP = 2.9; // sekunder på skærmen
export function landscape(c, W, H, t, slots, i) {
  const s = slots[i], prev = slots[Math.max(0, i - 1)], k = prog(t, s.from, s.from + 0.6), hill = H * 0.47, walk = t * W * 0.34;
  for (const [layer, y, a, sp] of [[0, hill - H * 0.075, H * 0.075, 0.35], [1, hill, H * 0.03, 0.7]]) {
    // den nye måneds landskab skubber det gamle ud fra højre
    for (const [ev, from] of k < 1 ? [[prev, -1], [s, lerp(W * 1.1, -W * 0.1, k)]] : [[s, -1]]) {
      c.beginPath(); const x0 = Math.max(-W * 0.1, from); c.moveTo(x0, H * 1.1); const st = W / 14;
      for (let x = x0; x <= W * 1.15; x += st) { const w = (x + walk * sp) / (W * 0.5); c.lineTo(x, y - a * (Math.sin(w * 2.1 + layer * 2) + 0.5 * Math.sin(w * 5.3)) + (hash(Math.round((x + walk * sp) / st) + layer * 99) - 0.5) * H * 0.006); }
      c.lineTo(W * 1.15, H * 1.1); c.closePath(); c.lineWidth = 7; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.stroke(); c.fillStyle = ev.act[6]; c.fill(); if (!layer) { c.fillStyle = 'rgba(19,19,19,.16)'; c.fill(); }
    }
    if (!layer) continue;
    for (let n = Math.floor((t - TRIP) / 0.8); n <= t / 0.8; n++) { // træer langs vejen
      const born = n * 0.8, ev = slots.findLast(e => born + 1 >= e.from) ?? slots[0], x = W * 1.2 - (t - born) / TRIP * W * 1.45, kind = ev.act[7], z = H * (0.0011 + 0.0005 * hash(n)) * (kind === 'palm' ? 1.35 : 1);
      c.save(); c.translate(x, hill + H * (0.012 + 0.02 * hash(n * 3))); c.rotate((hash(n + tick(t, 4)) - 0.5) * 0.05); c.scale(z, z); put(c, cutout('tree' + kind, 190, 230, 95, 210, 1.35, c => tree(c, kind)), 5); c.restore();
    }
  }
  // stien
  c.beginPath(); c.moveTo(-W * 0.1, H * 1.1); for (let x = -W * 0.1; x <= W * 1.15; x += W / 18) c.lineTo(x, H * 0.535 + Math.sin((x + walk) / W * 4) * H * 0.008 + (hash(Math.round((x + walk) / (W / 18))) - 0.5) * H * 0.008); c.lineTo(W * 1.15, H * 1.1); c.closePath(); c.fillStyle = 'rgba(19,19,19,.22)'; c.save(); c.translate(0, -5); c.fill(); c.restore(); c.fillStyle = s.act[1] === 'gta' && k > 0.5 ? '#3a3346' : '#efe6d2'; c.fill();
  for (let n = 0; n < 16; n++) { const y = H * (0.58 + 0.4 * hash(n * 5)), sp = 0.8 + 0.5 * (y / H), x = W * 1.1 - ((hash(n) * W * 1.3 + walk * sp) % (W * 1.3)), gta = s.act[1] === 'gta' && k > 0.5; c.fillStyle = gta ? '#ffd21f' : 'rgba(19,19,19,.16)'; gta ? c.fillRect(x, H * (n % 2 ? 0.72 : 0.9), W * 0.09, H * 0.008) : c.fillRect(x, y, W * 0.03 + 8, 4); }
}

export function prop(c, W, H, t, s) { // ufarlige nyheder passerer langs stien
  const k = prog(t, s.from + 0.15, s.from + s.D), kind = s.act[1], f = tick(t, 6) % 2, fast = kind === 'runner'; if (k <= 0 || k >= 1) return;
  const x = fast ? lerp(-W * 0.35, W * 1.4, k) : W * (1.3 - 1.65 * (k < 0.35 ? outCubic(k / 0.35) * 0.42 : k < 0.7 ? 0.42 + (k - 0.35) * 0.3 : 0.525 + inCubic((k - 0.7) / 0.3) * 0.475)), z = Math.min(H * 0.3 / 200, W * 0.55 / 200);
  if (kind === 'song') for (let i = 0; i < 9; i++) { const a = (t * 0.9 + i / 9) % 1; c.save(); c.translate(x + (hash(i) - 0.5) * W * 0.7, H * 0.44 - a * H * 0.22); c.rotate(Math.sin(t * 5 + i) * 0.4); c.globalAlpha = 1 - a; T(c, '♪', 0, 0, H * 0.06, i % 2 ? INK : '#fff'); c.restore(); }
  if (kind === 'cpr') for (let i = 0; i < 26; i++) { const a = (t * 0.5 + hash(i)) % 1; c.save(); c.translate(x + (hash(i * 3) - 0.5) * W * 1.5 * a, H * 0.4 - Math.sin(a * Math.PI) * H * 0.2 + a * a * H * 0.55); c.rotate((hash(i) - 0.5) * 1.2 + Math.sin(t * 4 + i) * 0.2); c.fillStyle = '#fff'; c.fillRect(-W * 0.09, -H * 0.012, W * 0.18, H * 0.024); T(c, `${String(1 + i % 28).padStart(2, '0')}${String(1 + i % 12).padStart(2, '0')}26-XXXX`, 0, 1, H * 0.016, INK); c.restore(); }
  c.save(); c.translate(x, H * 0.525 - (f ? 5 : 0)); c.rotate((hash(tick(t, 7)) - 0.5) * 0.07); c.scale(z, z); put(c, cutout(kind + f, 240, 225, 120, 212, 1.35, c => PROP[kind](c, f)), 7); c.restore();
}

export function month(c, W, H, t, s, prev) { // afrivningskalender
  const w = Math.min(W * 0.27, H * 0.17), h = w * 0.92, x = w * 0.62, y = h * 0.66, name = s.act[4].slice(0, 3).toUpperCase(), d = t - s.from, fresh = prev?.act[4] !== s.act[4];
  const page = (n, a = 1) => { c.globalAlpha = a; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w / 2 + 4, -h / 2 + 6, w, h); c.fillStyle = '#fff'; c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = RED; c.fillRect(-w / 2, -h / 2, w, h * 0.27); T(c, '2026', 0, -h * 0.355, h * 0.18, '#fff'); T(c, n, 0, h * 0.15, h * 0.52, INK, `400 Zpx ${SERIF}`, w * 0.92); c.globalAlpha = 1; };
  c.save(); c.translate(x, y); c.rotate(-0.05); page(name);
  if (fresh && prev && d < 0.6) { c.save(); c.translate(-d * W * 0.2, d * d * H * 1.6); c.rotate(-d * 3.4); page(prev.act[4].slice(0, 3).toUpperCase(), 1 - prog(d, 0.4, 0.6)); c.restore(); } c.restore();
}

// ---------- biljagten ----------
function wheelAt(c, x, f) { O(c, x, 0, 20, 20, '#151515'); O(c, x, 0, 10, 10, '#c9c9c9'); c.fillStyle = '#555'; c.save(); c.translate(x, 0); c.rotate(f * 0.8); c.fillRect(-10, -2, 20, 4); c.restore(); }
function heroCar(c, f) { // åben sportsvogn med Lucia bag rattet, kører mod højre
  P(c, [-16, -56, 8, -96, 14, -96, 2, -54], '#9ad9f0'); // rude bagved
  P(c, [-52, -44, -58, -86, -30, -92, -18, -46], '#e9e9e9'); O(c, -42, -114, 19, 21, '#a8704a');
  P(c, [-64, -128, -44, -141, -24, -132, -26, -120, -44, -124, -56, -98, -92 - f * 8, -88, -70, -110], '#2a1712'); P(c, [-42, -120, -22, -119, -23, -110, -40, -111], INK); c.strokeStyle = '#ffd21f'; c.lineWidth = 3; c.beginPath(); c.arc(-54, -100, 6, 0, TAU); c.stroke(); P(c, [-34, -103, -25, -104, -28, -99], RED);
  c.strokeStyle = '#a8704a'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-34, -80); c.lineTo(-8, -64); c.stroke(); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(-10, -76); c.lineTo(0, -52); c.stroke();
  P(c, [-128, -8, -132, -44, -100, -54, -20, -54, 24, -52, 96, -42, 130, -26, 132, -8], '#ff2f8e'); P(c, [-128, -8, 132, -8, 131, -20, -130, -24], '#a3125a'); P(c, [104, -36, 128, -28, 118, -22, 100, -26], '#fff4a8'); P(c, [-134, -58, -96, -62, -98, -55, -132, -50], '#a3125a'); wheelAt(c, -84, f); wheelAt(c, 84, f);
}
function copCar(c, f) {
  P(c, [-58, -50, -34, -86, 34, -86, 58, -50], '#20242c'); P(c, [-46, -52, -30, -78, -4, -78, -4, -52], '#9ad9f0'); P(c, [4, -52, 4, -78, 29, -78, 45, -52], '#9ad9f0');
  P(c, [-126, -8, -128, -46, -60, -54, 62, -54, 124, -40, 130, -8], '#20242c'); P(c, [-54, -10, -54, -52, 56, -52, 56, -10], '#fff'); T(c, 'POLITI', 1, -30, 25, INK); P(c, [-22, -86, 0, -86, 0, -100, -22, -100], f ? '#ff1f3d' : '#5a0a14'); P(c, [0, -86, 22, -86, 22, -100, 0, -100], f ? '#0a1f5a' : '#1f6bff'); wheelAt(c, -80, f); wheelAt(c, 84, f);
}
export function chase(c, W, H, t, s, spot) {
  const d = t - s.hit, f = tick(t, 9) % 2, miss = !s.out.length, z = clamp(spot.u * 1.5, W / 560, H / 640), v = W * 1.75, road = spot.y + (miss ? spot.rh * 0.4 : 6);
  const go = (kind, lag, dy) => { const x = spot.x + (d - lag) * v; if (x < -W * 0.7 || x > W * 1.7) return;
    for (let i = 0; i < 5; i++) { const a = (t * 3 + i / 5) % 1; O(c, x - 130 * z - a * 90 * z, road - 8 * z - a * 26 * z, (8 + 22 * a) * z, (7 + 17 * a) * z, `rgba(240,235,245,${0.75 * (1 - a)})`); }
    c.save(); c.translate(x, road - 18 * z + dy + (f ? -4 : 0) * z); c.rotate(-0.05 + 0.05 * Math.sin(t * 17 + lag * 9)); c.scale(z, z); put(c, cutout(kind + f, 300, 190, 160, 160, 1.6, c => (kind === 'lucia' ? heroCar : copCar)(c, f)), 9); c.restore(); };
  go('cop', 0.95, -10 * z); go('cop', 0.52, 12 * z); go('lucia', 0, 0);
}
export function hud(c, W, H, t, s) { // stjerner, kort og WASTED
  const d = t - s.from, h = t - s.hit, n = Math.min(5, Math.floor(d * 4)), z = Math.min(W * 0.06, H * 0.034);
  for (let i = 0; i < 5; i++) { c.save(); c.translate(W - z * 1.1 - i * z * 1.25, H * 0.165); c.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, r = z * (q % 2 ? 0.26 : 0.62); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.lineWidth = z * 0.24; c.strokeStyle = INK; c.stroke(); c.fillStyle = i < n && (h > 0 || tick(t, 5) % 2 || i < n - 1) ? '#fff' : '#6b5a7a'; c.fill(); c.restore(); }
  const r = Math.min(W * 0.13, H * 0.075); c.save(); c.translate(r * 1.25, H * 0.94 - r * 1.1); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = '#2b2b38'; c.fill(); c.lineWidth = r * 0.1; c.strokeStyle = '#fff'; c.stroke(); c.clip(); c.rotate(t * 0.7); c.strokeStyle = '#8f8fa8'; c.lineWidth = r * 0.17; c.beginPath(); for (const q of [-0.6, 0, 0.6]) { c.moveTo(-r * 1.5, q * r); c.lineTo(r * 1.5, q * r); c.moveTo(q * r * 1.2, -r * 1.5); c.lineTo(q * r * 1.2, r * 1.5); } c.stroke(); c.restore(); c.save(); c.translate(r * 1.25, H * 0.94 - r * 1.1); P(c, [0, -r * 0.2, r * 0.15, r * 0.16, 0, r * 0.07, -r * 0.15, r * 0.16], '#ff2f8e'); c.restore();
  if (s.out.length && h > 0) { // farverne suges ud, som når man dør i spillet
    c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = prog(h, 0, 0.12) * (1 - prog(h, 2.7, 3)); c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore();
    const k = outBack(prog(h, 0.7, 0.9)) ; if (k > 0) { c.save(); c.globalAlpha = 1 - prog(h, 2.8, 3.1); c.fillStyle = 'rgba(12,12,16,.82)'; c.fillRect(0, H * 0.43, W, H * 0.14); c.translate(W / 2, H * 0.503); c.scale(lerp(2.2, 1, k), lerp(2.2, 1, k)); c.transform(1, 0, -0.14, 1, 0, 0); T(c, 'WASTED', 0, 0, Math.min(H * 0.115, W * 0.21), RED); c.restore(); }
  }
}

// ---------- værten bag ulvemasken: en tegnet papirfigur ----------
// kort i siderne, pjusket top og ujævnt pandehår højt på panden. Uden striber bruges formen også til at tone håret mørkebrunt
function hair(c, top, side) {
  for (const x of [-1, 1]) P(c, [x * 58, -4, x * 64, -30, x * 66, -62, x * 54, -80, x * 48, -60, x * 52, -36, x * 54, -8], side);
  c.beginPath(); { c.moveTo(-65, -44); c.bezierCurveTo(-72, -74, -58, -98, -36, -106); for (const [x, y] of [[-33, -113], [-25, -109], [-17, -117], [-8, -112], [2, -119], [8, -113], [19, -118], [23, -111], [35, -112], [37, -105]]) c.lineTo(x, y); c.bezierCurveTo(56, -100, 72, -76, 65, -44);
    for (const [x, y] of [[59, -50], [55, -62], [50, -56], [45, -68], [38, -61], [30, -69], [25, -62], [16, -70], [9, -62], [3, -68], [-7, -59], [-13, -67], [-22, -58], [-29, -65], [-37, -55], [-43, -63], [-51, -52], [-55, -60], [-60, -46]]) c.lineTo(x, y); } c.closePath(); c.fillStyle = top; c.fill();
}
const brows = (c, wow, col) => { const b = wow ? -12 : 0; for (const x of [-1, 1]) P(c, [x * 11, -36 + b, x * 20, -37 + b, x * 40, -33 + b, x * 48, -24 + b, x * 38, -26 + b, x * 13, -26 + b], col); };
function host(c, talk, wow) { // smalt ansigt, høj pande, kort pjusket hår, dybe bryn, tunge øjenlåg, skægstubbe og lang guldørering
  const SK = '#efb592', SH = '#d9946f', HAIR = '#c08a68', LYS = '#cf9d7c', NECK = '#c9805c';
  const shape = (f, col) => { c.beginPath(); f(); c.closePath(); c.fillStyle = col; c.fill(); }, line = (col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  // hals og åben hvid blazer
  P(c, [-40, 40, 40, 40, 44, 98, 34, 142, -34, 142, -44, 98], NECK); P(c, [-36, 100, 0, 93, 36, 100, 22, 142, -10, 142], SH);
  P(c, [-138, 142, -126, 108, -44, 78, -34, 100, -4, 142], '#f7f4ec'); P(c, [138, 142, 126, 108, 44, 78, 34, 100, 14, 142], '#f7f4ec');
  P(c, [-44, 78, -66, 96, -58, 118, -44, 116, -22, 142, -4, 142, -34, 100], '#ddd6c8'); P(c, [44, 78, 66, 96, 58, 118, 46, 116, 28, 142, 14, 142, 34, 100], '#ddd6c8');
  // ører, ansigt og kæbe
  for (const x of [-1, 1]) { O(c, x * 60, 8, 10, 21, SK); O(c, x * 61, 8, 5, 13, SH); }
  shape(() => { c.moveTo(-57, -80); c.lineTo(-57, 2); c.bezierCurveTo(-56, 34, -48, 52, -36, 64); c.bezierCurveTo(-22, 80, -10, 83, 0, 83); c.bezierCurveTo(10, 83, 22, 80, 36, 64); c.bezierCurveTo(48, 52, 56, 34, 57, 2); c.lineTo(57, -80); }, SK);
  // skægstubbe: skygge langs kæben, overskæg og hage
  c.save(); c.globalAlpha = 0.46; shape(() => { c.moveTo(-54, 24); c.bezierCurveTo(-50, 48, -44, 56, -36, 64); c.bezierCurveTo(-22, 80, -10, 83, 0, 83); c.bezierCurveTo(10, 83, 22, 80, 36, 64); c.bezierCurveTo(44, 56, 50, 48, 54, 24); c.bezierCurveTo(44, 44, 34, 50, 27, 42); c.bezierCurveTo(22, 24, 10, 25, 0, 25); c.bezierCurveTo(-10, 25, -22, 24, -27, 42); c.bezierCurveTo(-34, 50, -44, 44, -54, 24); }, '#7a4a34'); c.restore();
  c.save(); c.globalAlpha = 0.5; for (let i = 0; i < 150; i++) { const x = (hash(i) - 0.5) * 92, y = 27 + hash(i * 3 + 1) * 52, edge = 50 - Math.max(0, y - 34) * 0.72; if (Math.abs(x) < edge && (y > 52 || Math.abs(x) > 26 || y < 35)) O(c, x, y, 1, 1, '#a5684a'); } c.restore();
  P(c, [-25, 36, -17, 28, -4, 26, 0, 28, 4, 26, 17, 28, 25, 36, 14, 34, 0, 33, -14, 34], '#b0714f');
  hair(c, HAIR, LYS);
  for (const [x, y, dx, l] of [[-52, -68, 6, 18], [-40, -72, 7, 24], [-27, -73, 6, 29], [-13, -76, 5, 31], [2, -77, 2, 32], [16, -78, 0, 30], [30, -76, -3, 27], [43, -72, -6, 22], [53, -66, -5, 17]]) line('#e0b496', 2.6, x, y, x + dx * 0.3, y - l * 0.5, x + dx, y - l);
  line(SH, 1.6, -26, -47, 0, -49, 26, -47);
  // bryn: kraftige, næsten lige og løftet en smule ind mod midten
  brows(c, wow, '#c08a68');
  for (const x of [-1, 1]) {
    const h = wow ? 12 : 7; O(c, x * 26, -11, 14, h, '#fff'); O(c, x * 25, -11, 6.8, Math.min(6.8, h), '#6f7d80'); O(c, x * 25, -11, 3.4, 3.4, INK); O(c, x * 25 - 2, -13.5, 1.5, 1.5, '#fff');
    if (!wow) P(c, [x * 10, -9, x * 14, -18, x * 26, -21, x * 38, -18, x * 43, -10, x * 36, -14, x * 26, -15.5, x * 16, -14], SH);
    line('#6e3b22', 2.2, x * 12, wow ? -14 : -11, x * 18, wow ? -21 : -15, x * 27, wow ? -23.5 : -17, x * 36, wow ? -20 : -15, x * 41, -10); line(SH, 2, x * 16, 1 + (wow ? 3 : 0), x * 27, 3 + (wow ? 3 : 0), x * 37, 0);
  }
  // næse med bred tip
  P(c, [5, -22, 9, 4, 14, 14, 9, 20, 0, 22, -4, 19, 4, 12], SH); O(c, -11, 15, 4.5, 5, SH); O(c, 11, 15, 4.5, 5, SH); O(c, 0, 14, 9, 7, SK); O(c, -6, 19, 3.2, 1.9, '#6b3524'); O(c, 6, 19, 3.2, 1.9, '#6b3524');
  if (talk) { O(c, 0, 46, 17, 11, '#5b0d1c'); P(c, [-13, 40, 13, 40, 10, 45, -10, 45], '#fff'); O(c, 0, 53, 8, 3, '#d4596a'); }
  else { P(c, [-21, 42, -8, 38, 0, 40, 8, 38, 21, 42, 10, 49, -10, 49], '#cf7a68'); line('#7d3a30', 2.6, -23, 40, -12, 43, 0, 43, 12, 43, 24, 39); }
  // guldring øverst i øret og lang ørering
  c.strokeStyle = '#d9a520'; c.lineWidth = 2.6; c.beginPath(); c.arc(66, -6, 5, -2.4, 1.6); c.stroke(); O(c, 62, 31, 4, 5, '#ffd21f'); for (const [x, y] of [[-4, 58], [0, 70], [4, 84]]) line('#d9a520', 2.4, 62, 34, 62 + x, y);
}
export const hostCut = (talk, wow, res) => cutout(`host${talk}${wow}`, 290, 290, 145, 138, Math.min(2, Math.max(1, Math.round(res * 2) / 2)), c => host(c, talk, wow), 5, c => { hair(c, '#7a5a4c', '#96705e'); brows(c, wow, '#6b4a3c'); });

// ---------- "Alle elsker ..." ----------
export function poster(key, team, bloody) {
  return memo('poster' + key, () => {
    const k = document.createElement('canvas'); k.width = 700; k.height = 900; const c = k.getContext('2d'); c.fillStyle = INK; c.fillRect(0, 0, 700, 900); c.fillStyle = '#c9962e'; c.fillRect(10, 10, 680, 880); c.fillStyle = INK; c.fillRect(34, 34, 632, 832); c.fillStyle = '#ff9ec4'; c.fillRect(42, 42, 616, 816);
    c.save(); c.beginPath(); c.rect(42, 42, 616, 816); c.clip(); O(c, 350, 560, 265, 265, FIELDS[0]); T(c, 'Alle elsker', 350, 128, 104, INK, `400 Zpx ${SERIF}`, 560); const n = amp(team.name); c.font = `900 96px ${SANS}`; const z = Math.min(96, 96 * 560 / c.measureText(n).width); T(c, n, 350, 232, z, RED);
    for (let i = 0; i < 9; i++) { const x = 85 + (i * 197) % 540, y = 320 + (i * 131) % 460, r = 13 + 11 * hash(i); c.save(); c.translate(x, y); c.rotate((hash(i) - 0.5) * 0.7); O(c, -r * 0.5, 0, r * 0.6, r * 0.6, RED); O(c, r * 0.5, 0, r * 0.6, r * 0.6, RED); P(c, [-r, r * 0.25, r, r * 0.25, 0, r * 1.4], RED); c.restore(); }
    const u = Math.min(2.5, 540 / (team.size * 62 + 50)); for (let i = 0; i < team.size; i++) { c.save(); c.translate(350 + (i - (team.size - 1) / 2) * 66 * u, 836); c.scale(u, u); put(c, folk(0, team.who[i], bloody ? 'dead' : 'cheer', 2)); if (bloody) { c.globalCompositeOperation = 'multiply'; splash(c, 0, -46, 17, i + 4, 24); c.globalCompositeOperation = 'source-over'; for (const x of [-9, 0, 9]) O(c, x, -50, 2.6, 2.6, INK); } c.restore(); }
    c.restore(); c.fillStyle = 'rgba(255,255,255,.17)'; P(c, [42, 42, 250, 42, 42, 480], 'rgba(255,255,255,.17)'); return k;
  });
}
