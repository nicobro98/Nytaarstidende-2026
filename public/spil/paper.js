// Avisklip: alt på hjul og finale er klippet, revet og trykt papir.
import { TAU, clamp, lerp, prog, hash, outBack, outCubic, inCubic, inOut, G, wolfFront } from './fx.js';
import { wings, pitchfork } from './folk.js';
import { character, CHARS, toHead } from './chars.js';
export { CHARS };

export const INK = '#131313', PAPER = '#f4f2ec', RED = '#e2001f';
export const SERIF = 'Gloock, Georgia, serif', SANS = '"Libre Franklin", Arial, sans-serif', GOTH = 'UnifrakturCook, Georgia, serif', TYPE = '"Courier Prime", monospace';
export const FIELDS = ['#ffd21f', '#8fd3f0', '#ff8a1f', '#b9d83c', '#c7b4ff', '#ff9ec4'];
export const MAST = 'Nytårstidende';
const cache = new Map();
let held = 0; const area = v => (v?.img ?? v)?.width * (v?.img ?? v)?.height || 0;
export const memo = (key, make) => { // smider det ældste ud, så telefoner ikke løber tør for hukommelse
  let v = cache.get(key); if (v !== undefined) { cache.delete(key); cache.set(key, v); return v; }
  v = make(); cache.set(key, v); held += area(v);
  for (const [k, x] of cache) { if (held < 45e6 || k === key) break; cache.delete(k); held -= area(x); }
  return v;
};
export const fonts = Promise.all([`400 40px ${SERIF}`, `900 40px ${SANS}`, `700 40px ${GOTH}`, `700 40px ${TYPE}`].map(f => document.fonts.load(f, 'Aå').catch(() => {}))).then(() => { cache.clear(); held = 0; });
const canvas = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(w)); k.height = Math.max(1, Math.ceil(h)); return k; };
export const amp = s => s.replaceAll(' + ', ' & ');
export const tick = (t, fps = 10) => Math.floor(t * fps); // stopmotion

// ---------- raster: gør en tegning til avisfoto ----------
function newsprint(k, f = 1.12) {
  const c = k.getContext('2d'), im = c.getImageData(0, 0, k.width, k.height), d = im.data, W = k.width;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const x = i / 4 % W, y = i / 4 / W | 0, r = d[i], g = d[i + 1], b = d[i + 2], hi = Math.max(r, g, b), sat = hi - Math.min(r, g, b);
    const color = sat > 85 || r > b && hi > 150 && sat > hi * 0.17, l = clamp(((color ? hi / 255 * 0.95 : (r * 0.35 + g * 0.5 + b * 0.15) / 255) - 0.1) * 1.3);
    const dot = 0.5 + 0.25 * (Math.cos((x + y) * f) + Math.cos((x - y) * f)), k2 = clamp((l - dot) * 4 + 0.5), s = color ? 255 / hi : 0;
    d[i] = lerp(19, color ? r * s : 244, k2); d[i + 1] = lerp(19, color ? g * s : 242, k2); d[i + 2] = lerp(19, color ? b * s : 236, k2);
  }
  c.putImageData(im, 0, 0);
}
const flat = (img, col) => { const k = canvas(img.width, img.height), c = k.getContext('2d'); c.drawImage(img, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, k.width, k.height); return k; };

