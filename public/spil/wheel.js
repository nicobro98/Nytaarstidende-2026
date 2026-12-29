// Lykkehjulet: først straffen, så hvem den rammer. Resultatet er trukket på serveren;
// alle felter har lige stor chance, animationen er bare teater.
import { CHARS } from './chars.js';
import { TAU, clamp, lerp, prog, inOut, outBack, outCubic, hash, stage, burst, calm } from './fx.js';
import { year, INK, PAPER, RED, SANS, FIELDS, tick, memo, cutout, put, folk, scissors, headline, ransom, sheet, turn, grain, misprint, bits, amp, frontPage, spinPage } from './paper.js';

const SPIN1 = [0, 9], SPIN2 = [12.5, 22];
export const WHEEL_END = 24.5;

const OFF = SPIN2[0] - 1.4; // enkelthjulet (kortene) er bare sidste halvdel

function setup(w) {
  const bounds = ws => { const sum = ws.reduce((a, b) => a + b, 0), b = [0]; for (const x of ws) b.push(b.at(-1) + x / sum * TAU); return b; };
  const make = (labels, hit, seed, doom, free) => {
    const reps = Math.max(1, Math.ceil(8 / labels.length)); // små lister gentages lige mange gange
    const ref = Array.from({ length: reps }, () => labels.map((_, i) => i)).flat(), spot = x => x + labels.length * Math.floor(hash(seed) * reps), inside = 0.07 + 0.09 * hash(seed + 1); // kravler lige akkurat ind i feltet
    if (doom === undefined) { const b = bounds(ref.map(() => 1)), k = spot(hit); return { segs: ref.map(i => labels[i]), ref, b, end: TAU * 9 - b[k] - inside * (b[k + 1] - b[k]) }; }
    const k = spot(doom); ref.splice(k, 0, -1); const b = bounds(ref.map(i => (i < 0 ? 0.4 : 1))), near = TAU * 9 - b[k + 1] - 0.1 * (b[k + 2] - b[k + 1]);
    return { segs: ref.map(i => (i < 0 ? free : labels[i])), ref, b, end: near, last: TAU * 9 - (b[k] + b[k + 1]) / 2 };
  };
  const names = w.names.map(String);
  return [w.solo ? null : make(w.penalties.map(p => p.text), w.p, w.seed), make(names, w.w, w.seed + 5, w.doom, w.free)];
}
const angle = (wh, t, s, e) => {
  if (wh.last === undefined) return wh.end * (1 - (1 - prog(t, s, e)) ** 4);
  return t < e - 1.5 ? wh.end * (1 - (1 - prog(t, s, e - 1.5)) ** 4) : lerp(wh.end, wh.last, outBack(prog(t, e - 0.45, e - 0.15)));
};
const spot = (wh, a) => { const x = ((-a % TAU) + TAU) % TAU, i = Math.max(0, wh.b.findLastIndex(b => b <= x)) % wh.segs.length; return { i, frac: (wh.b[i + 1] - x) / (wh.b[i + 1] - wh.b[i]) }; };

export function wheelEvents(w) {
  const ev = [], [a, b] = setup(w);
  for (const [wh, [s, e]] of [[a, SPIN1], [b, SPIN2]]) {
    if (!wh) continue; let last = spot(wh, 0).i;
    for (let t = s; t <= e; t += 0.008) {
      const { i } = spot(wh, angle(wh, t, s, e));
      if (i !== last) { if (!ev.length || t - ev.at(-1)[0] > 0.035) ev.push([t, 'tick', 0.8 + 0.6 * prog(t, s, e)]); last = i; }
    }
    ev.push([s, 'whoosh', 1.2], [e - 4, 'riser', 3.9]);
    for (let t = e - 4; t < e; t += lerp(0.62, 0.32, prog(t, e - 4, e))) ev.push([t, 'kick', 0.9]);
    ev.push([e, 'boom'], [e + 0.1, 'chord', e === SPIN2[1] ? 196 : 262, 1.6]);
    for (let i = 0; i < 6; i++) ev.push([e + 0.3 + i * 0.13, 'coin']);
  }
  ev.push([SPIN2[1] + 0.8, 'howl'], [SPIN2[1] + 1.3, 'whoosh', 0.9], [SPIN2[1] + 2.1, 'boom']);
  return ev.map(([t, ...x]) => [w.solo ? t - OFF : t, ...x]).sort((x, y) => x[0] - y[0]);
}


