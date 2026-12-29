// Kortbunken: musikken klippes, sort skærm, alarm, blanding, vifte, og ét kort vendes med et brag.
// Alt er en ren funktion af tiden, så alle skærme viser det samme. DRAW_END skal passe med DRAW i quiz/cards.js.
import { TAU, clamp, lerp, prog, hash, inOut, outBack, outCubic, inCubic, stage, burst, calm } from './fx.js';
import { year, INK, PAPER, RED, SERIF, SANS, FIELDS, tick, memo, put, folk, headline, ransom, grain, misprint, turn } from './paper.js';
export const DRAW_END = 16;
const DEAL = 2, GATHER = 3.7, MIX = 4.4, FAN = 7.2, SLIDE = 8.3, RISE = 9.8, FLIP = 11.6;
export const COLOR = { uddel: '#66dccf', bund: '#ffd21f', rov: '#ff8a1f', likely: '#ff9ec4', gidsel: '#c7b4ff', dom: '#ff5a4f', skat: '#7fe0b0', boks: '#8fd3f0', del: '#b9d83c', bombe: '#ff8f8f', auktion: '#f0c98a', expose: '#ff9ec4' };

const O = (c, col, x, y, rx, ry = rx, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, TAU); c.fillStyle = col; c.fill(); };
const P = (c, col, ...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); };
const L = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const T = (c, s, x, y, z, col, f = SANS, w = 900) => { c.font = `${w} ${z}px ${f}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };
const doll = (c, char, x, y, u, state = 'idle', rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(u, u); put(c, folk(0, { char, seed: 1 }, state, 2)); c.restore(); };
export const ART = { // tegnet omkring (0,0), ca. 380 x 300
  uddel(c) {
    for (const [r, col] of [[144, RED], [116, PAPER], [88, RED], [60, PAPER], [32, RED]]) O(c, col, 0, 0, r);
    P(c, INK, -57, -94, 57, -94, 42, 94, -42, 94);
    P(c, '#ffb21f', -45, -54, 45, -54, 34, 84, -34, 84);
    for (let i = 0; i < 5; i++) O(c, '#fff', -40 + i * 20, -69, 17);
    T(c, '1', 0, 22, 86, INK);
  },
  bund(c) { for (const [x, r, k] of [[-95, -0.25, 0], [95, 0.25, 1], [0, 0, 2]]) { c.save(); c.translate(x, 20); c.rotate(r); P(c, '#fff', -62, -120, 62, -120, 44, 110, -44, 110); P(c, ['#e2001f', '#ff8a1f', '#e8a400'][k], -52, -70, 52, -70, 40, 102, -40, 102); for (let i = 0; i < 9; i++) O(c, 'rgba(255,255,255,.7)', -30 + (i * 23) % 62, -50 + (i * 37) % 130, 5); for (let i = 0; i < 5; i++) O(c, '#fff', -44 + i * 22, -76, 17); c.restore(); } },
  rov(c) { doll(c, 1, 0, 150, 1.5, 'fear'); for (const s of [-1, 1]) { c.save(); c.scale(s, 1); P(c, INK, 200, -60, 200, 40, 110, 20, 100, -30); for (let i = 0; i < 4; i++) L(c, INK, 24, 112, -28 + i * 18, 44 - i * 4, -44 + i * 26); c.restore(); } },
  likely(c) { doll(c, 7, 0, 150, 1.3, 'near'); for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; c.save(); c.rotate(a); c.translate(105, 0); L(c, ['#2f6bff', RED, '#00a35c', '#8b4dff'][i % 4], 34, 80, 0, 40, 0); L(c, '#f3b996', 15, 34, -6, -4, -6); O(c, '#f3b996', 40, 4, 19); c.restore(); } },
  gidsel(c) { doll(c, 9, 0, 150, 1.5, 'fear'); for (let i = 0; i < 4; i++) L(c, i % 2 ? '#b98a4a' : '#8a6230', 12, -44, 40 + i * 17, 44, 32 + i * 17); P(c, '#e9e9e9', -30, -8, 30, -8, 30, 12, -30, 12); for (let i = -4; i < 5; i++) L(c, INK, 12, i * 46, -140, i * 46, 150); },
  dom(c) { for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 135, i / 12 * TAU, (i + 1) / 12 * TAU); c.closePath(); c.fillStyle = i % 2 ? INK : '#fff'; c.fill(); } O(c, '#f4f2ec', 0, -10, 70, 66); P(c, '#f4f2ec', -38, 36, 38, 36, 32, 88, -32, 88); for (const s of [-1, 1]) O(c, INK, s * 27, -8, 19, 22); P(c, INK, 0, 14, 11, 36, -11, 36); for (const x of [-18, 0, 18]) L(c, INK, 5, x, 54, x, 86); },
  skat(c) { P(c, INK, -75, -30, 75, -30, 100, 150, -100, 150); P(c, '#fff', -26, -30, 26, -30, 0, 60); P(c, RED, -9, -26, 9, -26, 12, 50, 0, 70, -12, 50); O(c, '#f3b996', 0, -62, 50, 52); P(c, INK, -44, -100, 44, -100, 38, -165, -38, -165); L(c, INK, 13, -74, -100, 74, -100); for (const s of [-1, 1]) { O(c, INK, s * 18, -66, 6); L(c, INK, 7, s * 6, -84, s * 30, -90); } L(c, INK, 11, -30, -38, 0, -46, 30, -38); O(c, '#b98a4a', 128, 78, 56, 62); P(c, '#b98a4a', 108, 26, 148, 26, 160, 4, 96, 4); T(c, 'KR', 128, 84, 42, INK); },
  boks(c) { P(c, '#2b2b2b', -120, -50, 40, -20, 40, 150, -120, 110); P(c, INK, 40, -20, 130, -70, 130, 90, 40, 150); P(c, '#4a4a4a', -120, -50, -30, -105, 130, -70, 40, -20); T(c, '?', -40, 52, 130, '#ffd21f', SERIF, 400); },
  del(c) { O(c, '#ffc400', 0, 0, 100); O(c, '#ff9d00', 0, 0, 80); T(c, '100', 0, 6, 74, INK); L(c, INK, 9, 8, -110, -14, -40, 16, 10, -10, 60, 6, 112); for (const [s, col] of [[-1, '#2f6bff'], [1, RED]]) { P(c, col, s * 210, -46, s * 150, -36, s * 150, 40, s * 210, 50); for (let i = 0; i < 4; i++) L(c, '#f3b996', 21, s * 152, -26 + i * 18, s * 88, -30 + i * 20); } },
  bombe(c) { O(c, INK, 0, 40, 105); O(c, '#5a5a5a', -38, 2, 22, 14, -0.6); P(c, INK, -28, -78, 28, -78, 28, -50, -28, -50); L(c, '#b98a4a', 11, 0, -78, 20, -120, 70, -122); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? 24 : 50; P(c, i % 2 ? '#ffd21f' : RED, 78, -124, 78 + Math.cos(a - 0.2) * r, -124 + Math.sin(a - 0.2) * r, 78 + Math.cos(a + 0.2) * r, -124 + Math.sin(a + 0.2) * r); } T(c, '00:0?', 0, 46, 50, RED); },
  auktion(c) { c.save(); c.rotate(-0.6); P(c, '#7a4a20', -60, -88, 60, -88, 60, -8, -60, -8); P(c, '#ffc400', -72, -92, -48, -92, -48, -4, -72, -4); P(c, '#ffc400', 48, -92, 72, -92, 72, -4, 48, -4); L(c, '#7a4a20', 22, 0, -8, 0, 150); c.restore(); P(c, '#4b3527', -150, 110, 0, 110, 10, 146, -160, 146); P(c, '#fff', 60, -150, 190, -140, 182, -76, 52, -86); T(c, 'SOLGT', 121, -112, 36, RED); },
};
const W0 = 460, H0 = 660;
function blank(draw) { const k = document.createElement('canvas'); k.width = W0; k.height = H0; const c = k.getContext('2d'); c.beginPath(); c.roundRect(0, 0, W0, H0, 26); c.fillStyle = '#fff'; c.fill(); c.save(); c.beginPath(); c.roundRect(16, 16, W0 - 32, H0 - 32, 14); c.clip(); draw(c); c.restore(); return k; }
export const back = () => memo('kortbag', () => blank(c => { // ens bagsider: intet kan gættes
  c.fillStyle = INK; c.fillRect(0, 0, W0, H0); for (let y = 0; y < 17; y++) for (let x = 0; x < 12; x++) O(c, (x + y) % 2 ? RED : '#3a3a3a', x * 42, y * 42, 9); O(c, INK, W0 / 2, H0 / 2, 150); O(c, PAPER, W0 / 2, H0 / 2, 132); c.save(); c.translate(W0 / 2, H0 / 2); c.rotate(-0.1); c.scale(0.86, 0.86); put(c, year(), 9); c.restore();
}));
export const front = ev => memo('kort' + (ev.cacheKey ?? ev.card), () => blank(c => {
  c.fillStyle = COLOR[ev.card]; c.fillRect(0, 0, W0, H0); c.save(); c.globalAlpha = 0.14; for (let y = 0; y < 26; y++) for (let x = 0; x < 19; x++) O(c, INK, x * 26 + (y % 2) * 13, 210 + y * 20, 1 + y * 0.32); c.restore();
  let z = 76; c.font = `400 ${z}px ${SERIF}`; z = Math.min(76, z * 396 / c.measureText(ev.name).width); T(c, ev.name, W0 / 2, 84, z, INK, SERIF, 400); c.fillStyle = INK; c.fillRect(34, 132, W0 - 68, 6);
  c.save(); c.translate(W0 / 2, 322); (ev.art ?? ART[ev.card])?.(c); c.restore();
  c.fillStyle = '#fff'; c.fillRect(16, 510, W0, 140); c.font = `800 25px ${SANS}`; const rows = ['']; for (const w of ev.text.split(' ')) { const n = (rows.at(-1) + ' ' + w).trim(); c.measureText(n).width > 390 ? rows.push(w) : rows[rows.length - 1] = n; } rows.forEach((r, i) => T(c, r, W0 / 2, 577 + (i - (rows.length - 1) / 2) * 31, 25, INK, SANS, 800));
}));

export function cardEvents() {
  const ev = [[0, 'scratch'], [0.05, 'boom']], add = (...e) => ev.push(...e);
  for (let i = 0; i < 7; i++) add([0.3 + i * 0.5, 'tone', i % 2 ? 660 : 880, 0.42, 'square', 0.22, i % 2 ? 660 : 880]);
  for (let i = 0; i < 10; i++) add([DEAL + i * 0.11, 'noise', 0.07, 4000, 0.4, 1500]);
  for (let i = 0; i < 26; i++) add([MIX + i * 0.105, 'noise', 0.06, 5200, 0.42, 2200]);
  add([FAN, 'whoosh', 0.6], [SLIDE, 'whoosh', 1], [SLIDE, 'riser', FLIP - SLIDE]);
  for (let t = SLIDE; t < FLIP; t += lerp(0.42, 0.16, prog(t, SLIDE, FLIP))) add([t, 'kick', 0.9]);
  add([FLIP + 0.08, 'boom'], [FLIP + 0.1, 'chord', 131, 2.2], [FLIP + 0.12, 'snare'], [FLIP + 0.5, 'howl']); return ev.sort((a, b) => a[0] - b[0]);
}

export function draw(canvas, ev, now) {
  const n = Math.max(1, ev.n || 10), chosen = Math.floor(hash(ev.id * 7.3) * n); let hit = false, start = false;
  return stage(canvas, (c, W, H) => {
    const t = (now() - ev.at) / 1000, mid = W / 2, big = Math.min(W * 0.14, H * 0.1), ch = Math.min(H * 0.3, W * 0.42), cw = ch * W0 / H0, cy = H * 0.56, f = tick(t, 9);
    if (!start) { start = true; try { navigator.vibrate?.([300, 100, 300, 100, 300]); } catch {} }
    const shown = t >= FLIP + 0.1; c.save(); const jolt = calm ? 0 : t < 0.5 ? 16 * (1 - t * 2) : shown ? 30 * Math.exp(-(t - FLIP - 0.1) * 5) : 0; c.translate(Math.sin(t * 91) * jolt, Math.cos(t * 77) * jolt);
    if (shown) turn(c, W, H, INK, COLOR[ev.card], prog(t, FLIP + 0.1, FLIP + 0.5), t, 3);
    else { c.fillStyle = '#060606'; c.fillRect(-40, -40, W + 80, H + 80); if (t < 3.8 && t > 0.25) { const a = calm ? 0.2 : 0.42 * Math.abs(Math.sin(t * Math.PI)); const g = c.createRadialGradient(mid, H / 2, Math.min(W, H) * 0.2, mid, H / 2, Math.max(W, H) * 0.7); g.addColorStop(0, 'rgba(226,0,31,0)'); g.addColorStop(1, `rgba(226,0,31,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    const card = (x, y, r, z, img = back(), sx = 1) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(z * cw / W0 * sx, z * cw / W0); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.roundRect(-W0 / 2 + 14, -H0 / 2 + 20, W0, H0, 26); c.fill(); c.drawImage(img, -W0 / 2, -H0 / 2); c.restore(); };
    const cols = W > H ? Math.min(n, 5) : Math.min(n, 4), rows = Math.ceil(n / cols), gz = Math.min(0.78, H * 0.6 / rows / ch, W * 0.94 / cols / cw * 0.9);
    const table = i => { const r = i / cols | 0, k = Math.min(cols, n - r * cols); return [mid + (i % cols - (k - 1) / 2) * cw * gz * 1.1, cy + (r - (rows - 1) / 2) * ch * gz * 1.08, (hash(i + 3) - 0.5) * 0.12, gz]; };
    const mixed = i => { const s = (t - MIX) * 5.2 + hash(i) * TAU, a = Math.sin(Math.PI * prog(t, MIX, FAN)) ** 0.4; return [mid + Math.sin(s * (1 + hash(i + 5) * 0.5)) * W * 0.27 * a, cy + Math.cos(s * 0.8 + i) * H * 0.07 * a, Math.sin(s + i) * 0.5 * a, 0.92]; };
    const fan = i => { const q = n < 2 ? 0 : i / (n - 1) - 0.5, a = q * Math.min(1.5, n * 0.17); return [mid + Math.sin(a) * Math.min(W * 0.42, H * 0.6), cy + H * 0.16 + (1 - Math.cos(a)) * H * 0.3, a * 0.8, 0.92]; };
    const mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k)), order = [...Array(n).keys()]; if (t > MIX && t < FAN) order.sort((a, b) => hash(a + (tick(t, 9))) - hash(b + tick(t, 9)));
    if (t > DEAL) for (const i of order) {
      if (i === chosen && t >= SLIDE) continue; let p = table(i); const d = outCubic(prog(t, DEAL + i * 0.11, DEAL + 0.4 + i * 0.11)); if (d <= 0) continue; p = mix([mid, -H * 0.4, 2, 0.8], p, d);
      if (t > GATHER) p = mix(p, [mid + i * 1.5, cy - i * 1.5, 0, 0.92], inOut(prog(t, GATHER, MIX))); if (t > MIX) p = mixed(i); if (t > FAN) p = mix([mid, cy, 0, 0.92], fan(i), outBack(prog(t, FAN, FAN + 0.6))); if (t > RISE) p[1] += H * 0.7 * inCubic(prog(t, RISE, RISE + 1.2)); card(...p);
    }
    if (t >= SLIDE) { // det valgte kort
      const from = fan(chosen), full = Math.min(H * 0.8 / ch, W * 0.86 / cw), k = inOut(prog(t, SLIDE, RISE)), up = inOut(prog(t, RISE, FLIP - 0.3)); let p = mix(from, [lerp(from[0], mid, 0.3), H * 0.36, from[2] * 0.3, 1.1], k); p = mix(p, [mid, H * 0.5, 0, full * 0.92], up);
      if (t > RISE && !shown && !calm) { const q = 0.03 + 0.05 * prog(t, RISE, FLIP); p[2] += (hash(tick(t, 24)) - 0.5) * q; p[0] += (hash(tick(t, 24) + 9) - 0.5) * 14; }
      const q = prog(t, FLIP, FLIP + 0.2), sx = Math.abs(Math.cos(q * Math.PI)); if (shown) { p[3] = full * lerp(1.18, 1, outBack(prog(t, FLIP + 0.1, FLIP + 0.5))); p[2] = -0.02 + (hash(f) - 0.5) * 0.012; } card(...p, q > 0.5 ? front(ev) : back(), Math.max(0.03, sx));
    }
    if (shown) { if (!hit) { hit = true; try { navigator.vibrate?.([60, 40, 400]); } catch {} } burst(c, t, FLIP + 0.1, mid, H / 2, { n: 140, seed: ev.id, speed: Math.max(W, H) * 1.3, life: 2.4, size: 15, colors: [PAPER, INK, ...FIELDS] }); }
    c.restore();
    if (t < DEAL + 0.2) ransom(c, 'STOP MUSIKKEN', mid, H * 0.45, big * 1.35, t * 1.3, { max: W * 0.94 });
    else if (t < SLIDE) headline(c, 'Hvilket kort bliver det?', mid, H * 0.1, big * 0.8, { max: W * 0.9, bg: PAPER, rot: -0.02 });
    if (shown) misprint(c, W, H, t - FLIP - 0.1, 1.6); grain(c, W, H, t);
  });
}