// Papirklip med hvid saksekant. w, h i tegningens egne enheder, (ox, oy) er nulpunktet.
export function cutout(key, w, h, ox, oy, res, draw, edge = 5, tint) { // tint: males oven på rasteret, som ellers gør mørke farver sorte
  return memo(key + '@' + res, () => {
    const a = canvas(w * res, h * res), c = a.getContext('2d', { willReadFrequently: true });
    c.save(); c.scale(res, res); c.translate(ox, oy); G.on = false; draw(c); G.on = true; c.restore();
    c.globalCompositeOperation = 'source-atop'; // lys fra venstre giver fotodybde
    const g = c.createLinearGradient(0, 0, a.width, a.height); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(0.42, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.fillRect(0, 0, a.width, a.height);
    newsprint(a); if (tint) { c.save(); c.globalCompositeOperation = 'multiply'; c.scale(res, res); c.translate(ox, oy); tint(c); c.restore(); }
    const out = canvas(a.width, a.height), o = out.getContext('2d'), white = flat(a, '#fff');
    for (let i = 0; i < 12; i++) o.drawImage(white, Math.cos(i / 12 * TAU) * edge * res, Math.sin(i / 12 * TAU) * edge * res);
    o.drawImage(a, 0, 0);
    const small = canvas(a.width / 3, a.height / 3); small.getContext('2d').drawImage(out, 0, 0, small.width, small.height); a.width = white.width = 0;
    return { img: out, shade: flat(small, '#000'), w, h, ox, oy };
  });
}
export function put(c, v, lift = 5) {
  const a = c.globalAlpha; c.globalAlpha = a * 0.28; c.drawImage(v.shade, -v.ox + lift, -v.oy + lift * 1.3, v.w, v.h);
  c.globalAlpha = a; c.drawImage(v.img, -v.ox, -v.oy, v.w, v.h);
}
const STATES = {
  idle: {}, walk: { run: 0.45 }, party: { run: 0.3, cheer: 0.8 }, near: { fear: 0.45 }, fear: { fear: 1 }, cheer: { cheer: 1 }, dead: { dead: true }, char: { char: 1, fear: 1 }, corpse: { char: 1, dead: true }, ice: { ice: 1, fear: 1 },
  hold: { fork: 0.001 }, evil: { evil: true, fork: 0.001 }, glad: { cheer: 0.4, fork: 0.001 },
  moleFear: { fear: 1, mole: true }, moleRun: { fear: 1, run: 1, mole: true }, moleCorpse: { char: 1, dead: true, mole: true }, moleCheer: { cheer: 0.6, mole: true },
};
const bucket = r => (r < 0.75 ? 0.8 : r < 1.3 ? 1.35 : 2.2);
const frame = (t, o) => tick(t + o.seed * 0.37, 7) % 2;
export const headOf = (c, t, o, state) => toHead(c, frame(t, o) * 0.23 + 0.1, o.char, { seed: o.char, ...STATES[state] });
export function folk(t, o, state, res, blind) { // blind: uden øjne, så de kan tegnes ovenpå
  const f = frame(t, o), q = bucket(res);
  return cutout(`p${o.char}${state}${f}${blind ? 'b' : ''}`, 156, 206, 78, 184, q, c => character(c, f * 0.23 + 0.1, o.char, { seed: o.char, ...STATES[state], blind }), 4);
}
// Billeder til almindelig HTML: hele figuren eller kun hovedet
const url = (key, w, h, dx, dy, state) => memo(key, () => { const v = folk(0, { char: +key.split(':')[1], seed: 0 }, state, 1.3), k = canvas(w * 1.35, h * 1.35), c = k.getContext('2d'); c.scale(1.35, 1.35); c.drawImage(v.img, dx, dy, v.w, v.h); const src = k.toDataURL('image/webp', 0.8); return { src }; }).src;
export const portrait = (i, st = 'cheer') => url(`por:${i}:${st}`, 116, 176, -20, -14, st);
export const ico = i => `<img class="ico" src="${url(`ico:${i}`, 100, 100, -28, -38, 'idle')}" alt="${CHARS[i]}">`;
export const wingCut = (open, res) => { const k = Math.round(open * 5); return cutout('wings' + k, 230, 210, 115, 160, bucket(res), c => wings(c, k / 5, 0), 4); };
export const forkCut = res => cutout('fork', 190, 56, 55, 28, bucket(res), c => pitchfork(c, 125), 4);
export const wolfCut = (jaw, res) => { const k = Math.round(jaw * 4); return cutout('front' + k, 240, 260, 120, 130, Math.min(2.6, Math.max(1, Math.round(res * 2) / 2)), c => wolfFront(c, 0, 0, k / 4), 5); };
export function wolfEyes(c, power) {
  c.fillStyle = power > 0.4 ? RED : '#ffd21f';
  for (const s of [-1, 1]) { c.beginPath(); [[20, -12], [48, -24], [42, -6], [26, -2]].forEach(([x, y], i) => (i ? c.lineTo(x * s, y) : c.moveTo(x * s, y))); c.fill(); c.fillStyle = power > 0.4 ? RED : '#ffd21f'; }
}

// ---------- ødelæg papiret ----------
const image = (c, v) => c.drawImage(v.img, -v.ox, -v.oy, v.w, v.h);
const jag = (x0, x1, n, y, amp, seed) => Array.from({ length: n + 1 }, (_, i) => [lerp(x0, x1, i / n), y + (hash(seed + i) - 0.5) * amp]);
const path = (c, pts) => pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));