const SEG = [[INK, PAPER], ['#fff', INK], [FIELDS[0], INK], [FIELDS[1], INK], [FIELDS[5], INK]];
const colors = (i, n) => SEG[n % SEG.length === 1 && i === n - 1 ? 2 : i % SEG.length];
function disc({ segs, b, ref }, R, key, who) { // hele hjulet klippes ud én gang og drejes som ét stykke papir
  return memo(`disc${key}${R | 0}`, () => {
    const px = Math.min(devicePixelRatio || 1, 2) * 1.25, k = document.createElement('canvas'); k.width = k.height = Math.ceil(R * 2.3 * px); const c = k.getContext('2d'); c.scale(px, px); c.translate(R * 1.15, R * 1.15);
    const edge = (r, i) => r * (1 + 0.022 * (hash(i * 3) - 0.5)); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 90; i++) c.lineTo(Math.cos(i / 90 * TAU) * edge(R * 1.055, i), Math.sin(i / 90 * TAU) * edge(R * 1.055, i)); c.fill();
    segs.forEach((label, i) => {
      const size = b[i + 1] - b[i], [bg, fg] = ref?.[i] === -1 ? ['#7fe0b0', INK] : colors(i, segs.length); c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = R * 0.05 * px; c.fillStyle = bg; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R * (0.97 + 0.035 * hash(i + 4)), b[i], b[i + 1]); c.closePath(); c.fill(); c.restore();
      c.save(); c.rotate((b[i] + b[i + 1]) / 2); c.textAlign = 'right'; c.textBaseline = 'middle'; const cast = ref?.[i] >= 0 ? who?.(ref[i]) ?? [] : [];
      let hz = 0, per = 1, rows = 0; for (let r = 1; r <= cast.length; r++) { const p = Math.ceil(cast.length / r), z = Math.min(R * 0.19, R * 0.4 / (1.28 * r), 0.855 * size * R / (1.2 * p + 1.15 * size * r)); if (z > hz) { hz = z; per = p; rows = r; } } // figurerne står ved siden af hinanden, i flere rækker hvis feltet er smalt
      const right = R * (cast.length ? 0.92 : 0.91) - rows * 1.28 * hz, parts = label.split(' + ');
      // Feltet smalner ind mod midten, så hver linje måles dér, hvor den begynder. Den opdeling, der giver størst skrift, vinder.
      const fit = lines => { let fs = Math.min(R * 0.13, R * size * 0.42); for (; fs > 5; fs *= 0.96) { c.font = `900 ${fs}px ${SANS}`; if (lines.every((x, l) => { const from = right - c.measureText(x).width, half = (Math.abs(l - (lines.length - 1) / 2) * 1.05 + 0.42) * fs; return from > R * 0.25 && half < from * Math.tan(Math.min(1.4, size / 2)) * 0.9; })) break; } return { lines, fs }; };
      const split = n => Array.from({ length: n }, (_, l) => parts.slice(Math.ceil(l * parts.length / n), Math.ceil((l + 1) * parts.length / n)).join(' + ') + (l < n - 1 ? ' +' : ''));
      let best = fit([label]); for (let n = 2; n <= Math.min(3, parts.length); n++) { const x = fit(split(n)); if (x.fs > best.fs * 1.1) best = x; } const { lines, fs } = best;
      c.font = `900 ${fs}px ${SANS}`; c.fillStyle = fg; lines.forEach((x, l) => c.fillText(x, right, (l - (lines.length - 1) / 2) * fs * 1.05));
      cast.forEach((o, j) => { const row = j / per | 0, n = Math.min(per, cast.length - row * per), z = hz / 78; c.save(); c.translate(R * 0.95 - (row + 0.5) * 1.28 * hz, (j % per - (n - 1) / 2) * 1.2 * hz); c.rotate(Math.PI / 2); c.scale(z, z); c.translate(0, 12); c.beginPath(); c.rect(-47, -62, 94, 100); c.clip(); c.translate(0, 92); put(c, folk(0, o, 'idle', Math.max(0.5, z * px)), 3); c.restore(); }); c.restore();
    });
    return k;
  });
}

