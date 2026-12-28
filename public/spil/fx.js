// Fælles værktøj til hjul og finale. Alt tegnes som en ren funktion af tiden,
// så alle skærme viser det samme, også hvis en telefon falder ud og kommer tilbage.
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const outCubic = k => 1 - (1 - k) ** 3;
export const inCubic = k => k ** 3;
export const inOut = k => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
export const outBack = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
export const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const FONT = '"Arial Black", "HelveticaNeue-CondensedBlack", "Roboto Black", Impact, sans-serif';
export const GOLD = ['#ffffff', '#ff3d7f', '#4cc9ff', '#b8ff3d', '#ff7a1a'];
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function stage(canvas, draw) {
  const c = canvas.getContext('2d');
  let raf, dead = false;
  const loop = () => {
    if (dead) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), W = canvas.clientWidth, H = canvas.clientHeight;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (W && H) draw(c, W, H);
    raf = requestAnimationFrame(loop);
  };
  loop();
  return () => { dead = true; cancelAnimationFrame(raf); };
}

export function burst(c, t, t0, x, y, o = {}) {
  const { n = 60, seed = 1, speed = 500, g = 700, life = 1.8, colors = GOLD, size = 7, dir = -Math.PI / 2, spread = TAU } = o;
  const d = t - t0;
  if (d < 0 || d > life) return;
  for (let i = 0; i < n; i++) {
    const s = seed * 97 + i, a = dir + (hash(s) - 0.5) * spread, v = speed * (0.25 + 0.75 * hash(s + 0.3));
    const drag = (1 - Math.exp(-1.6 * d)) / 1.6;
    c.save();
    c.translate(x + Math.cos(a) * v * drag, y + Math.sin(a) * v * drag + g * d * d / 2);
    c.rotate(hash(s + 0.6) * TAU + d * 9 * (hash(s + 0.7) - 0.5));
    c.globalAlpha = clamp((life - d) / (life * 0.4));
    c.fillStyle = colors[i % colors.length];
    const w = size * (0.5 + hash(s + 0.9));
    if (o.wet) { c.beginPath(); c.arc(0, 0, w * 0.55, 0, TAU); c.fill(); c.restore(); continue; }
    c.fillRect(-w / 2, -w / 4 - Math.abs(Math.sin(d * 8 + i)) * w / 3, w, w * 0.4 + Math.abs(Math.sin(d * 8 + i)) * w * 0.6);
    c.restore();
  }
}

export function rain(c, t, W, H, n, colors = GOLD, seed = 5) {
  for (let i = 0; i < n; i++) {
    const v = 120 + 220 * hash(seed + i * 3), y = ((hash(seed + i) * H * 1.3 + t * v) % (H * 1.2)) - H * 0.1;
    const x = hash(seed + i * 7) * W + Math.sin(t * 2 + i) * 18;
    c.save(); c.translate(x, y); c.rotate(t * 3 + i);
    c.fillStyle = colors[i % colors.length];
    c.fillRect(-4, -4 * Math.sin(t * 6 + i), 8, 8 * Math.sin(t * 6 + i)); c.restore();
  }
}

export const G = { on: true }; // glød slås fra, når figurer laves til papirklip
export function glow(c, x, y, r, color, alpha = 1) {
  if (!G.on) return;
  c.save(); c.globalAlpha *= alpha; c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
}

// Linjer der altid passer inden for max bredde.
export function text(c, str, x, y, size, o = {}) {
  const { max = 1e9, fill = '#fff', stroke = null, rot = 0, scale = 1, lines = 1, alpha = 1 } = o;
  if (scale <= 0 || alpha <= 0) return;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(scale, scale); c.globalAlpha *= alpha;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.font = `900 ${size}px ${FONT}`;
  let rows = [str];
  if (lines > 1 && c.measureText(str).width > max) {
    rows = ['']; const goal = c.measureText(str).width / lines;
    for (const w of str.split(' ')) {
      const last = rows.length - 1, next = rows[last] ? rows[last] + ' ' + w : w;
      if (rows[last] && rows.length < lines && c.measureText(next).width > Math.max(goal * 1.15, 1)) rows.push(w); else rows[last] = next;
    }
  }
  const wide = Math.max(...rows.map(r => c.measureText(r).width)), s = Math.min(size, size * max / wide);
  c.font = `900 ${s}px ${FONT}`; c.lineWidth = s * 0.16;
  rows.forEach((r, i) => {
    const yy = (i - (rows.length - 1) / 2) * s * 1.08;
    if (stroke) { c.strokeStyle = stroke; c.strokeText(r, 0, yy); }
    c.save(); c.translate(0, yy); c.fillStyle = fill; c.fillText(r, 0, 0); c.restore();
  });
  c.restore();
}