export function rip(c, v, d, seed, force = 1) { // revet midt over
  const L = -v.ox, T = -v.oy, line = jag(L, L + v.w, 12, T + v.h * (0.5 + 0.12 * (hash(seed) - 0.5)), v.h * 0.09, seed), side = hash(seed + 2) > 0.5 ? 1 : -1;
  for (const half of [0, 1]) {
    c.save(); const e = outCubic(clamp(d / 0.25));
    c.translate(side * (half ? -1 : 1) * (12 * e + 170 * d * force), (half ? 6 * e + 150 * d * d : -26 * e - 260 * d * force + 420 * d * d)); c.rotate(side * (half ? -1 : 1) * (0.16 * e + d * 1.5 * force));
    c.beginPath(); path(c, line); c.lineTo(L + v.w, half ? T + v.h : T); c.lineTo(L, half ? T + v.h : T); c.closePath(); c.clip(); image(c, v); c.restore();
  }
}
export function shatter(c, v, d, seed) {
  const nx = 4, ny = 6, L = -v.ox, T = -v.oy, w = v.w / nx, h = v.h / ny;
  for (let i = 0; i < nx * ny * 2; i++) {
    const x = L + (i >> 1) % nx * w, y = T + ((i >> 1) / nx | 0) * h, cx = x + w / 2, cy = y + h / 2, a = hash(seed + i), fall = Math.min(cy + (-140 - 260 * a) * d + 760 * d * d, -4) - cy;
    c.save(); c.globalAlpha *= clamp(2.2 - d * 1.5); c.translate(cx + (cx * 5 + (a - 0.5) * 260) * d, cy + fall); c.rotate((a - 0.5) * 16 * d); c.translate(-cx, -cy);
    c.beginPath(); i % 2 ? path(c, [[x, y], [x + w, y], [x, y + h]]) : path(c, [[x + w, y], [x + w, y + h], [x, y + h]]); c.closePath(); c.clip(); image(c, v); c.restore();
  }
}
export function dust(c, v, d, seed) {
  const nx = 12, ny = 16, sw = v.img.width / nx, sh = v.img.height / ny, w = v.w / nx, h = v.h / ny;
  for (let i = 0; i < nx * ny; i++) {
    const x = i % nx, y = i / nx | 0, a = Math.max(0, d - x / nx * 0.65 - hash(seed + i) * 0.25); if (a > 0.9) continue;
    const z = 1 - a / 0.9; c.globalAlpha = z;
    c.drawImage(v.img, x * sw, y * sh, sw, sh, -v.ox + x * w + a * a * 260 * (0.5 + hash(seed + i * 3)) + w * (1 - z) / 2, -v.oy + y * h - a * 90 * hash(seed + i * 5) + Math.sin(a * 9 + i) * 7 * a, w * z, h * z);
  }
  c.globalAlpha = 1;
}
let scrap;
export function burn(c, v, d, seed) { // brænder som papir, oppefra
  const k = prog(d, 0.05, 1.15); scrap ??= canvas(1, 1); scrap.width = v.img.width; scrap.height = v.img.height; const s = scrap.getContext('2d'), W = scrap.width, H = scrap.height;
  if (k < 1) {
    const line = jag(0, W, 14, lerp(-H * 0.05, H * 1.05, k), H * 0.13, seed + tick(d, 9)); s.drawImage(v.img, 0, 0);
    s.globalCompositeOperation = 'source-atop'; s.lineJoin = 'round';
    for (const [w, col] of [[0.34, 'rgba(19,19,19,.55)'], [0.2, INK], [0.075, '#ff5a00'], [0.03, '#ffe45c']]) { s.strokeStyle = col; s.lineWidth = H * w; s.beginPath(); path(s, line); s.stroke(); }
    s.globalCompositeOperation = 'destination-out'; s.beginPath(); path(s, line); s.lineTo(W, -H); s.lineTo(0, -H); s.closePath(); s.fill();
    c.drawImage(scrap, -v.ox, -v.oy, v.w, v.h);
  }
  for (let i = 0; i < 46; i++) { // glødende flager
    const h = hash(seed + i), a = d - 0.1 - h; if (a < 0 || a > 1.3) continue;
    c.save(); c.globalAlpha = 1 - a / 1.3; c.translate((hash(seed + i * 5) - 0.5) * 80 + Math.sin(a * 6 + i) * 22, lerp(-v.oy, 0, h) - a * 120 * (0.4 + hash(seed + i * 9))); c.rotate(a * 7 + i);
    const z = 5 + 9 * hash(seed + i * 7); c.fillStyle = i % 4 ? INK : '#ff5a00'; c.beginPath(); c.moveTo(-z, 0); c.lineTo(0, -z * 0.7); c.lineTo(z * 0.8, z * 0.2); c.lineTo(-z * 0.2, z * 0.6); c.fill(); c.restore();
  }
}

