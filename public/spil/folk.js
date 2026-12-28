// Holdene som små mennesker, og alle måderne de kan forsvinde på.
// En person er 100 høj, står med fødderne i (0,0) og tegnes opad (negativ y).
import { TAU, clamp, lerp, prog, hash, glow, outCubic } from './fx.js';

export const KETCHUP = ['#c8101c', '#e01b24', '#9c0812', '#ff3b30'];
const limb = (c, x1, y1, x2, y2, x3, y3, w, col) => {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.stroke();
};
const tri = (c, a, col) => { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); };

function head(c, t, o, skin, line) {
  c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.fillStyle = skin; c.fill();
  tri(c, [-13, -14, 13, -14, 3, -44], o.hat); // nytårshat
  c.fillStyle = o.trim; c.beginPath(); c.arc(3, -45, 5, 0, TAU); c.fill(); c.fillRect(-14, -17, 28, 4);
  if (o.dead) {
    c.strokeStyle = line; c.lineWidth = 3;
    for (const x of [-7, 7]) { c.beginPath(); c.moveTo(x - 3, -5); c.lineTo(x + 3, 1); c.moveTo(x + 3, -5); c.lineTo(x - 3, 1); c.stroke(); }
    c.beginPath(); c.moveTo(-5, 9); c.lineTo(5, 9); c.stroke(); return;
  }
  if (o.evil) {
    tri(c, [-13, -7, -3, -2, -12, 1], '#ff2200'); tri(c, [13, -7, 3, -2, 12, 1], '#ff2200'); glow(c, 0, -2, 26, 'rgba(255,60,0,.8)');
    c.strokeStyle = line; c.lineWidth = 3; c.beginPath(); c.arc(0, 3, 8, 0.2, Math.PI - 0.2); c.stroke(); return;
  }
  const blink = Math.sin(t * 1.7 + o.seed * 9) > 0.98 ? 0.15 : 1, big = 1 + o.fear * 0.7;
  for (const x of [-7, 7]) {
    if (o.fear > 0.3) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, -3, 6.5, 0, TAU); c.fill(); }
    c.fillStyle = line; c.beginPath(); c.ellipse(x, -3, 2.6 / Math.sqrt(big), 3.2 * blink / Math.sqrt(big), 0, 0, TAU); c.fill();
  }
  c.beginPath(); if (o.fear > 0.3) c.ellipse(0, 10, 4.5, 3 + 4 * o.fear, 0, 0, TAU); else { c.arc(0, 4, 7, 0.15, Math.PI - 0.15); c.closePath(); }
  c.fillStyle = line; c.fill();
}

export function pitchfork(c, len = 120) { // skaft fra (0,0), spidser mod +x
  c.strokeStyle = '#7a4a20'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-len * 0.35, 0); c.lineTo(len * 0.55, 0); c.stroke();
  c.strokeStyle = '#dfe5ee'; c.lineWidth = 5; c.beginPath(); c.moveTo(len * 0.55, -18); c.lineTo(len * 0.55, 18); c.stroke();
  for (const y of [-18, 0, 18]) { c.beginPath(); c.moveTo(len * 0.55, y); c.lineTo(len * 0.9, y); c.stroke(); tri(c, [len * 0.88, y - 5, len, y, len * 0.88, y + 5], '#fff'); }
}

export function wings(c, open, t) {
  for (const s of [-1, 1]) {
    c.save(); c.translate(0, -56); c.scale(s, 1); c.rotate(-0.25 * open + 0.16 * Math.sin(t * 6) * open);
    for (let i = 0; i < 8; i++) {
      const a = lerp(1.35, -0.75 + i * 0.26, open), l = (92 - i * 6) * (0.35 + 0.65 * open);
      c.save(); c.rotate(a); tri(c, [0, -6, l * 0.6, -12, l, 0, l * 0.6, 9, 0, 6], i % 2 ? '#0d0a12' : '#2a2233');
      c.strokeStyle = 'rgba(255,90,20,.75)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(l * 0.25, 0); c.lineTo(l * 0.95, 0); c.stroke(); c.restore();
    }
    c.restore();
  }
}

