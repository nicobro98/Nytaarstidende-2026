// Holdet deler præmien og hygger. Så går der ild i juletræet, og alle må ud ad vinduet i det røde reb.
import { TAU, clamp, lerp, prog, outCubic, inCubic, inOut, outBack, hash, stage, burst, calm } from './fx.js';
import { INK, PAPER, RED, SANS, FIELDS, tick, cutout, put, sheet, headline, ransom, grain, misprint, bits, frontPage, spinPage } from './paper.js';
import { P, R, O, cup, item, doll, room, coil, bag, cord, facade, WX } from './stik.js';

export const ILD_END = 40; // ILD_MS i quiz/worker.js skal passe hertil
const TALK = 3, CANDLE = 6.6, BLIND = 9.8, SMELL = 12.6, PANIC = 15, BAG = 17.6, SAY = 20.4, THROW = 24, JUMP = 25.2, SLIDE = 28, DOWN = 32.6, PAGE = 35, TREE = -238;
const og = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' og ' + a.at(-1) : a[0];

export function ildEvents() {
  const ev = [[0, 'whoosh', 0.6]], add = (...e) => ev.push(...e);
  [392, 392, 392, 392, 392, 392, 392, 466, 311, 349, 392].forEach((n, i) => add([0.4 + [0, 0.3, 0.6, 1.2, 1.5, 1.8, 2.4, 2.7, 3, 3.45, 3.6][i], 'tone', n * 2, 0.35, 'triangle', 0.16])); // bjælder
  add([TALK + 1.6, 'coin'], [CANDLE, 'tone', 1200, 0.8, 'sine', 0.12, 900], [CANDLE + 1.9, 'noise', 1.2, 2600, 0.35, 900], [CANDLE + 1.9, 'whoosh', 0.5]);
  for (let t = CANDLE + 2; t < SLIDE; t += 0.17) add([t, 'noise', 0.06, 1500 + 2500 * hash(t), 0.1 + 0.16 * prog(t, CANDLE, PANIC), 700]); // knitren
  for (let t = BLIND; t < SLIDE; t += 1.5) add([t, 'noise', 1.6, 260, 0.1 + 0.3 * prog(t, BLIND, PANIC), 420, 0.7]);
  for (let t = PANIC; t < SLIDE; t += 0.8) add([t, 'tone', 1050, 0.4, 'square', 0.07]); // røgalarm
  add([SMELL, 'tick', 0.6], [PANIC, 'boom'], [PANIC, 'scratch'], [BAG, 'whoosh', 0.4], [BAG + 1.1, 'coin'], [SAY + 0.2, 'chord', 196, 2.6, 0.07], [THROW + 0.3, 'whoosh', 0.8]);
  for (let i = 0; i < 4; i++) add([JUMP + i * 0.5, 'whoosh', 0.5]);
  add([SLIDE, 'tone', 1300, DOWN - SLIDE, 'sine', 0.2, 180], [SLIDE, 'noise', DOWN - SLIDE, 3200, 0.2, 900], [DOWN, 'boom'], [DOWN + 0.4, 'chord', 392, 1.6], [PAGE, 'whoosh', 0.9], [PAGE + 0.9, 'boom']);
  for (let i = 0; i < 10; i++) add([DOWN + 0.5 + i * 0.16, 'coin']); return ev;
}