// ---------- blod, trykt oven i papiret ----------
export function splash(c, x, y, r, seed, drip = 0) {
  if (r <= 0) return;
  c.save(); c.translate(x, y); c.fillStyle = RED; c.beginPath();
  const n = 22, p = i => { const a = i / n * TAU, q = r * (i % 2 ? 0.55 + 0.12 * hash(seed + i % n) : 0.75 + 0.95 * hash(seed + i % n) ** 3); return [Math.cos(a) * q, Math.sin(a) * q]; };
  for (let i = 0; i <= n; i++) { const [ax, ay] = p(i), [bx, by] = p(i + 1); i ? c.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2) : c.moveTo((ax + bx) / 2, (ay + by) / 2); } c.fill();
  for (let i = 0; i < 12; i++) { const a = hash(seed + i * 3) * TAU, q = r * (1.2 + 1.3 * hash(seed + i * 5)); c.beginPath(); c.ellipse(Math.cos(a) * q, Math.sin(a) * q, r * 0.16 * hash(seed + i * 7) + 1, r * 0.09 * hash(seed + i * 7) + 1, a, 0, TAU); c.fill(); }
  for (let i = 0; i < 4 && drip > 0; i++) { const w = r * (0.07 + 0.07 * hash(seed + i * 11)); c.beginPath(); c.roundRect((hash(seed + i * 13) - 0.5) * r, 0, w, r * 0.6 + drip * (0.4 + hash(seed + i * 17)), w / 2); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-r * 0.24, -r * 0.26, r * 0.15, r * 0.06, -0.6, 0, TAU); c.fill(); c.restore();
}
export function lensBlood(c, W, H, d, seed, n = 6) {
  if (d < 0 || d > 1.9) return;
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 1 - prog(d, 1.2, 1.9);
  for (let i = 0; i < n; i++) splash(c, hash(seed + i) * W, H * (0.28 + 0.65 * hash(seed + i * 3)), Math.min(W, H) * (0.03 + 0.1 * hash(seed + i * 5) ** 2) * outBack(prog(d, i * 0.03, i * 0.03 + 0.12)), seed * 7 + i * 40, d * H * 0.09);
  c.restore();
}