export function person(c, t, o) {
  o = { seed: 0, color: '#4cc9ff', fear: 0, run: 0, cheer: 0, char: 0, ice: 0, wings: 0, fork: 0, dead: false, evil: false, ...o };
  const burnt = o.char > 0.5, skin = burnt ? '#1c1614' : o.ice ? '#bdeaff' : o.skin ?? '#ffcf5c', line = burnt ? '#ff6a1a' : '#1b1320';
  const shirt = burnt ? '#0f0b0a' : o.ice ? '#8fd6f7' : o.color, legs = burnt ? '#0a0706' : o.ice ? '#6fbfe6' : '#2b2f45';
  o.hat = burnt ? '#120d0b' : o.ice ? '#d8f4ff' : o.hatCol ?? `hsl(${Math.floor(hash(o.seed + 3) * 360)} 90% 60%)`; o.trim = burnt ? '#2b1d17' : '#fff';
  const ph = t * (o.run ? 16 : 3) + o.seed * 5, stride = o.run * 20 * Math.sin(ph), shiver = o.fear * Math.sin(t * 55 + o.seed) * 1.6;
  const bob = o.dead || o.ice ? 0 : Math.abs(Math.sin(t * (4 + o.cheer * 5) + o.seed * 4)) * (2 + 13 * o.cheer);
  c.save(); c.translate(shiver, -bob);
  limb(c, -6, -34, -8 + stride * 0.5, -17, -9 + stride, 0, 9, legs); limb(c, 6, -34, 8 - stride * 0.5, -17, 9 - stride, 0, 9, legs);
  c.beginPath(); c.roundRect(-15, -66, 30, 36, 11); c.fillStyle = shirt; c.fill();
  const up = Math.max(o.cheer, o.fear), wave = Math.sin(t * 11 + o.seed * 7) * 7 * up;
  const arm = s => limb(c, s * 13, -58, s * lerp(23, 27, up), lerp(-46, -70, up), s * lerp(20, 21, up) + wave, lerp(-33, -93, up), 8, skin);
  arm(-1);
  if (o.fork > 0) { c.save(); c.translate(24, -52); c.rotate(o.forkAngle ?? -1.25); pitchfork(c, 125 * o.fork); c.restore(); limb(c, 13, -58, 20, -50, 26, -53, 8, skin); } else arm(1);
  c.save(); c.translate(0, -82); if (!o.dead) c.rotate(0.07 * Math.sin(ph)); head(c, t, o, skin, line); c.restore();
  if (o.wings > 0) { // knækket glorie
    c.save(); c.translate(6, -139); c.rotate(0.3); c.globalAlpha *= o.wings * (Math.sin(t * 23) > -0.7 ? 1 : 0.3);
    c.strokeStyle = '#ffd84a'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 23, 7, 0, 0.5, TAU - 0.35); c.stroke(); c.restore(); glow(c, 6, -139, 40, 'rgba(255,190,50,.6)', o.wings);
  }
  c.restore();
}

