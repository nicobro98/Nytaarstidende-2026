// Muldvarpen slap fri! Den graver sig ned i sandet og bryder op igen i fuld Dune-stil
// med Jensen Huang ridende på sandormen og Sam Altman ridende på kæmpemuldvarpen!
import { TAU, lerp, prog, outCubic, inCubic, inOut, outBack, hash, stage, burst, calm } from './fx.js';
import { INK, PAPER, RED, SANS, tick, cutout, put, sheet, headline, grain, misprint, bits, frontPage, spinPage } from './paper.js';
import { P, R, O, doll } from './stik.js';
import { CHARS } from './chars.js';

export const SANDORM_END = 16;
const JENSEN = Math.max(0, CHARS.indexOf('Jensen Huang'));
const SAM = Math.max(0, CHARS.indexOf('Sam Altman'));
const T = { DIG: 2.2, RUMBLE: 3.4, ERUPT: 5.8, RIDE: 7.4, PAGE: 11.8, END: SANDORM_END };

export function sandormEvents() {
  const ev = [
    [0, 'whoosh', 0.5], [0.25, 'boom'],
    // Muldvarpen graver sig ned i sandet
    [T.DIG, 'whoosh', 0.55], [T.DIG + 0.15, 'noise', 0.9, 520, 0.7, 160],
    // Dune-rumlen under ørkenen
    [T.RUMBLE, 'noise', T.ERUPT - T.RUMBLE, 110, 0.75, 240, 1],
    [T.RUMBLE, 'tone', 55, T.ERUPT - T.RUMBLE, 'sawtooth', 0.28, 92],
    [T.RUMBLE + 0.4, 'riser', T.ERUPT - T.RUMBLE - 0.4],
    // Shai-Hulud + kæmpemuldvarpen bryder op af sandet!
    [T.ERUPT, 'boom'], [T.ERUPT + 0.06, 'noise', 1.2, 900, 1, 120], [T.ERUPT + 0.1, 'chord', 146.8, 2.2, 0.18],
    [T.ERUPT + 0.45, 'boom'],
    // Episk Dune-ridt over klitterne
    [T.RIDE, 'chord', 220, 2.2, 0.14], [T.RIDE + 1.4, 'chord', 293.7, 2.4, 0.14],
    [T.RIDE + 0.3, 'noise', 3.6, 360, 0.35, 240],
    // Ekstraudgave + bunde-fanfare
    [T.PAGE, 'whoosh', 0.9], [T.PAGE + 0.85, 'boom'], [T.PAGE + 1.0, 'howl'],
  ];
  for (let i = 0; i < 6; i++) ev.push([T.RIDE + 0.5 + i * 0.55, 'kick', 0.8]);
  return ev;
}

// ---------- Kæmpe Dune-sandorm (Shai-Hulud) ----------
const bigWorm = () => cutout('dune-sandworm', 420, 260, 210, 190, 2, c => {
  // Bølget, segmenteret ormekrop fra venstre mod højre
  for (let i = 0; i < 11; i++) {
    const x = -165 + i * 28, y = -28 - Math.sin(i * 0.52) * 28 - i * 3.5;
    const rx = 34 + (i > 7 ? (i - 7) * 5 : 0), ry = 46 + (i > 7 ? (i - 7) * 4 : 0);
    O(c, x, y, rx, ry, i % 2 ? '#b57635' : '#d59a55');
    O(c, x + 5, y, rx - 6, ry - 6, i % 2 ? '#9c6228' : '#c78946');
  }
  // Kæmpe åben mund med ring af hvide tænder (til højre)
  const mx = 136, my = -64;
  O(c, mx, my, 48, 56, '#9c6228');
  O(c, mx + 4, my, 38, 46, '#4a1420');
  O(c, mx + 8, my, 24, 30, '#24070d');
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU, cx = Math.cos(a), sy = Math.sin(a);
    P(c, [mx + 4 + cx * 37 - sy * 4, my + sy * 45 + cx * 4, mx + 4 + cx * 37 + sy * 4, my + sy * 45 - cx * 4, mx + 6 + cx * 19, my + sy * 24], '#fff');
  }
  // Marker-kroge / tømmer på ryggen til rytteren
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(20, -108); c.lineTo(108, -112); c.stroke();
}, 6);