const poly = (c, pts, fill) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); };

// ---------- 2026-figurer. Alle tegnes omkring (0,0) i en boks på ca. 200 x 200 ----------
// Ulv i profil, vender mod højre. jaw 0..1. Gabet er omkring (70, 20).
export function wolfSide(c, jaw, t) {
  const fur = '#59637a', dark = '#2d3448', light = '#8d99b3';
  // man og hals
  poly(c, [[-40, -62], [-85, -70], [-78, -48], [-125, -42], [-105, -20], [-150, 2], [-118, 18], [-150, 50], [-110, 52], [-122, 90], [-70, 72], [-30, 92], [0, 40]], dark);
  c.save(); c.translate(-18, 26); c.rotate(jaw * 0.62); // underkæbe
  poly(c, [[-18, -8], [20, 4], [92, 2], [100, 12], [84, 24], [20, 34], [-20, 26]], dark);
  poly(c, [[16, 4], [92, 2], [80, 11], [22, 13]], '#b3203a');
  for (const x of [30, 44, 58]) poly(c, [[x, 5], [x + 10, 5], [x + 5, -8]], '#fff');
  poly(c, [[74, 4], [86, 4], [83, -19]], '#fff');
  c.restore();
  c.save(); c.translate(-18, 20); c.rotate(-jaw * 0.34); c.translate(18, -20); // overhoved
  poly(c, [[-62, -30], [-58, -104], [-30, -62], [-18, -112], [6, -56], [34, -34], [88, -18], [104, -8], [100, 10], [84, 16], [0, 22], [-40, 44], [-74, 30]], fur);
  poly(c, [[-52, -44], [-54, -90], [-34, -58]], dark);
  poly(c, [[6, -56], [34, -34], [88, -18], [40, -14], [0, -30]], light);
  poly(c, [[88, -20], [108, -12], [102, 2], [90, -4]], '#0b0d14');
  poly(c, [[-40, 44], [0, 22], [-14, 4], [-60, 6]], light);
  for (const x of [22, 36, 50, 62]) poly(c, [[x, 18], [x + 10, 17], [x + 5, 30]], '#fff');
  poly(c, [[76, 16], [89, 14], [84, 42]], '#fff');
  poly(c, [[2, -30], [30, -22], [12, -14]], '#ffde3b');
  c.fillStyle = '#000'; c.fillRect(14, -26, 4, 9);
  c.restore();
  glow(c, 12, -24, 34 + 6 * Math.sin(t * 9), 'rgba(255,200,40,.55)');
}