export function wheel(canvas, w, now) {
  const idle = !w.at, whs = idle ? null : setup(w), who = i => (w.chars?.[i] ?? w.names[i].split(' + ').map((_, j) => (i * 3 + j * 7) % CHARS.length)).slice(0, 6).map((char, j) => ({ char, seed: i + j })), people = idle ? [] : w.free ? w.names.map((_, i) => who(i)[0]).slice(0, 6) : who(w.w);
  let buzz = -1;
  return stage(canvas, (c, W, H) => {
    const real = now() / 1000, t = idle ? -1 : (now() - w.at) / 1000 + (w.solo ? OFF : 0);
    const second = !!w.solo || t >= SPIN2[0] - 1.3, [s, e] = second ? SPIN2 : SPIN1, k = prog(t, s, e), wh = idle ? { segs: Array(10).fill('?'), b: Array.from({ length: 11 }, (_, i) => i / 10 * TAU) } : whs[second ? 1 : 0];
    const a = idle ? tick(real, 10) / 10 * 0.35 : angle(wh, t, s, e), landed = !idle && t >= e, tense = idle || landed ? 0 : clamp((k - 0.5) / 0.5), big = Math.min(W * 0.13, H * 0.085), max = W * 0.95, mid = W / 2;
    const { i, frac } = spot(wh, a);

    // siden skifter i takt med pulsen, mens hjulet bremser
    c.save(); const shake = calm ? 0 : tense * 3 + (landed ? 20 * Math.exp(-(t - e) * 5) : 0); c.translate(Math.sin(real * 71) * shake, Math.cos(real * 83) * shake);
    const base = idle ? 0 : second ? 5 : 2; landed ? turn(c, W, H, FIELDS[base], second ? RED : FIELDS[0], prog(t, e, e + 0.35), real, 3) : idle || t < SPIN2[0] - 1.3 || t > SPIN2[0] ? sheet(c, W, H, FIELDS[base], real * (1 + tense * 5), base) : turn(c, W, H, FIELDS[0], FIELDS[base], prog(t, SPIN2[0] - 1.3, SPIN2[0] - 0.8), real, 4);

    const R = Math.min(W * 0.45, H * 0.35), cy = H * 0.55, drop = idle ? 1 : second ? prog(t, SPIN2[0] - 1.1, SPIN2[0] - 0.4) : prog(t, -1.4, -0.7), swap = lerp(2.2, 1, outBack(drop));
    const z = calm ? 1 : 1 + 0.85 * inOut(tense) + (landed ? 0.85 * (1 - inOut(prog(t, e + 0.35, e + 0.9))) : 0) + tense * 0.03 * Math.max(0, Math.sin(real * 9));
    c.translate(mid, cy - R); c.rotate(calm ? 0 : tense * 0.05 * Math.sin(real * 1.3)); c.scale(z, z); c.translate(-mid, R - cy); c.translate(mid, cy);
    if (drop > 0) {
      c.save(); c.scale(swap, swap); c.globalAlpha = clamp(drop * 3);
      c.save(); c.translate(R * 0.04, R * 0.07); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.arc(0, 0, R * 1.06, 0, TAU); c.fill(); c.restore();
      const img = disc(wh, R, idle ? 'idle' : wh.segs.join() + (second ? JSON.stringify(w.chars) : ''), second ? who : null), blur = idle || calm ? 0 : Math.min(0.5, wh.end * 4 * (1 - k) ** 3 / (e - s) / 60);
      for (let g = blur > 0.04 && !landed ? 3 : 0; g >= 0; g--) { c.save(); c.rotate(a - Math.PI / 2 - g * blur * 0.5); c.globalAlpha *= g ? 0.3 : 1; c.drawImage(img, -R * 1.15, -R * 1.15, R * 2.3, R * 2.3); c.restore(); }
      if (landed) { // vinderfeltet klippes ud og løfter sig
        const hot = i, up = outBack(prog(t, e, e + 0.4)), mda = a - Math.PI / 2 + (wh.b[hot] + wh.b[hot + 1]) / 2;
        c.save(); c.translate(Math.cos(mda) * R * 0.14 * up, Math.sin(mda) * R * 0.14 * up); c.rotate(a - Math.PI / 2); const q = 1 + 0.12 * up; c.scale(q, q); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R * 1.06, wh.b[hot], wh.b[hot + 1]); c.closePath(); c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.fillStyle = '#fff'; c.fill(); c.restore(); c.clip(); c.drawImage(img, -R * 1.15, -R * 1.15, R * 2.3, R * 2.3); c.restore();
      }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, R * 0.19, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, R * 0.165, 0, TAU); c.fill();
      const u = R * 0.46 / 420; c.rotate(-0.06); c.scale(u, u); put(c, year(), 7); c.restore();
    }
    // saksen klipper for hvert felt
    const snip = idle ? 0.16 : landed ? 0.02 : 0.05 + 0.32 * Math.max(0, 1 - frac * 2.2), open = Math.round(snip * 20) / 20;
    c.save(); c.translate(0, -R * 1.18); c.rotate(landed ? 0 : -0.12 * Math.max(0, 1 - frac * 3)); c.scale(R / 330, R / 330); put(c, cutout('saks' + open, 150, 200, 75, 90, 2, c => scissors(c, open), 6), 8); c.restore(); c.restore();

    const pop = (x, d = 0.25) => { const q = prog(t, x, x + d); return q <= 0 ? 0 : lerp(1.9, 1, outBack(q)); };
    if (idle) { ransom(c, 'STRAFFEHJULET', mid, H * 0.08, big * 1.2, 9 + real % 60, { max }); headline(c, 'Ingen er sikre', mid, H * 0.945, big * 0.8, { max, bg: INK, fg: PAPER, rot: -0.02 }); return grain(c, W, H, real); }
    if (!landed) {
      headline(c, second ? w.free ? 'Hvem mister ALT?' : 'Hvem rammer den?' : 'Hvad bliver straffen?', mid, H * 0.07, big, { max, scale: second ? pop(SPIN2[0] - 0.9) : 1, bg: INK, fg: PAPER, rot: -0.02 });
      if (k > 0.55) k > 0.8 ? ransom(c, 'ÅÅÅH NEJ', mid, H * 0.93, big * 1.35, (k - 0.8) * 9, { max, rot: 0.02 * Math.sin(real * 24) }) : headline(c, 'Den bremser …', mid, H * 0.93, big, { max, rot: 0.02 });
      if (second && k < 1) { const crew = wh.ref[i] < 0 ? [] : who(wh.ref[i]), wide = W > H, u = wide ? Math.min(H * 0.32 / 180, W * 0.24 / (crew.length * 74)) : Math.min(H * 0.12 / 170, W * 0.8 / (crew.length * 74)); crew.forEach((o, j) => { c.save(); c.translate((wide ? W * 0.13 : mid) + (j - (crew.length - 1) / 2) * 74 * u, H * (wide ? 0.68 : 0.89)); c.scale(u, u); put(c, folk(real, o, k > 0.8 ? 'fear' : 'near', u * 2)); c.restore(); }); }
      if (second && k <= 0.55) headline(c, w.penalties[w.p].text, mid, H * 0.94, big * 0.7, { max, lines: 2, font: SANS, weight: 900 });
      if (i !== buzz && k > 0.5) { buzz = i; try { navigator.vibrate?.(12); } catch {} }
    } else {
      if (buzz !== 'x' + second) { buzz = 'x' + second; try { navigator.vibrate?.([80, 40, 160]); } catch {} }
      burst(c, t, e, mid, cy - R, { n: 130, seed: 3 + second, speed: Math.max(W, H) * 1.2, life: 2.6, size: 15, colors: [PAPER, INK, ...FIELDS] });
      const word = second ? w.free ?? amp(w.names[w.w]) : w.penalties[w.p].text; headline(c, word, mid, H * 0.13, big * 1.2, { max, lines: 2, scale: pop(e), rot: -0.03 });
      if (second && t > e + 1.2) {
        bits(c, real, W, H, 60);
        spinPage(c, frontPage(`straf${w.at}`, { kicker: 'Retten har talt', head: w.free ? 'Alle går fri' : `${amp(w.names[w.w])} ${w.solo ? 'er udvalgt' : 'ramt af skæbnen'}`, sub: w.free ? 'Ingen mister noget i aften' : w.solo ? w.penalties[w.p].text : `Dommen: ${w.penalties[w.p].text}`, field: FIELDS[1 + w.p % 5], photo: (c, ph) => { const u = Math.min(ph / 185, 620 / (people.length * 90 + 40)); people.forEach((_, j) => { c.save(); c.translate((j - (people.length - 1) / 2) * 90 * u, 0); c.scale(u, u); put(c, folk(0, people[j], w.free ? 'cheer' : 'fear', 2)); c.restore(); }); } }), W, H, prog(t, e + 1.3, e + 2.1), real);
      }
      misprint(c, W, H, t - e, 1.4); misprint(c, W, H, t - e - 2.1);
    }
    grain(c, W, H, real);
  });
}
