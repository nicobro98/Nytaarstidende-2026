// Holdet deler præmien og hygger. Så ruller Krudtminister Frede en enorm rød/guld nytårsraket ind, og hele holdet flyver afsted!
import { TAU, clamp, lerp, prog, outCubic, inCubic, inOut, outBack, hash, stage, burst, calm } from './fx.js';
import { INK, PAPER, RED, SANS, FIELDS, tick, put, sheet, headline, ransom, grain, misprint, bits, frontPage, spinPage } from './paper.js';
import { P, O, cup, item, doll, room, facade, WX } from './stik.js';
import { drawFrede, giantRocket, jetFlames } from './frede.js';

export const ILD_END = 52; // ILD_MS i quiz/worker.js skal passe hertil
const TALK = 3.8, ENTER = 8.4, LINE2 = 13.6, LIGHT = 19.2, BOOM = 23.6, LAUNCH = 27.2, SKY = 33.4, CELEBRATE = 39.8, PAGE = 45.2;
const og = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' og ' + a.at(-1) : a[0];

export function ildEvents() {
  const ev = [[0, 'whoosh', 0.6]], add = (...e) => ev.push(...e);
  [392, 392, 392, 392, 392, 392, 392, 466, 311, 349, 392].forEach((n, i) => add([0.4 + [0, 0.3, 0.6, 1.2, 1.5, 1.8, 2.4, 2.7, 3, 3.45, 3.6][i], 'tone', n * 2, 0.35, 'triangle', 0.14]));
  add([TALK + 1.2, 'coin'], [ENTER, 'whoosh', 0.7], [ENTER + 0.6, 'boom'], [LINE2, 'tick', 0.7]);
  add([LIGHT, 'tick', 0.8], [LIGHT + 0.5, 'noise', 2.4, 3200, 0.28, 1200]); // lunte hvisler
  add([BOOM, 'boom'], [BOOM, 'scratch'], [BOOM + 0.15, 'noise', 0.9, 1800, 0.6, 400]);
  add([LAUNCH, 'boom'], [LAUNCH, 'whoosh', 0.9], [LAUNCH + 0.2, 'tone', 240, 4.5, 'sawtooth', 0.18, 980], [LAUNCH + 0.2, 'noise', 4.5, 2200, 0.34, 700]);
  add([SKY, 'boom'], [SKY + 0.15, 'whoosh', 0.9]);
  for (let t = SKY + 0.4; t < PAGE; t += 0.55) {
    add([t, 'tone', 700 + 500 * hash(t * 7), 0.28, 'sine', 0.12, 1900]);
    add([t + 0.22, 'boom']);
    add([t + 0.24, 'noise', 0.22, 2600, 0.25, 800]);
  }
  add([CELEBRATE, 'chord', 392, 1.8], [CELEBRATE + 0.6, 'chord', 523, 1.8], [PAGE, 'whoosh', 0.9], [PAGE + 0.9, 'boom']);
  for (let i = 0; i < 10; i++) add([CELEBRATE + 0.3 + i * 0.16, 'coin']);
  return ev;
}

const smoke = (c, t, W, H, k) => {
  if (k <= 0) return;
  c.save();
  for (let i = 0; i < 14; i++) {
    c.fillStyle = `rgba(40,38,44,${0.28 * k})`;
    c.beginPath();
    c.arc(((hash(i) * 1.4 + t * 0.06 * (1 + hash(i * 3))) % 1.4 - 0.2) * W, H * (0.04 + 0.22 * k * hash(i * 5)), Math.min(W, H) * (0.1 + 0.12 * hash(i * 9)), 0, TAU);
    c.fill();
  }
  c.restore();
};