// Ulv forfra, kantet. eyes 0..1 = hvor meget øjnene lyser.
export function wolfFront(c, eyes, t, jaw = 0) {
  const both = f => { f(1); c.save(); c.scale(-1, 1); f(); c.restore(); };
  c.save();
  if (jaw > 0) { poly(c, [[-34, 40], [34, 40], [22, 74 + jaw * 34], [-22, 74 + jaw * 34]], '#5b0d1c'); both(() => poly(c, [[14, 74 + jaw * 34], [24, 70 + jaw * 34], [21, 48 + jaw * 34]], '#fff')); }
  both(() => {
    poly(c, [[0, -52], [30, -60], [72, -118], [84, -40], [104, 4], [84, 10], [94, 44], [64, 40], [58, 74], [26, 60], [0, 30]], '#262d42');
    poly(c, [[42, -62], [68, -98], [74, -44]], '#11141f');
    poly(c, [[0, -52], [30, -60], [66, -28], [48, 0], [16, -8]], '#434d69');
    poly(c, [[66, -28], [84, 6], [48, 34], [48, 0]], '#343c55');
    poly(c, [[0, -52], [16, -8], [20, 34], [0, 40]], '#5c6887');
    poly(c, [[20, 34], [48, 0], [48, 34], [24, 60], [0, 62], [0, 40]], '#7f8bab');
    poly(c, [[0, 34], [18, 32], [10, 48], [0, 52]], '#07080d');
    if (jaw > 0) poly(c, [[18, 58], [30, 54], [25, 58 + 26 * jaw]], '#fff');
    poly(c, [[20, -12], [48, -24], [42, -6], [26, -2]], eyes > 0.02 ? `rgb(255,${200 - 120 * eyes},${60 - 50 * eyes})` : '#11141f');
  });
  if (eyes > 0.02) for (const x of [-34, 34]) glow(c, x, -11, (46 + 8 * Math.sin(t * 14)) * (0.5 + eyes), 'rgba(255,90,10,.9)', eyes);
  c.restore();
}

export function rocket(c, t) {
  for (let i = 0; i < 5; i++) poly(c, [[-16 + i * 3, 62], [16 - i * 3, 62], [Math.sin(t * 40 + i) * 7, 150 - i * 16 + Math.sin(t * 55) * 14]], ['#ff3d00', '#ff7a00', '#ffb300', '#ffe066', '#fff'][i]);
  poly(c, [[-20, 30], [-48, 72], [-20, 62]], '#9aa3b5'); poly(c, [[20, 30], [48, 72], [20, 62]], '#7b8499');
  c.beginPath(); c.moveTo(0, -100); c.quadraticCurveTo(30, -50, 22, 64); c.lineTo(-22, 64); c.quadraticCurveTo(-30, -50, 0, -100); c.fillStyle = '#eef1f7'; c.fill();
  c.beginPath(); c.moveTo(0, -100); c.quadraticCurveTo(17, -72, 21, -44); c.lineTo(-21, -44); c.quadraticCurveTo(-17, -72, 0, -100); c.fillStyle = '#111827'; c.fill();
  c.beginPath(); c.arc(0, -14, 11, 0, TAU); c.fillStyle = '#4cc9ff'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#111827'; c.stroke();
}

export function larva(c, t) {
  for (let i = 7; i >= 0; i--) {
    const x = 62 - i * 26, y = Math.sin(t * 9 - i * 0.9) * 10;
    c.strokeStyle = '#f7f0d8'; c.lineWidth = 1.6;
    for (let h = 0; h < 14; h++) { const a = h / 14 * TAU + i; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 36, y + Math.sin(a) * 36); c.stroke(); }
    c.beginPath(); c.arc(x, y, i ? 22 : 28, 0, TAU); c.fillStyle = i ? (i % 2 ? '#7a4b1d' : '#d9731a') : '#2a130a'; c.fill();
  }
  const y = Math.sin(t * 9) * 10, m = 5 + 6 * Math.abs(Math.sin(t * 12));
  for (const dy of [-10, 6]) { c.beginPath(); c.arc(72, y + dy - 4, 6, 0, TAU); c.fillStyle = '#ff2d2d'; c.fill(); }
  poly(c, [[84, y + 2 - m], [104, y + 4], [86, y + 4]], '#fff'); poly(c, [[84, y + 10 + m], [104, y + 8], [86, y + 8]], '#fff');
}

export function sun(c, t, face = '37°') {
  c.save(); c.rotate(t * 0.8);
  for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); poly(c, [[60, -13], [98 + 9 * Math.sin(t * 10 + i), 0], [60, 13]], i % 2 ? '#ff5a00' : '#ffb300'); }
  c.restore();
  c.beginPath(); c.arc(0, 0, 64, 0, TAU); c.fillStyle = '#ffd22e'; c.fill();
  text(c, face, 4, 4, 46, { fill: '#c81e00', stroke: '#fff3b0' });
}