// ---------- undergang. d = sekunder efter træfferen ----------
export function perish(c, t, d, kind, o) {
  const s = o.seed * 31 + 7;
  if (kind === 'ash' || kind === 'dust') { // brænder op fra hatten / blæser væk fra siden
    const k = prog(d, 0.15, 1.05), ash = kind === 'ash';
    if (k < 1) {
      c.save(); c.beginPath(); ash ? c.rect(-90, lerp(-150, 4, k), 180, 200) : c.rect(lerp(-50, 50, k), -170, 200, 200); c.clip();
      person(c, t, { ...o, fear: 1, char: ash && d > 0.12 ? 1 : 0 }); c.restore();
      if (ash) for (let i = 0; i < 9; i++) { // flammer langs brandlinjen
        const x = -28 + i * 7, y = lerp(-140, 0, k), f = 18 + 16 * Math.abs(Math.sin(t * 19 + i * 2));
        tri(c, [x - 7, y + 5, x + 7, y + 5, x + Math.sin(t * 24 + i) * 5, y - f], ['#ff3d00', '#ff9a1f', '#ffe066'][i % 3]);
      }
    }
    for (let i = 0; i < 80; i++) { // flager
      const h = hash(s + i), born = 0.15 + 0.9 * h, a = d - born; if (a < 0 || a > 1.2) continue;
      const y0 = ash ? lerp(-140, 0, h) : -130 * hash(s + i * 3), x0 = ash ? (hash(s + i * 5) - 0.5) * 50 : lerp(-40, 40, h);
      c.globalAlpha = 1 - a / 1.2; const z = 3 + 5 * hash(s + i * 7);
      c.fillStyle = ash ? ['#1a1412', '#4a403c', '#8a807b', '#ff6a1a'][i % 4] : [o.color, '#fff2c0', '#5b4a78', '#ffcf5c'][i % 4];
      c.fillRect(x0 + a * (ash ? 26 : 130) * (0.4 + hash(s + i * 9)) + 9 * Math.sin(a * 7 + i), y0 - a * (ash ? 70 : 34) * hash(s + i * 11), z, z);
    }
    c.globalAlpha = 1;
    if (ash && d > 0.6) { c.fillStyle = '#3a322f'; c.beginPath(); c.ellipse(0, 0, 26 * prog(d, 0.6, 1.1), 9 * prog(d, 0.6, 1.1), 0, Math.PI, TAU); c.fill(); }
    return;
  }
  if (kind === 'ice') {
    if (d < 0.12) return person(c, t, { ...o, ice: 1, fear: 1 });
    const a = d - 0.12;
    for (let i = 0; i < 34; i++) {
      const vx = (hash(s + i) - 0.5) * 420, vy = -80 - 330 * hash(s + i * 3), x = (hash(s + i * 5) - 0.5) * 40 + vx * a, y = Math.min(0, -100 * hash(s + i * 7) + vy * a + 620 * a * a), z = 5 + 11 * hash(s + i * 9);
      c.save(); c.translate(x, y); c.rotate(i + (y < 0 ? a * 9 : 0)); c.globalAlpha = clamp(2 - a * 1.2); tri(c, [-z, z * 0.6, z, z * 0.3, 0, -z], ['#eafaff', '#8fd6f7', '#5fb4e0', o.color][i % 4]); c.restore();
    }
    return;
  }
  // 'splat': ketchup og løsdele
  stain(c, 0, 0, 44 * outCubic(prog(d, 0, 0.35)), s);
  for (let i = 0; i < 46; i++) {
    const vx = (hash(s + i) - 0.5) * 560, vy = -120 - 480 * hash(s + i * 3), y = -55 + vy * d + 760 * d * d; if (y > 4) continue;
    c.fillStyle = KETCHUP[i % 4]; c.beginPath(); c.ellipse(vx * d, y, 3 + 6 * hash(s + i * 7), 4 + 9 * hash(s + i * 9), Math.atan2(vy + 1520 * d, vx) + Math.PI / 2, 0, TAU); c.fill();
  }
  const fly = (i, vx, vy, y0, fn) => { const y = Math.min(-8, y0 + vy * d + 760 * d * d); c.save(); c.translate(vx * d, y); c.rotate(y < -8 ? d * vx * 0.06 : i); fn(); c.restore(); };
  const side = hash(s) > 0.5 ? 1 : -1, look = { ...o, hat: `hsl(${Math.floor(hash(o.seed + 3) * 360)} 90% 60%)`, trim: '#fff', dead: true };
  fly(1, 110 * side, -470, -82, () => head(c, t, look, '#ffcf5c', '#1b1320'));
  fly(2, -150 * side, -330, -50, () => limb(c, -12, 0, 0, 4, 12, 0, 8, '#ffcf5c'));
  fly(3, 190 * side, -260, -20, () => limb(c, -14, 0, 0, -3, 14, 0, 9, '#2b2f45'));
  fly(4, -60 * side, -240, -50, () => { c.fillStyle = o.color; c.beginPath(); c.roundRect(-15, -12, 30, 24, 9); c.fill(); });
}

export function stain(c, x, y, r, s) {
  if (r <= 0) return;
  c.fillStyle = '#a50a15'; c.beginPath(); c.ellipse(x, y, r, r * 0.26, 0, 0, TAU); c.fill();
  for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(x + (hash(s + i) - 0.5) * r * 3, y + (hash(s + i * 3) - 0.5) * r * 0.7, r * 0.16 * (0.4 + hash(s + i * 5)), r * 0.07, 0, 0, TAU); c.fill(); }
}

// Ketchup på "kameralinsen", som løber ned
export function lens(c, W, H, d, seed, n = 9) {
  if (d < 0 || d > 2) return;
  c.save(); c.globalAlpha = 0.9 * (1 - prog(d, 1.1, 2));
  for (let i = 0; i < n; i++) {
    const x = hash(seed + i) * W, y = H * (0.3 + 0.6 * hash(seed + i * 3)), r = Math.min(W, H) * (0.012 + 0.035 * hash(seed + i * 5)) * outCubic(prog(d, 0, 0.12));
    c.fillStyle = KETCHUP[i % 3]; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.beginPath(); c.roundRect(x - r * 0.28, y, r * 0.56, r + d * H * 0.07 * hash(seed + i * 7), r * 0.28); c.fill();
    for (let j = 0; j < 4; j++) { const a = hash(seed + i * 9 + j) * TAU; c.beginPath(); c.arc(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6, r * 0.22, 0, TAU); c.fill(); }
  }
  c.restore();
}

export function laser(c, x1, y1, x2, y2, w, t) {
  c.save(); c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
  for (const [k, col] of [[4, 'rgba(255,0,20,.22)'], [2.2, 'rgba(255,30,20,.6)'], [0.8, '#fff']]) { c.strokeStyle = col; c.lineWidth = w * k * (0.85 + 0.15 * Math.sin(t * 60)); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  c.restore(); glow(c, x2, y2, w * 9, 'rgba(255,120,20,.9)');
}
