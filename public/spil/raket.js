// Muldvarpen afsløres og bliver brutalt udslettet af Elon Musks SpaceX Starship!
import { TAU, clamp, lerp, prog, outCubic, inCubic, inOut, outBack, hash, stage, burst, calm } from './fx.js';
import { INK, PAPER, RED, SERIF, SANS, FIELDS, tick, cutout, put, sheet, splash, lensBlood, headline, grain, misprint, bits, amp, frontPage, spinPage } from './paper.js';
import { P, R, O, doll } from './stik.js';
import { CHARS } from './chars.js';

export const RAKET_END = 18;
const ELON = Math.max(0, CHARS.indexOf('Elon Musk'));
const T = { ELON: 3.0, PRESS: 5.0, DROP: 6.0, HIT: 9.2, ROAST: 11.4, PAGE: 13.4, END: RAKET_END };

export function raketEvents(f) {
  const ev = [
    [0, 'whoosh', 0.55], [0.2, 'boom'], [0.6, 'chord', 220, 1.8, 0.08],
    [T.ELON, 'boom'], [T.ELON + 0.2, 'tone', 130, 1.6, 'sawtooth', 0.14, 175],
    [T.PRESS, 'kick', 1], [T.PRESS + 0.08, 'tone', 880, 0.18, 'square', 0.25, 440],
    [T.PRESS + 0.3, 'riser', T.HIT - T.PRESS - 0.3],
    [T.DROP, 'noise', T.HIT - T.DROP, 260, 0.65, 920, 1],
    [T.DROP + 0.2, 'tone', 1100, T.HIT - T.DROP - 0.2, 'sine', 0.2, 160],
    // Brutalt nedslag!
    [T.HIT, 'boom'], [T.HIT + 0.04, 'noise', 0.9, 1200, 1, 90], [T.HIT + 0.08, 'tone', 180, 0.45, 'sawtooth', 0.55, 38],
    [T.HIT + 0.35, 'boom'], [T.HIT + 0.55, 'noise', 2.2, 460, 0.7, 140],
    // Raptor-motorer rister krateret + letter
    [T.ROAST, 'noise', 1.8, 320, 0.6, 860, 1], [T.ROAST + 0.1, 'tone', 95, 1.6, 'sawtooth', 0.28, 280],
    // Ekstraudgave + fanfare
    [T.PAGE, 'whoosh', 0.9], [T.PAGE + 0.85, 'boom'], [T.PAGE + 1.0, 'chord', 392, 1.8],
  ];
  for (let i = 0; i < 10; i++) ev.push([T.PAGE + 1.15 + i * 0.15, 'coin']);
  return ev;
}

// ---------- Kæmpe sølv SpaceX Starship cutout ----------
const starship = () => cutout('starship-giant', 220, 440, 110, 390, 2, c => {
  // Øvre finner (forward flaps)
  P(c, [-38, -286, -86, -234, -86, -196, -38, -204], '#a2acb6');
  P(c, [38, -286, 86, -234, 86, -196, 38, -204], '#a2acb6');
  // Nedre finner (aft flaps)
  P(c, [-38, -110, -94, -46, -94, 0, -38, 0], '#96a0aa');
  P(c, [38, -110, 94, -46, 94, 0, 38, 0], '#96a0aa');
  // Rustfrit stål-skrog + spids næsekegle
  P(c, [-38, 0, -38, -240, -26, -310, 0, -356, 26, -310, 38, -240, 38, 0], '#c8cfd6');
  // Metallisk genskin
  P(c, [-20, -4, -20, -240, -10, -304, 0, -340, 6, -304, 6, -4], '#eef3f8');
  // Sort varmeskjold langs højre side + sort spids
  P(c, [20, 0, 20, -244, 15, -306, 0, -356, 26, -310, 38, -240, 38, 0], '#272a30');
  P(c, [-16, -322, 0, -356, 16, -322], '#272a30');
  // Samlinger, rør & vinduer
  c.strokeStyle = '#6f7984'; c.lineWidth = 2.5;
  for (const y of [-238, -180, -122, -64]) { c.beginPath(); c.moveTo(-36, y); c.lineTo(20, y); c.stroke(); }
  O(c, 4, -148, 8, 8, '#23262c');
  R(c, -30, -18, 60, 18, '#3b4048', 3);
  // SpaceX X på skroget
  c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-18, -172); c.lineTo(6, -148); c.moveTo(-16, -148); c.quadraticCurveTo(-4, -162, 14, -174); c.stroke();
}, 6);