export function eclipse(c, k, t) {
  glow(c, 0, 0, 170, 'rgba(255,240,200,.9)', 0.9);
  c.save(); c.rotate(t * 0.2);
  for (let i = 0; i < 24; i++) { c.rotate(TAU / 24); poly(c, [[60, -5], [98 + 24 * hash(i) + 6 * Math.sin(t * 5 + i), 0], [60, 5]], 'rgba(255,246,214,.65)'); }
  c.restore();
  c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.fillStyle = '#fff2c0'; c.fill();
  c.beginPath(); c.arc(lerp(150, 0, k), lerp(-60, 0, k), 65, 0, TAU); c.fillStyle = '#04030a'; c.fill();
}

export function sandworm(c, t) {
  for (let i = 7; i >= 0; i--) { c.beginPath(); c.ellipse(Math.sin(t * 5 + i * 0.6) * 5, 26 + i * 26, 62 - i, 26, 0, 0, TAU); c.fillStyle = i % 2 ? '#a5672c' : '#c98744'; c.fill(); }
  c.beginPath(); c.ellipse(0, 0, 66, 46, 0, 0, TAU); c.fillStyle = '#d99a55'; c.fill();
  c.beginPath(); c.ellipse(0, -4, 54, 36, 0, 0, TAU); c.fillStyle = '#2b0a08'; c.fill();
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; const x = Math.cos(a), y = Math.sin(a), d = 0.42 + 0.1 * Math.sin(t * 9 + i); poly(c, [[x * 54 - y * 5, y * 36 - 4 + x * 5], [x * 54 + y * 5, y * 36 - 4 - x * 5], [x * 54 * d, y * 36 * d - 4]], '#fff5dd'); }
}

export function longship(c, t) {
  c.save(); c.rotate(Math.sin(t * 4) * 0.06);
  c.fillStyle = '#5a3417'; c.fillRect(-4, -92, 8, 110);
  for (let i = 0; i < 6; i++) poly(c, [[-52 + i * 18, -84], [-34 + i * 18, -84], [-30 + i * 18, -12], [-48 + i * 18, -12]], i % 2 ? '#fff' : '#d11f33');
  c.beginPath(); c.moveTo(-104, -20); c.quadraticCurveTo(-88, 48, 0, 48); c.quadraticCurveTo(82, 48, 96, -40); c.lineTo(112, -58); c.lineTo(122, -40); c.lineTo(108, -36); c.quadraticCurveTo(98, 8, 74, 12); c.lineTo(-76, 12); c.closePath(); c.fillStyle = '#8a4f22'; c.fill();
  for (let i = 0; i < 6; i++) {
    const x = -62 + i * 24, a = Math.sin(t * 7) * 0.6;
    c.save(); c.translate(x, 20); c.rotate(a + 0.3); c.fillStyle = '#e0b070'; c.fillRect(-2, 0, 4, 58); c.restore();
    c.beginPath(); c.arc(x, 14, 10, 0, TAU); c.fillStyle = i % 2 ? '#ffd22e' : '#1c5fd4'; c.fill();
    c.beginPath(); c.arc(x, -6 + Math.sin(t * 7) * 3, 7, 0, TAU); c.fillStyle = '#f1c7a0'; c.fill();
    poly(c, [[x - 8, -9], [x - 12, -20], [x, -14], [x + 12, -20], [x + 8, -9]], '#c9ced9');
  }
  c.restore();
}

export function iceberg(c) {
  poly(c, [[-88, 96], [-70, 6], [-36, -34], [-14, -96], [22, -50], [48, -62], [86, 20], [94, 96]], '#bfeaff');
  poly(c, [[-14, -96], [22, -50], [10, 96], [-30, 96], [-20, 0]], '#eafaff');
  poly(c, [[48, -62], [86, 20], [94, 96], [40, 96], [34, 10]], '#7cc4ea');
  poly(c, [[-70, 6], [-36, -34], [-46, 96], [-88, 96]], '#94d3f2');
}