// ---------- skrift på papir ----------
function wrap(c, str, max, lines) {
  if (lines < 2 || c.measureText(str).width <= max) return [str];
  const goal = c.measureText(str).width / lines, rows = [''];
  for (const w of str.split(' ')) { const i = rows.length - 1, next = rows[i] ? rows[i] + ' ' + w : w; if (rows[i] && rows.length < lines && c.measureText(next).width > goal * 1.12) rows.push(w); else rows[i] = next; }
  return rows;
}
// Overskrift på revne papirstrimler
export function headline(c, str, x, y, size, o = {}) {
  const { max = 1e9, lines = 1, font = SERIF, weight = 400, bg = PAPER, fg = INK, rot = 0, scale = 1, seed = str.length } = o;
  if (scale <= 0.01) return;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(scale, scale); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${weight} ${size}px ${font}`;
  const rows = wrap(c, str, max - size * 0.5, lines), wide = Math.max(...rows.map(r => c.measureText(r).width)), s = Math.min(size, size * (max - size * 0.5) / wide), h = s * 1.2;
  c.font = `${weight} ${s}px ${font}`;
  const boxes = rows.map((r, i) => [r, c.measureText(r).width / 2 + s * 0.24, (i - (rows.length - 1) / 2) * h * 0.98]);
  if (bg) for (const pass of [0, 1]) boxes.forEach(([, w, yy], i) => {
    c.fillStyle = pass ? bg : 'rgba(0,0,0,.3)'; c.beginPath(); const off = pass ? 0 : s * 0.07, e = seed + i * 9, q = [];
    for (let k = 0; k <= 5; k++) q.push([w + (hash(e + k) - 0.5) * s * 0.16, yy - h / 2 + k / 5 * h]); for (let k = 5; k >= 0; k--) q.push([-w + (hash(e + k + 20) - 0.5) * s * 0.16, yy - h / 2 + k / 5 * h]);
    path(c, q.map(([a, b]) => [a + off, b + off * 1.3])); c.closePath(); c.fill();
  });
  c.fillStyle = fg; for (const [r, , yy] of boxes) c.fillText(r, 0, yy + s * 0.05); c.restore();
}
// Løsesumsbrev: hvert bogstav er sit eget klip, der smækkes på
const LETTER = [[SERIF, 400, PAPER, INK], [SANS, 900, INK, PAPER], [GOTH, 700, '#ffd21f', INK], [SANS, 900, RED, '#fff'], [TYPE, 700, '#fff', INK], [SERIF, 400, INK, PAPER], [SANS, 900, '#8fd3f0', INK]];
export function ransom(c, str, x, y, size, d, o = {}) {
  const { max = 1e9, rot = 0, gap = 0.035, seed = 3, scale = 1 } = o, n = str.length, w = Math.min(size * 0.86, max / n), s = Math.min(size, w / 0.8);
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(scale, scale); c.textAlign = 'center'; c.textBaseline = 'middle';
  [...str].forEach((ch, i) => {
    const k = prog(d, i * gap, i * gap + 0.16); if (ch === ' ' || k <= 0) return; const e = seed + i * 7 + ch.charCodeAt(0), [f0, wt, bg, fg] = o.look ?? LETTER[(i * 3 + seed) % LETTER.length], f = f0 === GOTH && ch === 'L' ? SERIF : f0, z = lerp(2.6, 1, outCubic(k)), hh = s * (1.12 + 0.16 * hash(e));
    c.save(); c.globalAlpha *= clamp(k * 3); c.translate((i - (n - 1) / 2) * w, (hash(e + 1) - 0.5) * s * 0.16); c.rotate((hash(e + 2 + tick(d, 4) * 0.13) - 0.5) * 0.26 + (1 - k) * 0.6); c.scale(z, z);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w * 0.53 + s * 0.06, -hh / 2 + s * 0.08, w * 1.06, hh); c.fillStyle = bg; c.beginPath(); path(c, [[-w * 0.55, -hh * 0.5], [w * 0.52, -hh * (0.46 + 0.06 * hash(e))], [w * 0.55, hh * 0.5], [-w * 0.52, hh * (0.45 + 0.07 * hash(e + 4))]]); c.fill();
    c.fillStyle = fg; c.font = `${wt} ${s * 0.98}px ${f}`; c.fillText(ch, 0, s * 0.06, w * 0.96); c.restore();
  }); c.restore();
}

// ---------- baggrunde ----------
const STORY = 'Holdene stirrede tomt på deres telefoner, mens musikken spillede. En kilde tæt på sofaen fortæller, at ingen havde set det komme. Værten nægter at udtale sig om sagen, men bekræfter, at der er mere i køleskabet. Eksperter kalder aftenen historisk, og flere naboer har allerede klaget. Det er endnu uklart, hvem der tager opvasken. Politiet opfordrer alle til at blive på dansegulvet, indtil situationen er under kontrol. '.repeat(9);
function columns(c, x, y, w, h, n, size) {
  c.font = `400 ${size}px ${SERIF}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = INK; const words = STORY.split(' '), cw = (w - (n - 1) * size * 1.4) / n; let i = 0;
  for (let q = 0; q < n; q++) for (let yy = y + size; yy < y + h; yy += size * 1.3) { let row = ''; while (c.measureText(row + words[i % words.length] + ' ').width < cw) row += words[i++ % words.length] + ' '; c.fillText(row, x + q * (cw + size * 1.4), yy); }
}
export function sheet(c, W, H, color, t, seed = 0) {
  c.fillStyle = color; c.fillRect(-W * 0.2, -H * 0.2, W * 1.4, H * 1.4);
  const dark = color === INK, col = memo('columns' + dark, () => { const k = canvas(760, 900), x = k.getContext('2d'); columns(x, 0, 0, 760, 900, 3, 25); return dark ? flat(k, PAPER) : k; }), S = Math.max(W, H) * 1.5;
  c.save(); c.globalAlpha = dark ? 0.09 : 0.1; c.translate(W / 2, H / 2); c.rotate(-0.16 + seed * 0.37); c.drawImage(col, -S / 2 + 30 * Math.sin(t * 0.3), -S * 0.6 - (t * 22) % (S * 0.1), S, S * 1.18); c.restore();
  const dots = memo(`dots${W | 0}x${H | 0}${dark}`, () => { const k = canvas(W, H), x = k.getContext('2d'), g = Math.max(13, W / 34); x.fillStyle = dark ? PAPER : INK; for (let j = 0; j * g < H + g; j++) for (let i = 0; i * g < W + g; i++) { const r = g * 0.68 * clamp((j * g / H - 0.45) * 1.5) ** 1.2; if (r > 0.4) { x.beginPath(); x.arc((i + j % 2 / 2) * g, j * g, r, 0, TAU); x.fill(); } } return k; });
  c.save(); c.globalAlpha = dark ? 0.1 : 0.13; c.translate(W / 2, H); const z = 1.15 + 0.05 * Math.sin(t * 2.2); c.scale(z, z); c.drawImage(dots, -W / 2, -H, W, H); c.restore();
}
// Ny side rives ind over den gamle. k 0..1
export function turn(c, W, H, from, to, k, t, seed) {
  if (k >= 1) return sheet(c, W, H, to, t, seed % 5); sheet(c, W, H, from, t, (seed + 1) % 5); if (k <= 0) return;
  const right = seed % 2, x = lerp(-W * 0.25, W * 1.3, inOut(k)), edge = jag(-H * 0.1, H * 1.1, 26, 0, W * 0.1, seed * 9).map(([a, b]) => [x + b + (a / H - 0.5) * W * 0.18, a]);
  c.save(); if (right) { c.translate(W, 0); c.scale(-1, 1); }
  c.beginPath(); path(c, edge); c.lineTo(-W, H * 1.1); c.lineTo(-W, -H * 0.1); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = W * 0.1; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = W * 0.045; c.stroke(); c.clip(); sheet(c, W, H, to, t, seed % 5); c.restore();
}
export function grain(c, W, H, t) {
  const g = memo('grain', () => { const k = canvas(256, 256), x = k.getContext('2d'), im = x.createImageData(256, 256); for (let i = 0; i < im.data.length; i += 4) { im.data[i + 3] = Math.random() ** 3 * 24; if (Math.random() > 0.5) im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; } x.putImageData(im, 0, 0); return k; });
  const f = tick(t, 10); c.save(); c.translate(-hash(f) * 256, -hash(f + 9) * 256); c.fillStyle = c.createPattern(g, 'repeat'); c.fillRect(0, 0, W + 256, H + 256); c.restore();
}
export function misprint(c, W, H, d, power = 1) { // trykpladen hopper ved hvert slag
  if (d < 0 || d > 0.4) return; const o = (1 - d / 0.4) * W * 0.03 * power;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.5 * (1 - d / 0.4); c.drawImage(c.canvas, o, -o * 0.5); c.drawImage(c.canvas, -o, o * 0.4); c.restore();
}
export function bits(c, t, W, H, n = 80) { // konfetti klippet af avisen
  const col = [PAPER, INK, ...FIELDS, '#fff'];
  for (let i = 0; i < n; i++) { const v = 130 + 230 * hash(i * 3), y = (hash(i) * H * 1.3 + t * v) % (H * 1.2) - H * 0.1, z = 7 + 13 * hash(i * 5); c.save(); c.translate(hash(i * 7) * W + Math.sin(t * 2 + i) * 26, y); c.rotate(t * 2 * (hash(i) - 0.5) + i); c.scale(1, Math.cos(t * 5 + i)); c.fillStyle = col[i % col.length]; c.fillRect(-z, -z * 0.6, z * 2, z * 1.2); if (i % 3 === 0) { c.fillStyle = 'rgba(19,19,19,.6)'; for (let q = -1; q < 2; q++) c.fillRect(-z * 0.75, q * z * 0.32 - 1, z * 1.5, 1.5); } c.restore(); }
}