// ---------- ild og gran ----------
function flame(c, t, x, y, w, h, seed = 0) { // papirflamme med fod i (x, y)
  if (h <= 1) return; const f = tick(t + hash(seed), 9), lean = (hash(f + seed) - 0.5) * w * 0.7, top = h * (0.82 + 0.32 * hash(f * 3 + seed));
  for (const [k, col] of [[1.16, '#fff'], [1, '#e2001f'], [0.7, '#ff8a1f'], [0.38, '#ffe45c']]) { const W = w * k / 2, H = k > 1 ? top + w * 0.1 : top * k; c.fillStyle = col; c.beginPath(); c.moveTo(x - W, y); c.quadraticCurveTo(x - W * 1.3, y - H * 0.45, x - W * 0.25 + lean * 0.3, y - H * 0.62); c.lineTo(x + lean, y - H); c.quadraticCurveTo(x + W * 0.5, y - H * 0.6, x + W * 0.7, y - H * 0.55); c.quadraticCurveTo(x + W * 1.25, y - H * 0.3, x + W, y); c.closePath(); c.fill(); }
}
const fir = () => cutout('ild-gran', 190, 250, 95, 240, 2.5, c => {
  R(c, -9, -30, 18, 28, '#5a3420'); R(c, -22, -12, 44, 12, RED, 3); for (const [y, w, h] of [[-26, 82, 74], [-76, 66, 68], [-122, 48, 66]]) { P(c, [-w, y, w, y, 0, y - h], '#1f7a45'); for (let i = -3; i < 4; i++) P(c, [i * w / 4 - 9, y - 1, i * w / 4 + 9, y - 1, i * w / 4, y + 10], '#1f7a45'); }
  for (const [x, y, col] of [[-48, -38, RED], [34, -46, '#ffd21f'], [-6, -56, '#8fd3f0'], [-34, -88, '#ffd21f'], [30, -94, RED], [2, -126, '#ff9ec4'], [56, -34, '#8fd3f0']]) O(c, x, y, 7, 7, col);
  c.fillStyle = '#ffd21f'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 7 : 17; c.lineTo(Math.cos(a) * q, -192 + Math.sin(a) * q); } c.fill();
}, 5);
const LIGHTS = [[-64, -34], [20, -34], [-44, -84], [44, -84], [0, -134]];
function tree(c, t, heat) { // heat 0..1: hvor meget der brænder
  c.save(); c.translate(TREE, 4); put(c, fir(), 6);
  for (const [x, y] of LIGHTS) { R(c, x - 4, y - 16, 8, 18, '#fff', 1); flame(c, t, x, y - 16, 7, 14, x); }
  if (heat > 0) for (let i = 0; i < 9; i++) { const k = clamp(heat * 2.2 - hash(i * 7) * 0.9); flame(c, t, lerp(-66, 66, hash(i * 3)) * (1 - i * 0.07), -8 - i * 17, 44, 105 * k, i * 5); } c.restore();
}
const blaze = (c, t, edge) => { for (let x = -520, i = 0; x < edge; x += 34, i++) flame(c, t, x, 18 + (i % 2) * 14, 50, clamp((edge - x) / 90) * (110 + 90 * hash(i)), i + 40); };
const smoke = (c, t, W, H, k) => { if (k <= 0) return; c.save(); for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(40,38,44,${0.34 * k})`; c.beginPath(); c.arc(((hash(i) * 1.4 + t * 0.05 * (1 + hash(i * 3))) % 1.4 - 0.2) * W, H * (0.02 + 0.2 * k * hash(i * 5)), Math.min(W, H) * (0.12 + 0.12 * hash(i * 9)), 0, TAU); c.fill(); } c.restore(); };

export function ild(canvas, f, now, onEnd) { // f: {at, crew: [{name, char}, …]}
  const crew = f.crew.map((m, i) => ({ char: m.char ?? 0, seed: 1 + i * 3 })); let ended = false;
  return stage(canvas, (c, W, H) => { const t = (now() - f.at) / 1000; if (t >= ILD_END && !ended) { ended = true; onEnd?.(); } draw(c, W, H, t, f, crew); });
}

function draw(c, W, H, t, f, crew) {
  const n = crew.length, big = Math.min(W * 0.13, H * 0.1), mid = W / 2, max = W * 0.94, pop = a => { const q = prog(t, a, a + 0.25); return q <= 0 ? 0 : lerp(1.8, 1, outBack(q)); }, bob = -5 * (tick(t, 6) % 2), who = og(f.crew.map(m => m.name));
  let z = 1, cx = 0, cy = 0;
  const cam = (x, y, w, fn) => { if (H > W) w *= 0.8; z = Math.min(W / w, H / (w * 0.66)); cx = x; cy = y; let sh = t > PANIC && t < SLIDE && !calm ? 2 : 0; for (const a of [PANIC, DOWN]) if (t > a && !calm) sh += 14 * Math.exp(-(t - a) * 6); c.save(); c.translate(mid + Math.sin(t * 91) * sh, H * 0.56 + Math.cos(t * 77) * sh); c.scale(z, z); c.translate(-x, -y); fn(); c.restore(); };
  const say = (str, wx, wy, a) => { const s = pop(a); if (!s) return; const size = Math.min(big * 0.62, W * 0.062), px = mid + (wx - cx) * z, py = H * 0.56 + (wy - cy) * z, y = Math.min(py - size * 2.9, Math.max(H * 0.19, py - size * 3.8)), x = clamp(px, W * 0.36, W * 0.64); P(c, [x - size * 0.6, y, x + size * 0.6, y, px, py - 6], '#fff'); headline(c, str, x, y, size, { max: Math.min(max, size * 17), lines: 3, font: SANS, weight: 800, bg: '#fff', scale: s }); };
  const top = (str, a, o = {}) => headline(c, str, mid, H * 0.1, big * 0.9, { max, lines: 2, rot: -0.02, bg: INK, fg: PAPER, scale: pop(a), ...o });
  const wall = (col, i = 1) => sheet(c, W, H, col, t, i), rest = crew.slice(1), half = Math.floor(n / 2), side = (i, m) => m > 1 ? lerp(56, 124, i / (m - 1)) : 70, seat = i => i < half ? -side(half - 1 - i, half) : side(i - half, n - half); // pokalen står i midten
  const sofa = (state, eyes, heat, edge = -999, o = {}) => room(c, t, crew[0], rest, { blade: false, kDraw: front => { if (!front) { tree(c, t, heat); crew.forEach((m, i) => doll(c, t, m, seat(i), (i % 2 ? 4 + bob : -1 - bob), state, { eyes })); } }, front: () => edge > -900 && blaze(c, t, edge), ...o });

  if (t < CANDLE) { // de deler og hygger
    wall(FIELDS[4]); cam(lerp(-70, -40, inOut(prog(t, 0, CANDLE))), -94, lerp(620, 500, inOut(prog(t, 0, CANDLE))), () => sofa(t > TALK ? 'cheer' : 'idle', [n > 1 ? 0.6 * Math.sin(t * 2) : 0, 0], 0));
    if (t < TALK) top('Senere samme nat …', 0.3); else say(n > 2 ? 'Vi deler lige over. Skål!' : 'Halvt til hver. Skål!', seat(n - 1), -128, TALK + 0.2);
  } else if (t < BLIND) { // ét enkelt stearinlys
    const k = prog(t, CANDLE + 1.8, BLIND - 0.2), s = Math.min(W, H) / 150 * lerp(1, 1.15, prog(t, CANDLE, BLIND)); wall(k > 0.5 ? FIELDS[2] : FIELDS[3], 3);
    c.save(); c.translate(mid, H * 0.92); c.scale(s, s); P(c, [-160, 12, 160, 12, 90, -22, -90, -22], '#fff'); P(c, [-160, 18, 160, 18, 86, -17, -86, -17], '#1f7a45'); for (let i = -7; i < 8; i++) P(c, [i * 20 - 14, 6, i * 20 + 14, 6, i * 20, 30], '#1f7a45');
    R(c, -13, -70, 26, 58, '#fff', 4); R(c, -10, -67, 20, 52, '#f6ead2', 3); R(c, -10, -67, 6, 24, '#fff', 3); R(c, -1.5, -76, 3, 10, INK); flame(c, t, 0, -72, 22, 46, 1);
    const g = inOut(prog(t, CANDLE + 0.6, CANDLE + 1.8)); c.save(); c.translate(lerp(170, 24, g), -92); for (const [q, col] of [[5, '#fff'], [0, '#1f7a45']]) for (let i = 0; i < 5; i++) P(c, [i * 26 - 8 - q, 0, i * 26 + 26 + q, -13 - q, i * 26 + 26 + q, 13 + q], col); for (let i = 0; i < 4; i++) flame(c, t, 8 + i * 24, 6, 30, 64 * clamp(k * 3 - i * 0.6), 9 + i); c.restore(); c.restore();
    top(k > 0.15 ? 'Åh nej' : 'Men et lille stearinlys …', k > 0.15 ? CANDLE + 2.3 : CANDLE + 0.2, { rot: k > 0.15 ? 0.03 : -0.02 });
  } else if (t < SMELL) { // ingen opdager det
    wall(FIELDS[4]); cam(-60, -94, 540, () => sofa('cheer', [0.7, -0.3], prog(t, BLIND, SMELL + 0.6)));
    smoke(c, t, W, H, 0.4 * prog(t, BLIND, SMELL)); top('Ingen lægger mærke til noget', BLIND + 0.2);
  } else if (t < PANIC) { // snuse …
    wall(FIELDS[2], 2); const d = t - SMELL, s = Math.min(W, H) / 94, m = crew[n - 1], shock = d > 1.6; c.save(); c.translate(mid, H * 0.56); c.scale(s, s); c.translate(0, 88); doll(c, t, m, 0, 0, shock ? 'fear' : 'idle', { eyes: d < 0.6 ? [0, 0] : [-1, shock ? -0.2 : 0.2, shock ? -1 : 0], s: 1 + 0.02 * Math.sin(t * 14) }); c.restore();
    for (let i = 0; i < 5; i++) flame(c, t, W * (i * 0.055), H * 1.02, W * 0.09, H * (0.5 - i * 0.07) * prog(d, 0.4, 1.8), i); smoke(c, t, W, H, 0.5); headline(c, shock ? 'VENT LIGE' : 'Lugter her ikke lidt brændt?', mid, H * 0.11, big * 0.95, { max, lines: 2, bg: '#fff', scale: pop(shock ? SMELL + 1.6 : SMELL + 0.1), rot: 0.02 });
  } else if (t < BAG) { // panik
    wall(FIELDS[2]); cam(lerp(-40, 30, prog(t, PANIC, BAG)), -92, 540, () => sofa('fear', [-1, 0, -1], 1, lerp(-240, -70, prog(t, PANIC, BAG)))); smoke(c, t, W, H, 0.8);
    ransom(c, 'DET BRÆNDER!', mid, H * 0.11, big * 1.4, t - PANIC, { max, rot: 0.025 * Math.sin(t * 20) });
  } else if (t < SAY) { // rygsækken redder dem
    wall(FIELDS[1], 3); const s = Math.min(W / 210, H / 225), hot = prog(t, BAG + 0.9, BAG + 1.3);
    c.save(); c.translate(mid, lerp(H * 1.5, H * 0.9, outBack(prog(t, BAG, BAG + 0.45)))); c.rotate(0.04 * Math.sin(t * 5)); c.scale(s, s); put(c, bag(), 4); coil(c, 42, -56, 1 + 0.04 * hot * Math.sin(t * 9));
    if (hot) { c.strokeStyle = RED; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 40 * hot; i++) { const a = -2 + i / 40 * TAU * 1.08; c.lineTo(42 + Math.cos(a) * (21 + i * 0.06), -56 + Math.sin(a) * (60 + i * 0.06)); } c.stroke(); } c.restore();
    for (let i = 0; i < 9; i++) flame(c, t, W * (i + 0.5) / 9, H * 1.03, W * 0.13, H * 0.16, i); top(hot ? 'I siden sidder et lille rødt reb' : 'Hurtigt! Rygsækken!', hot ? BAG + 0.9 : BAG + 0.1);
  } else if (t < SLIDE) { // replikken, rebet, og ud med hele holdet
    wall(FIELDS[2]); const th = prog(t, THROW + 0.3, THROW + 0.9), gap = Math.min(0.5, 1.8 / n), kx = 236, stand = i => kx - i * Math.min(38, 130 / Math.max(1, n - 1)), last = JUMP + (n - 1) * gap + 1.1;
    cam(WX - 70, -84, lerp(370, 340, prog(t, SAY, THROW)), () => room(c, t, crew[0], rest, { blade: false, prize: false, open: true,
      kDraw: front => { if (!front) return; for (let i = n - 1; i >= 0; i--) { const j = prog(t, JUMP + i * gap, JUMP + i * gap + 1), h = clamp(j * 2), inWin = j > 0.5, x = lerp(stand(i), WX, h), y = 4 + (i && !j ? bob * (i % 2 ? 1 : -1) * 0.6 : 0) - 56 * outCubic(h) - 30 * Math.sin(Math.PI * h) + 190 * inCubic(clamp(j * 2 - 1)); if (j >= 1) continue;
        c.save(); if (inWin) { c.beginPath(); c.rect(WX - 64, -400, 128, 352); c.clip(); }
        doll(c, t, crew[i], x, y, j > 0 ? 'cheer' : i ? 'fear' : 'hold', { eyes: i && !j ? [-1, 0, -1] : t < THROW ? [0, 0] : [1, 0.2], rot: 0.25 * Math.sin(Math.PI * j), back: () => { if (!i) item(c, bag(), -8, -16, 0.72, -0.06); if (i === 1 || n === 1) item(c, cup(), -24, -48, 0.55, -0.25); }, front: () => !i && t < THROW + 0.3 && coil(c, 31, -36, 0.62) }); c.restore(); } },
      front: () => { blaze(c, t, lerp(40, 175, prog(t, SAY, last))); if (th > 0) { const tip = [lerp(kx + 30, WX, th), -52 - 70 * Math.sin(Math.PI * th) + 3 * th]; cord(c, [[WX - 58, -20], [lerp(kx + 30, WX - 20, th), lerp(-20, -48, th)], tip], 3); if (th < 1) coil(c, ...tip, 0.62); } } })); smoke(c, t, W, H, 0.9);
    if (t < THROW) say('Man ved aldrig, hvornår man har brug for et reb', kx, -128, SAY + 0.2); else if (t > JUMP) ransom(c, 'ALLE MAND UD!', mid, H * 0.11, big * 1.3, t - JUMP, { max, rot: -0.03 });
  } else if (t < PAGE) { // ned ad facaden
    wall(INK); const nb = Math.floor(t / 0.7); for (let i = nb - 2; i <= nb; i++) burst(c, t, i * 0.7, W * hash(i * 3), H * (0.12 + 0.35 * hash(i)), { n: 40, seed: i, speed: H * 0.4, g: 120, life: 1.6, size: 7, colors: [FIELDS[i % 6], '#fff'] });
    const gap = 118, lead = lerp(-860, (n - 1) * gap, prog(t, SLIDE + 0.1, DOWN)), spread = Math.min(50, 230 / n), safe = t > DOWN;
    cam(26, Math.min(-92, lead - 60 - Math.min(1, (n - 1) / 2) * 60), lerp(380, Math.max(400, n * 50 + 180), prog(t, DOWN - 0.8, DOWN)), () => {
      facade(c, t, crew[0].char); for (let i = 0; i < 4; i++) flame(c, t, 12 + i * 19, -957, 26, 80 + 40 * hash(i), i); 
      const pts = []; for (let i = 0; i <= 30; i++) { const y = -960 + i * 31.4; pts.push([4 * Math.sin(i * 0.8 + t * 6) * (safe ? 0.3 : 1), y]); } cord(c, pts, 3.4);
      for (let i = n - 1; i >= 0; i--) { const y = Math.min(0, lead - i * gap); if (y < -930) continue; const land = clamp((lead - i * gap) / 70 + (i === n - 1 ? prog(t, DOWN, DOWN + 0.3) : 0)), sway = y < 0 ? 0.09 * Math.sin(t * 5 + i) : 0, happy = t > DOWN + 0.3;
        doll(c, t, crew[i], lerp(-26 + sway * 60, 30 + (i - (n - 1) / 2) * spread, land), y + 4 - (happy ? 20 * Math.abs(Math.sin(t * 6 + i)) : 0), happy ? 'cheer' : 'hold', { eyes: happy ? [0, -0.6] : land >= 1 ? [0, -1] : [0.4, 0.9], rot: sway, back: () => { if (!i) item(c, bag(), -8, -16, 0.72, -0.06); if ((i === 1 || n === 1) && !happy) item(c, cup(), -24, -48, 0.55, -0.25); }, front: () => happy && (i === 1 || n === 1) && item(c, cup(), 0, -124, 0.62, 0.06 * Math.sin(t * 9)) }); }
    });
    if (!safe) top('Hele holdet ned ad rebet', SLIDE + 0.2); else ransom(c, 'ALLE OVERLEVEDE!', mid, H * 0.11, big * 1.25, t - DOWN, { max, rot: -0.03, gap: 0.02 });
  } else {
    wall(FIELDS[3], 4); bits(c, t, W, H, 80);
    spinPage(c, frontPage('ild' + f.at + who, { kicker: '1. januar 2027', head: `${who} deler præmien`, sub: 'Juletræet gik op i flammer, men rebet holdt', field: FIELDS[2], photo: (c, ph) => { const s = Math.min(ph / 185, 600 / (n * 62 + 60)); c.scale(s, s); for (let i = 0; i < 9; i++) flame(c, 1, -200 + i * 50, 10, 60, 110, i); crew.forEach((o, i) => doll(c, 0, o, (i - (n - 1) / 2) * 62, 0, 'cheer', { eyes: [0, -0.5] })); item(c, cup(), 0, n % 2 ? -118 : -96, 0.55); } }), W, H, prog(t, PAGE, PAGE + 0.9), t);
  }
  for (const q of [CANDLE + 2.1, PANIC, DOWN, PAGE + 0.85]) misprint(c, W, H, t - q, 0.9); grain(c, W, H, t);
}