// ---------- lyd (kun på værtens computer) ----------
export class Sound {
  constructor() {
    this.ac = new (window.AudioContext || window.webkitAudioContext)();
    this.ac.resume().catch(() => {});
    this.out = this.ac.createDynamicsCompressor();
    this.vol = this.ac.createGain(); this.vol.gain.value = 0.55;
    this.out.connect(this.vol).connect(this.ac.destination);
    const len = this.ac.sampleRate * 2, buf = this.ac.createBuffer(1, len, this.ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
  }
  // events: [[sekund, navn, ...argumenter]], now = hvor langt inde i forløbet vi er
  play(events, now) {
    const base = this.ac.currentTime - now;
    for (const [t, name, ...args] of events) if (t >= now - 0.05) this[name](Math.max(base + t, this.ac.currentTime), ...args);
  }
  stop() { this.vol.gain.setTargetAtTime(0, this.ac.currentTime, 0.05); setTimeout(() => this.ac.state !== 'closed' && this.ac.close(), 400); }
  env(at, peak, len, attack = 0.005) {
    const g = this.ac.createGain();
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    g.connect(this.out); return g;
  }
  tone(at, f, len = 0.2, type = 'square', vol = 0.15, to = f, attack) {
    const o = this.ac.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(to, at + len);
    o.connect(this.env(at, vol, len, attack)); o.start(at); o.stop(at + len);
  }
  noise(at, len = 0.3, f = 1200, vol = 0.4, to = f, attack) {
    const s = this.ac.createBufferSource(), b = this.ac.createBiquadFilter(); s.buffer = this.noiseBuf; s.loop = true;
    b.type = 'bandpass'; b.Q.value = 0.8; b.frequency.setValueAtTime(f, at); b.frequency.exponentialRampToValueAtTime(to, at + len);
    s.connect(b).connect(this.env(at, vol, len, attack)); s.start(at); s.stop(at + len);
  }
  tick(at, p = 1) { this.tone(at, 1500 * p, 0.035, 'square', 0.16); this.noise(at, 0.02, 4000, 0.3); }
  kick(at, v = 0.8) { this.tone(at, 150, 0.28, 'sine', v, 38); }
  snare(at, v = 0.25) { this.noise(at, 0.12, 2200, v); }
  boom(at) { this.tone(at, 110, 1.6, 'sine', 1, 24); this.noise(at, 1.1, 900, 0.9, 80); }
  whoosh(at, len = 0.8) { this.noise(at, len, 300, 0.5, 3500, len * 0.8); }
  riser(at, len = 3) { this.noise(at, len, 250, 0.4, 6000, len * 0.95); this.tone(at, 110, len, 'sawtooth', 0.12, 880, len * 0.95); }
  howl(at) {
    for (const [d, v] of [[0, 0.3], [0.13, 0.13], [0.31, 0.07]]) {
      const o = this.ac.createOscillator(), l = this.ac.createOscillator(), lg = this.ac.createGain(); o.type = 'triangle';
      const s = at + d; o.frequency.setValueAtTime(240, s); o.frequency.exponentialRampToValueAtTime(620, s + 0.7); o.frequency.setValueAtTime(620, s + 1.6); o.frequency.exponentialRampToValueAtTime(290, s + 2.6);
      l.frequency.value = 5.5; lg.gain.value = 11; l.connect(lg).connect(o.frequency);
      o.connect(this.env(s, v, 2.7, 0.4)); o.start(s); l.start(s); o.stop(s + 2.7); l.stop(s + 2.7);
    }
  }
  scratch(at) { this.noise(at, 0.16, 700, 1, 4200); this.noise(at + 0.16, 0.24, 4200, 1, 250); this.tone(at, 900, 0.4, 'sawtooth', 0.2, 60); }
  chord(at, root = 262, len = 1.2, v = 0.1) { for (const m of [0.5, 1, 1.26, 1.5, 2]) this.tone(at, root * m, len, 'sawtooth', v); }
  coin(at) { this.tone(at, 988, 0.08, 'square', 0.12); this.tone(at + 0.08, 1319, 0.35, 'square', 0.12); }
  bass(at, f, v = 0.16) { this.tone(at, f, 0.14, 'sawtooth', v); }
}