const buttonBox = () => cutout('red-btn', 150, 120, 75, 108, 2, c => {
  R(c, -62, -48, 124, 48, '#2b2e34', 8);
  R(c, -54, -40, 108, 14, '#ffd21f', 3);
  c.font = `900 11px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK;
  c.fillText('LAUNCH STARSHIP', 0, -33);
  O(c, 0, -56, 34, 18, '#a00');
  O(c, 0, -64, 32, 16, '#ff2418');
  O(c, -10, -68, 9, 4, '#ff9a94');
}, 4);

function flames(c, t, x, y, scale = 1) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  const f = tick(t, 18);
  for (let i = 0; i < 7; i++) {
    const dx = (i - 3) * 11, len = 65 + 55 * hash(i * 7 + f);
    P(c, [dx - 14, 0, dx + 14, 0, dx + (hash(i + f) - 0.5) * 16, len], i % 2 ? '#ff6a00' : '#ffd21f');
    P(c, [dx - 6, 0, dx + 6, 0, dx, len * 0.55], '#fff6c2');
  }
  c.restore();
}

function ground(c, x0) {
  R(c, x0 - 2000, 0, 4000, 1200, '#c9c6bd');
  R(c, x0 - 2000, -4, 4000, 8, '#fff');
  // Rød skydeskive på jorden
  for (const [r, col] of [[115, RED], [80, '#fff'], [46, RED], [16, '#fff']]) {
    c.save(); c.translate(0, 18); c.scale(1, 0.28); O(c, 0, 0, r, r, col); c.restore();
  }
}

function splatCorpse(c, o, x, y, rot) {
  c.save(); c.globalCompositeOperation = 'multiply'; c.translate(x, y); c.scale(1, 0.34); splash(c, 0, 0, 74, o.seed + 5); c.restore();
  c.save(); c.translate(x, y); c.scale(1.18, 0.45); c.rotate(rot); doll(c, 0, o, 0, 0, 'moleCorpse'); c.restore();
}

export function raket(canvas, f, now, onEnd) {
  const moles = (f.moles?.length ? f.moles : [{ name: 'Muldvarp', char: 0 }]).slice(0, 4).map((m, i) => ({ char: m.char ?? 0, seed: (f.seed || 7) + i * 5 }));
  const elon = { char: ELON, seed: 99 };
  let ended = false, hitVib = false;
  return stage(canvas, (c, W, H) => {
    const t = (now() - f.at) / 1000;
    if (t >= T.END && !ended) { ended = true; onEnd?.(); }
    if (t > T.HIT && !hitVib) { hitVib = true; if (t < T.HIT + 0.8) try { navigator.vibrate?.([350, 70, 350, 70, 200]); } catch {} }
    draw(c, W, H, t, f, moles, elon);
  });
}

function draw(c, W, H, t, f, moles, elon) {
  const big = Math.min(W * 0.12, H * 0.095), mid = W / 2, max = W * 0.94;
  const pop = x => { const q = prog(t, x, x + 0.25); return q <= 0 ? 0 : lerp(1.75, 1, outBack(q)); };
  const moleName = amp(f.moleName || 'Muldvarpen');
  const ptsStr = (f.pts ?? 0).toLocaleString('da-DK');
  const cam = (x, y, w, fn) => {
    if (H > W) w *= 0.88;
    const z = Math.min(W / w, H / (w * 0.6));
    let sh = 0;
    for (const q of [T.PRESS, T.HIT, T.HIT + 0.35, T.ROAST]) if (t > q && !calm) sh += (q === T.HIT ? 34 : 18) * Math.exp(-(t - q) * 4.5);
    c.save(); c.translate(mid + Math.sin(t * 97) * sh, H * 0.62 + Math.cos(t * 83) * sh); c.scale(z, z); c.translate(-x, -y); fn(); c.restore();
  };
  const top = (s, at, o = {}) => headline(c, s, mid, H * 0.11, big * 0.85, { max, lines: 2, rot: -0.02, bg: INK, fg: PAPER, scale: pop(at), ...o });
  const spacing = i => (i - (moles.length - 1) / 2) * 86;

  if (t < T.ELON) {
    // 1. Muldvarpen er afsløret på fersk gerning
    sheet(c, W, H, '#ffd21f', t, 1);
    cam(0, -68, 420, () => {
      ground(c, 0);
      moles.forEach((o, i) => doll(c, t, o, spacing(i), 10, 'moleFear', { eyes: [Math.sin(t * 8), -0.4] }));
    });
    top(`AFSLØRET! ${moleName} ER MULDVARP!`, 0.15, { bg: RED, fg: '#fff' });
    if (t > 1.1) headline(c, `Hemmeligt ord: "${f.word}"`, mid, H * 0.86, big * 0.62, { max, bg: '#fff', fg: INK, scale: pop(1.1), rot: 0.02 });
  } else if (t < T.DROP) {
    // 2. Elon Musk med den røde Launch-knap
    const pressed = t >= T.PRESS;
    sheet(c, W, H, pressed ? RED : '#1d2638', t, 2);
    cam(0, -68, 340, () => {
      doll(c, t, elon, -38, 22, pressed ? 'cheer' : 'evil', { eyes: [0.5, 0.2, 1.2] });
      c.save(); c.translate(64, pressed ? 26 : 16); put(c, buttonBox(), 6); c.restore();
    });
    top(pressed ? 'SEND STARSHIP!!' : 'Elon Musk tager sig af det …', pressed ? T.PRESS : T.ELON + 0.15, { bg: pressed ? INK : '#ffd21f', fg: pressed ? '#ffd21f' : INK });
  } else if (t < T.PAGE) {
    // 3. Starship dykker fra himlen, rammer plet og rister krateret
    const hit = t >= T.HIT, roast = t >= T.ROAST;
    sheet(c, W, H, hit && t < T.HIT + 0.25 ? '#fff' : hit ? '#2a1614' : '#8fd3f0', t, 3);
    const fall = inCubic(prog(t, T.DROP, T.HIT));
    const lift = inCubic(prog(t, T.ROAST, T.PAGE));
    const rocketY = !hit ? lerp(-950, 26, fall) : !roast ? 26 + Math.sin(t * 60) * 3 : lerp(26, -1100, lift);
    const rocketRot = !hit ? Math.sin(t * 14) * 0.04 : 0;

    cam(0, -90, hit ? 560 : 520, () => {
      ground(c, 0);
      if (!hit) {
        // Muldvarpene løber i panik på skydeskiven
        moles.forEach((o, i) => {
          const panicX = spacing(i) + Math.sin(t * 16 + i * 2) * 32;
          doll(c, t, o, panicX, 12, 'moleRun', { eyes: [0, -1] });
        });
      } else {
        // Rygende krater + brutalt smadrede muldvarpe-lig!
        c.save(); c.translate(0, 24); c.scale(1, 0.3); O(c, 0, 0, 145, 145, INK); O(c, 0, 0, 110, 110, '#3a1a14'); c.restore();
        moles.forEach((o, i) => splatCorpse(c, o, spacing(i) * 1.45 + (i % 2 ? 32 : -32), 34 + (i % 2) * 14, i % 2 ? 1.48 : -1.52));
      }
      // Starship + vilde Raptor-flammer
      c.save(); c.translate(0, rocketY); c.rotate(rocketRot);
      if (!hit || roast) flames(c, t, 0, 4, roast ? 1.55 : 1.1);
      put(c, starship(), 10);
      c.restore();
    });

    if (hit) {
      // Kæmpe eksplosion, blod på linsen og ild-partikler!
      burst(c, t, T.HIT, mid, H * 0.62, { n: 95, seed: 11, speed: H * 0.95, g: 480, life: 2.2, size: 14, colors: [RED, '#ff6a00', '#ffd21f', INK, '#fff'] });
      burst(c, t, T.HIT + 0.06, mid, H * 0.62, { n: 60, seed: 29, speed: H * 0.75, g: 560, life: 2.4, size: 12, colors: [RED, '#a80000', '#d8001d'] });
      lensBlood(c, W, H, prog(t, T.HIT + 0.08, T.HIT + 0.4), f.seed || 7);
    }
    if (!hit) top('STARSHIP ER PÅ VEJ!', T.DROP + 0.15, { bg: RED, fg: '#fff' });
    else if (!roast) top('DIREKTE TRÆFFER!!', T.HIT + 0.1, { bg: '#ffd21f', fg: INK });
    else top('TILBAGE TIL MARS!', T.ROAST + 0.1, { bg: INK, fg: '#ffd21f' });
  } else {
    // 4. Ekstraudgave-forside med Starship & smadret muldvarp
    sheet(c, W, H, '#ffd21f', t, 4);
    bits(c, t * 0.5, W, H, 28);
    const title = f.caught ? 'MULDVARP FANGET!' : 'MULDVARP UDSLETTET!';
    const sub = f.caught
      ? `${amp(f.catcher)} fangede ${moleName} (ord: "${f.word}") og stjal ${ptsStr} point!`
      : `${moleName} afsløret med "${f.word}" (${f.count}×) · ${ptsStr} point!`;
    const pg = frontPage('raket-' + (f.seed || 7) + title + sub, {
      kicker: 'SPACEX SPECIAL',
      head: title,
      sub,
      field: '#ff8a1f',
      photo: (pc) => {
        pc.save(); pc.scale(1.15, 1.15);
        moles.forEach((o, i) => splatCorpse(pc, o, (i - (moles.length - 1) / 2) * 110, -24, i % 2 ? 1.45 : -1.5));
        doll(pc, 0, elon, -160, -14, 'cheer');
        pc.save(); pc.translate(155, -18); pc.scale(0.58, 0.58); pc.rotate(0.18); put(pc, starship(), 6); pc.restore();
        pc.restore();
      },
    });
    spinPage(c, pg, W, H, prog(t, T.PAGE, T.PAGE + 0.9), t);
  }

  grain(c, W, H);
  misprint(c, W, H, t);
}