// Tegn hele holdet + Krudtminister Frede ridende på kæmperaketten
function rocketCrew(c, t, crew, x, y, rot = 0, scale = 1, fire = true) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(scale, scale);
  if (fire) {
    c.save();
    c.translate(-88, 0);
    c.rotate(Math.PI / 2);
    jetFlames(c, t, 0, 0, 1.15);
    c.restore();
  }
  item(c, giantRocket(), 0, 0, 1.08);
  // Frede helt forrest + holdet bag ham på ryggen af raketten
  const n = crew.length;
  drawFrede(c, t, 46, -16, 'cheer', 0.84);
  crew.forEach((m, i) => {
    const rx = lerp(4, -58, n > 1 ? i / (n - 1) : 0.4);
    doll(c, t, m, rx, -18, 'cheer', {
      s: 0.78,
      eyes: [1, -0.3],
      front: () => i === 0 && item(c, cup(), 4, -108, 0.56, 0.08 * Math.sin(t * 9)),
    });
  });
  c.restore();
}

export function ild(canvas, f, now, onEnd) { // f: {at, crew: [{name, char}, …]}
  const crew = f.crew.map((m, i) => ({ char: m.char ?? 0, seed: 1 + i * 3 }));
  let ended = false;
  return stage(canvas, (c, W, H) => {
    const t = (now() - f.at) / 1000;
    if (t >= ILD_END && !ended) { ended = true; onEnd?.(); }
    draw(c, W, H, t, f, crew);
  });
}