// ---------- Kæmpe spion-muldvarp ----------
const bigMole = () => cutout('dune-giant-mole', 360, 260, 180, 200, 2, c => {
  // Hale bagpå
  c.strokeStyle = '#d98c8c'; c.lineWidth = 14; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-115, -42); c.quadraticCurveTo(-152, -32, -162, -62); c.stroke();
  O(c, -162, -62, 8, 8, '#f0a5a5');
  // Kæmpe pels-krop
  O(c, -16, -64, 114, 72, '#4e392d');
  O(c, 8, -50, 74, 46, '#7c5d4b');
  // Ører
  O(c, 32, -130, 22, 22, '#4e392d'); O(c, 32, -130, 12, 12, '#f09b9b');
  // Spion-fedora
  O(c, 74, -132, 54, 11, INK);
  P(c, [38, -132, 48, -166, 98, -166, 110, -132], '#1e2228');
  R(c, 43, -142, 62, 9, '#ffd21f');
  // Solbriller
  R(c, 64, -116, 28, 16, INK, 4); R(c, 98, -116, 28, 16, INK, 4);
  R(c, 92, -110, 6, 4, INK);
  R(c, 70, -112, 12, 3, '#fff'); R(c, 104, -112, 12, 3, '#fff');
  // Lyserød snude, fortænder & knurhår
  O(c, 128, -90, 22, 15, '#f09b9b');
  O(c, 144, -92, 9, 8, '#e25d76');
  R(c, 96, -74, 24, 18, INK, 3);
  R(c, 98, -72, 9, 15, '#fff', 2); R(c, 109, -72, 9, 15, '#fff', 2);
  // Store lyserøde gravekløer foran & bagpå
  for (const [x, y] of [[78, -16], [-64, -12]]) {
    for (const dy of [-8, 0, 8]) { c.strokeStyle = '#f6e7d4'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 14, y + dy * 0.6); c.lineTo(x + 34, y + dy); c.stroke(); }
    O(c, x, y, 22, 16, '#f09b9b');
  }
}, 6);

// Lille muldvarp der graver sig ned i starten
const smallMole = () => cutout('small-dig-mole', 180, 170, 90, 150, 2, c => {
  O(c, 0, -56, 44, 48, '#4e392d');
  O(c, 6, -48, 26, 30, '#7c5d4b');
  O(c, 0, -104, 40, 8, INK);
  P(c, [-26, -104, -18, -130, 18, -130, 26, -104], '#1e2228');
  R(c, -22, -112, 44, 7, '#ffd21f');
  R(c, -20, -90, 18, 11, INK, 3); R(c, 4, -90, 18, 11, INK, 3);
  O(c, 0, -72, 12, 8, '#f09b9b'); O(c, 0, -74, 6, 5, '#e25d76');
  R(c, -8, -62, 16, 10, INK, 2); R(c, -6, -61, 5, 8, '#fff'); R(c, 1, -61, 5, 8, '#fff');
  for (const s of [-1, 1]) O(c, s * 40, -46, 13, 10, '#f09b9b');
}, 4);

function dunes(c, shift = 0) {
  // Arrakis ørkenklitter i flere lag
  const wave = (y, amp, freq, col, off) => {
    c.fillStyle = col; c.beginPath(); c.moveTo(-2200, 1200);
    for (let x = -2200; x <= 2200; x += 80) c.lineTo(x, y + Math.sin((x + shift * off) * freq) * amp);
    c.lineTo(2200, 1200); c.closePath(); c.fill();
  };
  wave(-56, 26, 0.004, '#d98a3c', 0.35);
  wave(-16, 22, 0.0055, '#e8a852', 0.65);
  wave(24, 18, 0.007, '#f2c16b', 1.0);
}

function sandSpray(c, t, x, y, seed = 1) {
  const f = tick(t, 16);
  for (let i = 0; i < 14; i++) {
    const a = -Math.PI * (0.1 + 0.8 * hash(i * 5 + f + seed));
    const r = 24 + 80 * hash(i * 9 + f + seed);
    O(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.65, 8 + 9 * hash(i + seed), 6 + 6 * hash(i * 3), i % 3 ? '#f4d084' : '#c97e32');
  }
}