// ---------- forsiden ----------
export function frontPage(key, { kicker, head, sub, field = FIELDS[0], photo }) {
  return memo('front' + key, () => {
    const k = canvas(720, 960), c = k.getContext('2d'); c.fillStyle = PAPER; c.fillRect(0, 0, 720, 960); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.font = `700 104px ${GOTH}`; c.fillText(MAST, 360, 108, 660); c.fillRect(30, 130, 660, 2); c.fillRect(30, 166, 660, 5); c.font = `800 18px ${SANS}`; c.textAlign = 'left'; c.fillText('Årgang 2026', 32, 155); c.textAlign = 'right'; c.fillText('Ekstraudgave', 688, 155); c.textAlign = 'center'; c.fillText(kicker, 360, 155, 380);
    let size = 128, rows; do { c.font = `400 ${size}px ${SERIF}`; rows = wrap(c, head, 660, 3); size -= 4; } while (size > 40 && (Math.max(...rows.map(r => c.measureText(r).width)) > 660 || rows.length * size * 1.02 > 300)); size += 4;
    let y = 176; for (const r of rows) { y += size * 0.96; c.fillText(r, 360, y, 660); } y += size * 0.3;
    if (sub) { c.font = `800 34px ${SANS}`; const lines = wrap(c, sub, 640, 2); for (const r of lines) { y += 38; c.fillText(r, 360, y, 650); } y += 20; }
    const ph = Math.max(230, 850 - y); c.fillStyle = field; c.fillRect(30, y, 660, ph); c.save(); c.beginPath(); c.rect(30, y, 660, ph); c.clip(); c.translate(360, y + ph - 16); photo?.(c, ph); c.restore();
    c.save(); c.beginPath(); c.rect(30, y + ph + 14, 660, 960); c.clip(); columns(c, 30, y + ph + 14, 660, 940 - y - ph - 14, 4, 13); c.restore(); return k;
  });
}
export function spinPage(c, page, W, H, k, wobble = 0) { // forsiden hvirvler ind som i gamle film
  if (k <= 0) return; const e = outCubic(k), h = Math.min(H * 0.86, W * 0.9 / 0.75), w = h * 0.75;
  c.save(); c.translate(W / 2, H / 2); c.rotate((1 - e) * TAU * 2.5 - 0.035 + 0.012 * Math.sin(wobble * 2)); c.scale(Math.max(0.01, e), Math.max(0.01, e)); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + w * 0.025, -h / 2 + w * 0.035, w, h); c.drawImage(page, -w / 2, -h / 2, w, h); c.restore();
}
export function scissors(c, open) {
  for (const s of [-1, 1]) { c.save(); c.rotate(s * open); c.fillStyle = '#c9ccd2'; c.beginPath(); path(c, [[-7, -12], [7, -12], [s * -2, 88]]); c.closePath(); c.fill(); c.fillStyle = '#6d727c'; c.beginPath(); path(c, [[0, -12], [s * 7, -12], [s * -2, 88]]); c.closePath(); c.fill(); c.strokeStyle = '#1b1b1b'; c.lineWidth = 11; c.beginPath(); c.ellipse(s * -15, -42, 13, 24, s * 0.35, 0, TAU); c.stroke(); c.restore(); }
  c.fillStyle = '#eee'; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill();
}
const EYES = [[-9, -92], [9, -92]];
export function eyeFire(c, d, seed, power = 1) { // flammer og lys ud af øjnene
  for (const [x, y] of EYES) for (const [w, h, col] of [[17, 54, '#ff3d00'], [11, 37, '#ff9a1f'], [5, 21, '#fff2b0']]) {
    const f = tick(d, 14), l = h * power * (0.75 + 0.5 * hash(seed + f + x)), z = w * power, lean = (x < 0 ? -9 : 9) + (hash(seed + f * 3 + x) - 0.5) * 16;
    c.beginPath(); c.moveTo(x - z / 2, y); c.quadraticCurveTo(x - z * 0.7, y - l * 0.45, x + lean, y - l); c.quadraticCurveTo(x + z * 0.8, y - l * 0.35, x + z / 2, y); c.arc(x, y, z / 2, 0, Math.PI); c.fillStyle = col; c.fill();
  }
}
export function burnEyes(c, v, d, seed) { // to brandhuller i øjnene æder resten af papiret
  const k = prog(d, 0.18, 1.0); scrap ??= canvas(1, 1); scrap.width = v.img.width; scrap.height = v.img.height; const s = scrap.getContext('2d'), z = scrap.width / v.w;
  if (k < 1) {
    s.drawImage(v.img, 0, 0); s.scale(z, z); s.translate(v.ox, v.oy); s.lineJoin = 'round';
    const holes = grow => { s.beginPath(); EYES.forEach(([x, y], e) => { const r = 4 + 150 * k * k + grow; for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, q = r * (0.82 + 0.36 * hash(seed + i % 18 + e * 40)); i ? s.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : s.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } s.closePath(); }); };
    s.globalCompositeOperation = 'source-atop'; for (const [g, col] of [[15, 'rgba(19,19,19,.55)'], [9, INK], [4, '#ff5a00'], [1.5, '#ffe45c']]) { holes(g * (0.35 + k)); s.fillStyle = col; s.fill(); }
    s.globalCompositeOperation = 'destination-out'; holes(0); s.fill(); c.drawImage(scrap, -v.ox, -v.oy, v.w, v.h);
  }
  if (d < 0.85) eyeFire(c, d, seed, prog(d, 0, 0.12) * 1.5 * (1 - prog(d, 0.55, 0.85)));
  for (let i = 0; i < 40; i++) { const h = hash(seed + i), a = d - 0.1 - h * 0.8; if (a < 0 || a > 1.2) continue; c.save(); c.globalAlpha = 1 - a / 1.2; c.translate((hash(seed + i * 5) - 0.5) * 70 + Math.sin(a * 6 + i) * 20, lerp(-90, 0, h) - a * 120 * (0.4 + hash(seed + i * 9))); c.rotate(a * 7 + i); const q = 4 + 8 * hash(seed + i * 7); c.fillStyle = i % 3 ? INK : '#ff5a00'; c.fillRect(-q / 2, -q / 2, q, q * 0.7); c.restore(); }
}
export function shades(c) { // solformørkelsesbriller af pap
  c.fillStyle = '#fff'; c.fillRect(-29, -105, 58, 24); c.fillStyle = RED; c.fillRect(-27, -103, 54, 20); c.fillStyle = INK; c.fillRect(-23, -100, 19, 14); c.fillRect(4, -100, 19, 14); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-20, -97, 6, 3); c.fillRect(7, -97, 6, 3);
}