function draw(c, W, H, t, f, crew) {
  const n = crew.length, big = Math.min(W * 0.13, H * 0.1), mid = W / 2, max = W * 0.94;
  const pop = a => { const q = prog(t, a, a + 0.25); return q <= 0 ? 0 : lerp(1.8, 1, outBack(q)); };
  const bob = -5 * (tick(t, 6) % 2), who = og(f.crew.map(m => m.name));
  let z = 1, cx = 0, cy = 0;
  const cam = (x, y, w, fn) => {
    if (H > W) w *= 0.8;
    z = Math.min(W / w, H / (w * 0.66)); cx = x; cy = y;
    let sh = t > LAUNCH && t < SKY && !calm ? 4.5 : 0;
    for (const a of [BOOM, LAUNCH, SKY]) if (t > a && !calm) sh += 16 * Math.exp(-(t - a) * 5);
    c.save();
    c.translate(mid + Math.sin(t * 91) * sh, H * 0.56 + Math.cos(t * 77) * sh);
    c.scale(z, z); c.translate(-x, -y); fn(); c.restore();
  };
  const say = (str, wx, wy, a) => {
    const s = pop(a); if (!s) return;
    const size = Math.min(big * 0.62, W * 0.062), px = mid + (wx - cx) * z, py = H * 0.56 + (wy - cy) * z;
    const y = Math.min(py - size * 2.9, Math.max(H * 0.19, py - size * 3.8)), x = clamp(px, W * 0.36, W * 0.64);
    P(c, [x - size * 0.6, y, x + size * 0.6, y, px, py - 6], '#fff');
    headline(c, str, x, y, size, { max: Math.min(max, size * 17), lines: 3, font: SANS, weight: 800, bg: '#fff', scale: s });
  };
  const top = (str, a, o = {}) => headline(c, str, mid, H * 0.1, big * 0.9, { max, lines: 2, rot: -0.02, bg: INK, fg: PAPER, scale: pop(a), ...o });
  const wall = (col, i = 1) => sheet(c, W, H, col, t, i);
  const rest = crew.slice(1), half = Math.floor(n / 2);
  const side = (i, m) => m > 1 ? lerp(56, 124, i / (m - 1)) : 70;
  const seat = i => i < half ? -side(half - 1 - i, half) : side(i - half, n - half);

  if (t < ENTER) { // Holdet deler præmien og hygger
    wall(FIELDS[4]);
    cam(lerp(-50, -20, inOut(prog(t, 0, ENTER))), -94, lerp(600, 490, inOut(prog(t, 0, ENTER))), () =>
      room(c, t, crew[0], rest, {
        blade: false,
        kDraw: front => { if (!front) crew.forEach((m, i) => doll(c, t, m, seat(i), (i % 2 ? 4 + bob : -1 - bob), t > TALK ? 'cheer' : 'idle', { eyes: [n > 1 ? 0.6 * Math.sin(t * 2) : 0, 0] })); },
      }));
    if (t < TALK) top('Senere samme nat …', 0.3);
    else say(n > 2 ? 'Vi deler lige over. Skål!' : 'Halvt til hver. Skål!', seat(n - 1), -128, TALK + 0.2);
  } else if (t < LIGHT) { // Krudtminister Frede ruller en enorm rød/guld nytårsraket ind!
    wall(FIELDS[4]);
    const walk = outCubic(prog(t, ENTER, ENTER + 1.5)), fx = lerp(-400, -195, walk);
    cam(lerp(-40, -90, walk), -94, lerp(520, 580, walk), () =>
      room(c, t, crew[0], rest, {
        blade: false,
        kDraw: front => {
          if (!front) crew.forEach((m, i) => doll(c, t, m, seat(i), 2, 'idle', { eyes: [-0.9, 0] }));
        },
        front: () => {
          item(c, giantRocket(), fx + 95, -24, 0.85, -0.06);
          drawFrede(c, t, fx - 18, 14, t > LINE2 ? 'light' : 'cheer', 1.05);
        },
      }));
    if (t < LINE2) say('Jeg er Krudtminister!', fx - 10, -150, ENTER + 0.9);
    else say('Op på kæmperaketten — vi tager den ud ad vinduet!', fx - 10, -150, LINE2 + 0.15);
  } else if (t < LAUNCH) { // Nærbillede: Frede tænder kæmperakettens lunte!
    const lit = t >= BOOM, s = Math.min(W, H) / 225 * lerp(1, 1.12, prog(t, LIGHT, LAUNCH));
    wall(lit ? RED : FIELDS[2], 3);
    c.save();
    c.translate(mid, H * 0.72);
    c.scale(s, s);
    drawFrede(c, t, -118, 52, lit ? 'cheer' : 'light', 1.12);
    if (lit) {
      c.save(); c.translate(-44, 0); c.rotate(Math.PI / 2); jetFlames(c, t, 0, 0, 1.25); c.restore();
    }
    item(c, giantRocket(), 56, 0, 1.06, lit ? Math.sin(t * 40) * 0.03 : 0);
    burst(c, t, LIGHT + 0.5, -42, 4, { n: 28, seed: 3, speed: 120, g: 240, life: 2.6, size: 4, colors: ['#ffd21f', '#ff6a00', '#fff'] });
    if (lit) burst(c, t, BOOM, -44, 0, { n: 75, seed: 9, speed: 320, g: 180, life: 2.4, size: 7, colors: [RED, '#ffd21f', '#ff6a00', '#fff'] });
    c.restore();
    if (!lit) top('Frede tænder kæmperaketten …', LIGHT + 0.15);
    else ransom(c, 'FULD KRUDT!', mid, H * 0.12, big * 1.35, t - BOOM, { max, rot: 0.025 * Math.sin(t * 22) });
  } else if (t < SKY) { // Hele holdet + Frede drøner ud ad vinduet på kæmperaketten!
    wall(FIELDS[2]);
    const fly = inCubic(prog(t, LAUNCH + 0.8, SKY - 0.3));
    const rx = lerp(-40, WX + 240, fly), ry = lerp(-62, -165, fly);
    cam(lerp(40, WX + 20, prog(t, LAUNCH, SKY)), -94, 560, () =>
      room(c, t, crew[0], rest, {
        blade: false, prize: false, open: true,
        front: () => {
          rocketCrew(c, t, crew, rx, ry, -0.18 - 0.1 * fly, 0.86, true);
          const nb = Math.floor(t / 0.35);
          for (let i = nb - 2; i <= nb; i++) {
            burst(c, t, i * 0.35, rx - 105, ry + 18, { n: 26, seed: i, speed: 180, g: 140, life: 0.9, size: 5, colors: ['#ffd21f', '#ff6a00', RED, '#fff'] });
          }
        },
      }));
    smoke(c, t, W, H, 0.55 * prog(t, LAUNCH, SKY));
    ransom(c, 'ALLE MAND UD AD VINDUET!', mid, H * 0.11, big * 1.22, t - LAUNCH, { max, rot: -0.025 * Math.sin(t * 16) });
  } else if (t < PAGE) { // Udenfor: kæmperaketten suser tværs over nattehimlen i kæmpe nytårsfyrværkeri!
    wall(INK);
    const nb = Math.floor(t / 0.42);
    for (let i = nb - 4; i <= nb; i++) {
      burst(c, t, i * 0.42, W * (0.1 + 0.8 * hash(i * 3)), H * (0.08 + 0.48 * hash(i * 7)), { n: 52, seed: i, speed: H * 0.45, g: 120, life: 1.7, size: 7, colors: [FIELDS[i % 6 < 0 ? 0 : i % 6], '#ffd21f', '#fff'] });
    }
    const q = prog(t, SKY, PAGE);
    const happy = t >= CELEBRATE;
    const x = lerp(60, 740, q ** 1.08);
    const y = lerp(-985, -1045, q) - 85 * Math.sin(q * Math.PI);
    cam(lerp(40, Math.min(500, x - 50), q), lerp(-960, -985, q), lerp(520, 640, q), () => {
      facade(c, t, crew[0].char);
      // Gnistspor efter kæmperaketten
      for (let i = 1; i <= 18; i++) {
        const qp = clamp(q - i * 0.015);
        const tx = lerp(60, 740, qp ** 1.08), ty = lerp(-985, -1045, qp) - 85 * Math.sin(qp * Math.PI);
        O(c, tx - 90 + (hash(i * 5 + tick(t, 12)) - 0.5) * 24, ty + 16 + (hash(i * 9 + tick(t, 12)) - 0.5) * 24, Math.max(2, 13 - i * 0.6), Math.max(2, 13 - i * 0.6), i % 2 ? '#ffd21f' : '#ff6a00');
      }
      rocketCrew(c, t, crew, x, y, -0.18 + 0.1 * Math.sin(q * Math.PI), 0.94, true);
    });
    if (!happy) top('Krudtminister Frede skyder holdet til himmels!', SKY + 0.2);
    else ransom(c, 'GODT NYTÅR!', mid, H * 0.11, big * 1.3, t - CELEBRATE, { max, rot: -0.03, gap: 0.02 });
  } else {
    wall(FIELDS[3], 4); bits(c, t, W, H, 80);
    spinPage(c, frontPage('ild-raket' + f.at + who, {
      kicker: '1. januar 2027 · KRUDTMINISTERIET',
      head: `${who} deler præmien`,
      sub: 'Krudtminister Frede rullede en kæmperaket ind og skød hele holdet til himmels',
      field: FIELDS[2],
      photo: (c, ph) => {
        const s = Math.min(ph / 185, 580 / 340);
        c.scale(s, s);
        for (let i = 0; i < 4; i++) burst(c, 1.2, 0.4, -180 + i * 120, -110 - (i % 2) * 35, { n: 28, seed: i + 3, speed: 90, g: 30, life: 2, size: 4, colors: [FIELDS[i % 6], '#ffd21f', '#fff'] });
        rocketCrew(c, 0, crew, 10, -28, -0.14, 0.92, true);
      },
    }), W, H, prog(t, PAGE, PAGE + 0.9), t);
  }
  for (const q of [BOOM, LAUNCH, SKY, CELEBRATE, PAGE + 0.85]) misprint(c, W, H, t - q, 0.9);
  grain(c, W, H, t);
}