export function sandorm(canvas, f, now, onEnd) {
  const accusers = (f.accusers?.length ? f.accusers : []).slice(0, 4).map((m, i) => ({ char: m.char ?? 0, seed: (f.seed || 11) + i * 3 }));
  const jensen = { char: JENSEN, seed: 42 };
  const sam = { char: SAM, seed: 77 };
  let ended = false, vib = false;
  return stage(canvas, (c, W, H) => {
    const t = (now() - f.at) / 1000;
    if (t >= T.END && !ended) { ended = true; onEnd?.(); }
    if (t > T.ERUPT && !vib) { vib = true; if (t < T.ERUPT + 0.7) try { navigator.vibrate?.([250, 60, 300]); } catch {} }
    draw(c, W, H, t, f, accusers, jensen, sam);
  });
}

function draw(c, W, H, t, f, accusers, jensen, sam) {
  const big = Math.min(W * 0.12, H * 0.095), mid = W / 2, max = W * 0.94;
  const pop = x => { const q = prog(t, x, x + 0.25); return q <= 0 ? 0 : lerp(1.75, 1, outBack(q)); };
  const cam = (x, y, w, fn) => {
    if (H > W) w *= 0.88;
    const z = Math.min(W / w, H / (w * 0.6));
    let sh = 0;
    if (t >= T.RUMBLE && t < T.ERUPT && !calm) sh += 9 * prog(t, T.RUMBLE, T.ERUPT);
    for (const q of [T.ERUPT, T.ERUPT + 0.45]) if (t > q && !calm) sh += 28 * Math.exp(-(t - q) * 4.5);
    c.save(); c.translate(mid + Math.sin(t * 95) * sh, H * 0.62 + Math.cos(t * 81) * sh); c.scale(z, z); c.translate(-x, -y); fn(); c.restore();
  };
  const top = (s, at, o = {}) => headline(c, s, mid, H * 0.11, big * 0.85, { max, lines: 2, rot: -0.02, bg: INK, fg: PAPER, scale: pop(at), ...o });

  if (t < T.RUMBLE) {
    // 1. Muldvarpen griner og graver sig ned i sandet!
    sheet(c, W, H, '#f0b65a', t, 1);
    const dig = inCubic(prog(t, T.DIG, T.RUMBLE));
    cam(0, -64, 520, () => {
      dunes(c, 0);
      // Anklagerne står forvirrede til venstre
      accusers.forEach((o, i) => doll(c, t, o, -165 + i * 52, 18, 'near', { eyes: [1, 0] }));
      // Sandhul + muldvarpen der dykker ned i sandet!
      const mx = 115, my = lerp(18, 175, dig);
      c.save(); c.beginPath(); c.rect(-400, -400, 900, 428); c.clip();
      c.save(); c.translate(mx, my); c.rotate(dig * 0.55); put(c, smallMole(), 5); c.restore();
      c.restore();
      O(c, mx, 26, 62, 16, '#7a481a');
      if (dig > 0.05) sandSpray(c, t, mx, 18, 3);
    });
    top(t < T.DIG ? 'FORKERT! MULDVARPEN SLAP FRI!' : 'DEN GRAVER SIG NED I SANDET!', t < T.DIG ? 0.15 : T.DIG, { bg: t < T.DIG ? RED : INK, fg: '#ffd21f' });
  } else if (t < T.ERUPT) {
    // 2. Dune-rumlen under ørkenen
    const p = prog(t, T.RUMBLE, T.ERUPT);
    sheet(c, W, H, '#d97a29', t, 2);
    cam(0, -54, lerp(560, 460, p), () => {
      dunes(c, t * 40);
      // To enorme sandbølger der nærmer sig midten!
      const x1 = lerp(-360, -70, inOut(p)), x2 = lerp(360, 95, inOut(p));
      for (const [x, s] of [[x1, 1], [x2, 2]]) {
        O(c, x, 18, 72 + 28 * p, 26 + 18 * p, '#c97e32');
        sandSpray(c, t, x, 10, s * 9);
      }
    });
    top('NOGET RØRER SIG UNDER SANDET …', T.RUMBLE + 0.15, { bg: INK, fg: '#ffd21f' });
  } else if (t < T.PAGE) {
    // 3. Kæmpe sandorm (med Jensen Huang!) + kæmpemuldvarp (med Sam Altman!) bryder op og rider gennem ørkenen!
    const erupt = outCubic(prog(t, T.ERUPT, T.RIDE));
    const ride = prog(t, T.RIDE, T.PAGE);
    sheet(c, W, H, t < T.ERUPT + 0.2 ? '#fff' : '#e8963c', t, 3);
    const drift = lerp(0, 120, ride);
    const bob1 = Math.sin(t * 7) * 14, bob2 = Math.cos(t * 8.5) * 12;

    cam(0, -90, 680, () => {
      dunes(c, t * 240);
      // Venstre/bagest: Sandormen med Jensen Huang ridende ovenpå!
      const wx = lerp(-155, -95, erupt) + drift * 0.4;
      const wy = lerp(220, -18, erupt) + bob1;
      c.save(); c.translate(wx, wy); c.rotate(lerp(-0.45, -0.06, erupt) + Math.sin(t * 5) * 0.04);
      put(c, bigWorm(), 8);
      // Tømmer + Jensen Huang stående ovenpå sandormen!
      c.strokeStyle = '#ffd21f'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(4, -142); c.lineTo(106, -110); c.stroke();
      doll(c, t, jensen, -12, -104, 'cheer', { eyes: [1, -0.2] });
      c.restore();

      // Højre/forrest: Kæmpemuldvarpen med Sam Altman ridende ovenpå!
      const mx = lerp(165, 125, erupt) + drift * 0.55;
      const my = lerp(240, 16, erupt) + bob2;
      c.save(); c.translate(mx, my); c.rotate(lerp(-0.35, -0.04, erupt) + Math.cos(t * 6) * 0.04);
      put(c, bigMole(), 8);
      // Tømmer + Sam Altman ridende ovenpå muldvarpen!
      c.strokeStyle = '#ffd21f'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-2, -158); c.lineTo(84, -124); c.stroke();
      doll(c, t, sam, -20, -126, 'cheer', { eyes: [1, -0.2] });
      c.restore();

      // Flyvende sandskyer ved udbruddet og under ridtet
      sandSpray(c, t, wx + 40, 24, 15);
      sandSpray(c, t, mx - 20, 32, 27);
    });

    // Krydderi- og sand-eksplosion!
    burst(c, t, T.ERUPT, mid, H * 0.65, { n: 85, seed: 19, speed: H * 0.9, g: 460, life: 2.2, size: 12, colors: ['#ffd21f', '#e8963c', '#f4d084', '#c97e32', '#fff'] });
    top(t < T.RIDE ? 'MULDVARPEN LEVER!' : 'JENSEN & SAM RIDER VIDERE!', t < T.RIDE ? T.ERUPT + 0.1 : T.RIDE + 0.1, { bg: INK, fg: '#ffd21f' });
    if (t > T.RIDE + 0.4) headline(c, 'ANKLAGERNE BUNDER!', mid, H * 0.87, big * 0.72, { max, bg: RED, fg: '#fff', scale: pop(T.RIDE + 0.4), rot: 0.025 });
  } else {
    // 4. Ekstraudgave: Arrakis Special
    sheet(c, W, H, '#f0b65a', t, 4);
    bits(c, t * 0.5, W, H, 28);
    const pg = frontPage('sandorm-' + (f.seed || 11), {
      kicker: 'ARRAKIS SPECIAL',
      head: 'MULDVARPEN SLAP FRI!',
      sub: `${f.reason || 'Flertallet gættede forkert!'} Anklagerne bunder!`,
      field: '#e8963c',
      photo: (pc) => {
        pc.save(); pc.scale(0.84, 0.84);
        pc.save(); pc.translate(-145, -10); pc.rotate(-0.08); put(pc, bigWorm(), 6); doll(pc, 0, jensen, -12, -104, 'cheer'); pc.restore();
        pc.save(); pc.translate(155, 14); pc.rotate(-0.04); put(pc, bigMole(), 6); doll(pc, 0, sam, -20, -126, 'cheer'); pc.restore();
        pc.restore();
      },
    });
    spinPage(c, pg, W, H, prog(t, T.PAGE, T.PAGE + 0.9), t);
  }

  grain(c, W, H);
  misprint(c, W, H, t);
}