// "2026" som fire udklippede tal: kortenes bagside og hjulets midte
export const year = (res = 2) => cutout('aar', 420, 170, 210, 85, res, c => {
  [['2', '#e2001f', '#fff', SERIF, 400, -0.07], ['0', '#fff', INK, SANS, 900, 0.05], ['2', '#ffd21f', INK, SANS, 900, -0.04], ['6', '#2f9bff', '#fff', SERIF, 400, 0.08]].forEach(([n, bg, fg, font, w, rot], i) => {
    c.save(); c.translate((i - 1.5) * 94, i % 2 ? 5 : -5); c.rotate(rot); c.fillStyle = bg; c.beginPath(); for (const [x, y] of [[-46, -64], [45, -60], [47, 62], [-44, 65]]) c.lineTo(x, y); c.closePath(); c.fill();
    c.fillStyle = fg; c.font = `${w} 124px ${font}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const m = c.measureText(n); c.fillText(n, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); c.restore();
  });
}, 6);

// Cached avispapir-tekstur (spalter, skillelinjer og let papirfiber) til holdkort, rystestjerne og avishoved
const NEWS_COPY = 'Holdene blev trukket ved årets store nytårslodtrækning. Kilder tæt på sofaen melder om højt humør og kampgejst. Eksperter kalder sammensætningen historisk og forudser hård dyst om de første 5.000 point. Værten afviser rygter om snyd og lover flere overraskelser i løbet af aftenen. '.repeat(6);
export function newsTile() {
  return memo('newsTile', () => {
    const k = canvas(520, 400), x = k.getContext('2d');
    for (let i = 0; i < 650; i++) {
      const px = hash(i * 13.1) * k.width, py = hash(i * 29.7) * k.height;
      x.fillStyle = i % 2 ? 'rgba(19,19,19,.045)' : 'rgba(110,95,70,.05)';
      x.fillRect(px, py, 1 + hash(i * 7) * 3, 1 + hash(i * 11) * 2);
    }
    const cols = 3, pad = 16, gap = 16, cw = (k.width - pad * 2 - gap * (cols - 1)) / cols;
    const words = NEWS_COPY.split(' '); let wi = 0;
    x.fillStyle = INK; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    for (let col = 0; col < cols; col++) {
      const cx0 = pad + col * (cw + gap);
      if (col > 0) { x.fillStyle = 'rgba(19,19,19,.28)'; x.fillRect(cx0 - gap / 2, 12, 1, k.height - 24); }
      x.fillStyle = INK; x.font = `700 13px ${SERIF}`;
      x.fillText(col === 0 ? 'NYTÅRSUDGAVEN 2026' : col === 1 ? 'LODTRÆKNINGEN' : 'SENESTE NYT', cx0, 24, cw);
      x.fillRect(cx0, 29, cw, 1.5);
      x.font = `400 10.5px ${SERIF}`;
      for (let yy = 44; yy < k.height - 10; yy += 13.5) {
        let row = '';
        while (x.measureText(row + words[wi % words.length] + ' ').width < cw) row += words[wi++ % words.length] + ' ';
        x.fillText(row, cx0, yy);
      }
    }
    return k;
  });
}
