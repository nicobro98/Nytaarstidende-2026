// Storskærmen mellem kortene: lobbyen, sangene og ventetiden som levende avisklip
import { stage, burst, hash, clamp, lerp, prog, outBack, outCubic, inOut, TAU, calm } from './fx.js';
import { sheet, turn, ransom, headline, bits, grain, misprint, folk, put, cutout, year, tick, amp, fonts, INK, PAPER, RED, SANS, GOTH, SERIF, FIELDS, MAST } from './paper.js';
import { qr } from './qr.js';

const HUES = ['#ff6b5e', '#6cc4ff', '#ffd21f', '#8fd860'];
const LINES = ['Skriv jeres svar på telefonen', 'Gætterier trykkes uden faktatjek', 'Redaktionen beklager på forhånd', 'Spørg sidemanden, ikke Google', 'Klager sendes direkte til makulatoren'];
const BLUE = '#8fd3f0', YEL = '#ffd21f', PINK = '#ff9ec4', LIME = '#d5ec5c', LILAC = '#c4b0ff', GREEN = '#1f7a45';
const C = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const poly = (c, f, ...p) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const word = (c, w, y, z, f, font = `900 Zpx ${SANS}`) => { c.fillStyle = f; c.font = font.replace('Z', z); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(w, 0, y); };
// Pladerne: [vinyl, evt. anden farve, mærkatens bund, mærkatens tegning]. Mærkaten er en cirkel med radius 84
const DISCS = [
  [INK, null, RED, c => { c.save(); c.translate(0, -14); c.scale(0.36, 0.36); put(c, year(1)); c.restore(); word(c, 'Side A', 58, 19, PAPER, `400 Zpx ${SERIF}`); }],
  ['#d8172f', null, PAPER, c => { for (const s of [-1, 1]) { C(c, s * 30, -8, 25, INK); C(c, s * 30, -8, 21, '#fff'); C(c, s * 30 + 7, -4, 10, INK); } word(c, 'Hør efter', 48, 20, INK, `400 Zpx ${SERIF}`); }],
  [INK, null, YEL, c => { poly(c, INK, 14, -66, -34, 10, -4, 10, -16, 66, 36, -14, 6, -14); }],
  ['#2f7fd6', '#8fd3f0', PINK, c => { C(c, 0, 0, 62, '#fff'); C(c, 0, 0, 44, RED); C(c, 0, 0, 26, '#fff'); }],
  [INK, null, BLUE, c => { c.save(); c.beginPath(); c.arc(0, 0, 84, 0, TAU); c.clip(); for (let i = 0; i < 8; i++) for (let j = i % 2; j < 8; j += 2) { c.fillStyle = INK; c.fillRect(-84 + i * 21, -84 + j * 21, 21, 21); } c.restore(); C(c, 0, 0, 40, PAPER); word(c, 'B', 2, 52, RED, `400 Zpx ${SERIF}`); }],
  ['#f3ead6', null, INK, c => { c.fillStyle = PAPER; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 25 : 62; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); C(c, 0, 0, 13, RED); }],
  [INK, null, LIME, c => { C(c, 0, -4, 46, INK); C(c, 16, -14, 40, LIME); word(c, 'Månen', 60, 17, INK, `400 Zpx ${SERIF}`); C(c, -44, -44, 5, INK); C(c, 40, -46, 4, INK); }],
  ['#ff7a1a', '#ffd21f', LILAC, c => { for (const s of [-1, 1]) C(c, s * 25, -20, 9, INK); c.strokeStyle = INK; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.arc(0, 2, 40, 0.35, Math.PI - 0.35); c.stroke(); }],
  [INK, null, PAPER, c => { c.save(); c.beginPath(); c.arc(0, 0, 84, 0, TAU); c.clip(); c.fillStyle = RED; c.fillRect(-84, -84, 84, 168); c.restore(); word(c, 'A', 0, 92, INK, `400 Zpx ${SERIF}`); }],
  ['#1f8f55', null, YEL, c => { c.fillStyle = INK; for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) { const x = i * 18 + (j % 2 ? 9 : 0), y = j * 16; if (Math.hypot(x, y) < 74) C(c, x, y, 2 + (y + 74) / 24, INK); } }],
  ['#ff8fbd', null, INK, c => { word(c, 'NYT', -26, 50, PINK); word(c, 'ÅR', 28, 50, PAPER); }],
  ['#7b5cd6', '#1b1240', GREEN, c => { poly(c, YEL, -8, 34, -8, -52, 42, -62, 42, 22, 30, 22, 30, -34, 4, -29, 4, 34); C(c, -12, 36, 18, YEL); C(c, 26, 24, 18, YEL); }],
];
const record = (i, res) => cutout('plade' + i, 440, 440, 220, 220, res, c => {
  const [vinyl, extra, label, art] = DISCS[i], dark = vinyl === INK; C(c, 0, 0, 200, vinyl);
  if (extra) { c.save(); c.beginPath(); c.arc(0, 0, 200, 0, TAU); c.clip(); c.fillStyle = extra; for (let k = 0; k < 26; k++) { const a = hash(k * 3 + i) * TAU, r = 90 + hash(k * 5 + i) * 105, z = 10 + 30 * hash(k * 7 + i); c.beginPath(); c.ellipse(Math.cos(a) * r, Math.sin(a) * r, z * 1.7, z * 0.7, a + 1.3, 0, TAU); c.fill(); } c.restore(); } // stænkvinyl
  c.fillStyle = dark ? '#ffffff1f' : '#ffffff4d'; for (const a of [0.5, 0.5 + Math.PI]) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 196, a, a + 0.42); c.fill(); }
  c.strokeStyle = dark ? '#ffffff30' : '#00000030'; c.lineWidth = 1.5; for (let r = 96; r < 195; r += 9) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }
  C(c, 0, 0, 84, label); art(c); C(c, 0, 0, 7, PAPER); C(c, 0, 0, 4.5, INK);
}, 7);

export function scene(canvas, get, tap) { // get(): se storskærmen i gamemaster.html. tap(): klik på pladen
  const born = performance.now(), joined = new Map(), done = new Map();
  let key, since = 0, col = FIELDS[0], old = col, last = 0, angle = 0, speed = 0, allAt = 0, shownAt = 0, arm = 0, disc = null, grid, link;
  const over = e => { const b = canvas.getBoundingClientRect(); return !!disc && Math.hypot(e.clientX - b.left - disc.x, e.clientY - b.top - disc.y) < disc.r * 1.08; };
  const move = e => { canvas.style.cursor = over(e) ? 'pointer' : ''; }, click = e => { if (over(e)) tap?.(); };
  canvas.addEventListener('pointermove', move); canvas.addEventListener('click', click);
  fonts.then(() => { grid = null; });
  const stop = stage(canvas, (c, W, H) => {
    const t = (performance.now() - born) / 1000, s = get(), dt = Math.min(0.1, t - last), mid = W / 2; last = t; disc = null; if (!s) return;
    if (key !== s.key) { old = key === undefined ? s.color : col; col = s.color; since = t; key = s.key; done.clear(); allAt = 0; shownAt = 0; s.teams.forEach(x => s.done.has(x.id) && done.set(x.id, -9)); if (s.teams.length && done.size === s.teams.length) allAt = -9; }
    const d = t - since, seed = [...s.key].reduce((a, x) => a + x.charCodeAt(0), 0), foot = Math.max(64, H * 0.085), floor = H - foot, u0 = Math.min(W / 1500, H / 800);
    turn(c, W, H, old, col, calm ? 1 : prog(d, 0, 0.75), t, seed);
    if (s.phase === 'lobby' || s.phase === 'review') { c.save(); c.globalAlpha = 0.9; bits(c, t * 0.55, W, H, 34); c.restore(); }

    // avishovedet
    const top = Math.max(46, H * 0.075); c.fillStyle = PAPER; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); for (let i = 24; i >= 0; i--) c.lineTo(i / 24 * W, top + (hash(i * 3) - 0.5) * 9); c.fill();
    c.fillStyle = INK; c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = `700 ${top * 0.66}px ${GOTH}`; c.fillText(MAST, mid, top * 0.5); c.font = `800 ${top * 0.32}px ${SANS}`;
    c.textAlign = 'left'; c.fillText(s.phase === 'q' ? `Sang ${s.n} af ${s.total}` : 'Årgang 2026', 24, top * 0.5); c.textAlign = 'right'; if (s.phase !== 'lobby') c.fillText(`Kode ${s.code}`, W - 24, top * 0.5);

    const disk = Math.min((floor - top - (s.teams.length ? H * 0.24 : 0)) * 0.222, W * 0.12); // pladen må ikke ramme svarene
    if (s.phase === 'q') { // pladen kører kun, når musikken gør
      speed = lerp(speed, s.playing ? 3.3 : 0, 1 - Math.exp(-dt * 3)); angle += speed * dt; const beat = s.playing && !calm ? Math.abs(Math.sin(t * TAU)) : 0, r = s.quiz ? disk : Math.min(H * 0.36, W * 0.24), x = s.quiz ? W - r * 1.3 : W - r * 0.86, y = s.quiz ? top + r * 1.06 : top + (floor - top) * 0.44, inn = outBack(prog(d, 0.25, 0.9)); disc = { x, y, r }; arm = clamp(arm + (s.playing || s.cue ? dt : -dt) / 0.6);
      c.save(); c.translate(x + (1 - inn) * r * 2.4, y); c.scale(r / 200 * (1 + beat * 0.025), r / 200 * (1 + beat * 0.025));
      c.save(); c.rotate(Math.round(angle * 9) / 9); put(c, record(((s.n - 1) * 5) % DISCS.length, 2)); c.restore();
      const lift = 1 - prog(arm, 0.65, 1), swing = lerp(0.8, 0.02, inOut(prog(arm, 0, 0.7))) + beat * 0.012; // nålen løftes først og svinger så væk, og omvendt tilbage
      c.save(); c.translate(-168, -196); c.lineCap = 'round'; c.lineJoin = 'round'; for (const [w, f, off] of [[17, 'rgba(0,0,0,.3)', 6 + 20 * lift], [26, '#fff', 0], [13, INK, 0]]) { c.save(); c.translate(off * 0.6, off); c.rotate(swing); c.scale(1 + 0.07 * lift, 1 + 0.07 * lift); c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.lineTo(20, 118); c.lineTo(72, 150); c.stroke(); if (f === INK) { c.translate(72, 150); c.rotate(-1); c.fillStyle = RED; c.fillRect(-13, -9, 26, 34); } c.restore(); } c.fillStyle = RED; c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.fill(); c.restore(); c.restore();
      if (s.playing && !calm) for (let i = 0; i < 9; i++) { const q = t * 0.42 + i / 9, k = q % 1, e = Math.floor(q) * 13 + i * 7, z = 46 * u0 * (0.8 + hash(e)); c.save(); c.globalAlpha = clamp(k * 8) * clamp((1 - k) * 4); c.translate(x - r * 0.5 - k * W * (0.22 + 0.4 * hash(e + 1)), y - r * 0.2 - Math.sin(k * 3) * H * 0.3 * (hash(e + 2) - 0.25)); c.rotate((hash(e + 3) - 0.5) * 1.2 + Math.sin(tick(t, 8) + i) * 0.12); c.fillStyle = [PAPER, '#fff', INK][i % 3]; c.fillRect(-z / 2, -z * 0.6, z, z * 1.2); c.fillStyle = i % 3 === 2 ? PAPER : INK; c.font = `900 ${z}px ${SANS}`; c.textAlign = 'center'; c.fillText(i % 2 ? '♪' : '♫', 0, 0); c.restore(); }
    }

    // holdene står på kanten
    const heads = s.teams.reduce((a, x) => a + Math.max(1, x.members.length), 0), gap = 34, tall = s.quiz ? 0.24 : s.phase === 'lobby' ? 0.27 : 0.31, u = heads ? Math.min(H * tall / 205, W * 0.95 / (heads * 100 + s.teams.length * gap), 1.9) : 1; let px = mid - (heads * 100 + (s.teams.length - 1) * gap) * u / 2;
    s.teams.forEach((x, ti) => {
      const n = Math.max(1, x.members.length), cx = px + n * 50 * u, ok = s.done.has(x.id); if (!joined.has(x.id)) joined.set(x.id, t + 0.2 + (ti % 10) * 0.1); if (ok && !done.has(x.id)) done.set(x.id, t); if (!ok) done.delete(x.id);
      const at = done.get(x.id), hop = at > 0 ? Math.sin(prog(t, at, at + 0.5) * Math.PI) * 60 : 0, inn = outBack(prog(t, joined.get(x.id), joined.get(x.id) + 0.45)); if (inn > 0) {
        x.members.forEach((m, i) => { const f = tick(t + hash(ti * 7 + i), s.playing ? 8 : 5), up = ok || s.phase === 'review'; c.save(); c.globalAlpha = x.online === false ? 0.45 : 1; c.translate(px + (i + 0.5) * 100 * u, floor - 8 - 34 * u - (hop + (f % 2) * (s.playing ? 13 : up ? 9 : 4)) * u); c.scale(u * inn, u * inn); c.rotate((hash(f + i * 5 + ti) - 0.5) * (s.playing ? 0.2 : 0.1)); put(c, folk(t, { char: m.char ?? 0, seed: ti * 9 + i }, up ? 'cheer' : 'idle', u * Math.min(devicePixelRatio, 2))); c.restore(); });
        headline(c, amp(x.name), cx, floor - 8 - 14 * u, Math.max(17, 25 * u), { max: (n * 100 + gap - 6) * u, bg: ok ? INK : '#fff', fg: ok ? PAPER : INK, font: SANS, weight: 900, rot: (hash(ti) - 0.5) * 0.05, scale: inn });
        if (ok && s.phase === 'q') { const k = prog(t, at, at + 0.2); c.save(); c.translate(cx, floor - 78 * u); c.rotate(-0.13); c.scale(lerp(2.4, 1, outCubic(k)), lerp(2.4, 1, outCubic(k))); c.globalAlpha = k; const z = Math.max(18, 30 * u); c.font = `900 ${z}px ${SANS}`; c.textAlign = 'center'; const w = c.measureText('SVARET').width + z * 0.7; c.fillStyle = PAPER; c.fillRect(-w / 2, -z * 0.75, w, z * 1.5); c.strokeStyle = c.fillStyle = RED; c.lineWidth = z * 0.14; c.strokeRect(-w / 2, -z * 0.75, w, z * 1.5); c.fillText('SVARET', 0, z * 0.06); c.restore(); }
        if (at > 0) burst(c, t, at, cx, floor - 110 * u, { n: 36, seed: ti + 3, speed: 520 * u0, size: 9, life: 1.4, colors: [PAPER, INK, ...FIELDS] });
      }
      px += (n * 100 + gap) * u;
    });

    const body = floor - top - (heads ? H * tall : 0);
    if (s.phase === 'lobby') {
      if (link !== s.join || !grid) { link = s.join; grid = qr(link); }
      const q = grid ? Math.min(body * 0.74, W * 0.34) : 0, left = grid ? (W - q) / 2 - W * 0.03 : mid, y = top + body * 0.5, max = W - q - W * 0.13;
      const shortUrl = (s.join || '').replace(/^https?:\/\//, '').replace(/\/nytaar\?k=.*/, '/nytår');
      headline(c, 'Spilkode', left, y - body * 0.34, body * 0.09, { max, bg: INK, fg: PAPER, rot: -0.02, scale: outBack(prog(d, 0.3, 0.7)) });
      ransom(c, s.code, left, y - body * 0.04, body * 0.38, d - 0.5, { max, seed: 5 });
      if (shortUrl) headline(c, shortUrl, left, y + body * 0.21, Math.min(body * 0.068, 38 * u0), { max, bg: '#fff', fg: INK, font: SANS, weight: 800, rot: 0, scale: outBack(prog(d, 0.85, 1.25)) });
      headline(c, heads ? s.waiting ? `${heads} tilmeldt` : `${s.teams.length} hold er klar` : 'Venter på spillere', left, y + body * 0.37, body * 0.09, { max, rot: 0.012, scale: outBack(prog(d, 1.1, 1.5)) });
      if (grid) {
        c.save(); c.translate(Math.round(W - q / 2 - W * 0.05), Math.round(y));
        const z = outBack(prog(d, 0.7, 1.15)); c.scale(z, z);
        const hBox = q * 1.13;
        c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(-q / 2 + 9, -hBox / 2 + 11, q, hBox);
        c.fillStyle = '#fff'; c.fillRect(-q / 2, -hBox / 2, q, hBox);
        c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-q / 2, -hBox / 2, q, hBox);
        const margin = 4, totalM = grid.length + 2 * margin, p = q / totalM;
        const x0 = -q / 2, y0q = -hBox / 2;
        c.fillStyle = '#000';
        grid.forEach((row, i) => row.forEach((on, j) => {
          if (!on) return;
          const px0 = Math.round(x0 + (j + margin) * p), px1 = Math.round(x0 + (j + margin + 1) * p);
          const py0 = Math.round(y0q + (i + margin) * p), py1 = Math.round(y0q + (i + margin + 1) * p);
          c.fillRect(px0, py0, px1 - px0, py1 - py0);
        }));
        c.fillStyle = INK; c.font = `900 ${Math.max(14, q * 0.072)}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('Scan med kameraet', 0, hBox / 2 - q * 0.068);
        c.restore();
      }
    } else if (s.quiz) { // overskrift, fire svar og nedtælling. Sang og nyhed først ved afsløringen
      const z = s.quiz, over = z.right !== undefined, y0 = top + body * 0.268, big = Math.min(body * 0.118, 80 * u0), left = clamp(z.ends ? z.ends - s.now : z.left, 0, z.len), sec = Math.ceil(left / 1000);
      if (over && !shownAt) shownAt = t; if (!over) shownAt = 0; const e = shownAt ? t - shownAt : 0, pop = over ? outBack(prog(e, 0.5, 0.8)) : outBack(prog(d, 0.45, 0.75)), hx = W * 0.335, hm = W * 0.56, say = over ? s.news : s.ask;
      headline(c, over ? `♪ ${s.song.title} – ${s.song.artist}` : s.cat + (s.sub ? ' · ' + s.sub : ''), hx, top + body * 0.055, Math.min(32 * u0, body * 0.055), { max: hm, bg: INK, fg: over ? '#ffd21f' : PAPER, font: SANS, weight: 800, rot: 0.008, scale: pop });
      if (!over && say.length < 15) ransom(c, say, hx, y0, Math.min(body * 0.22, 140 * u0), d - 0.6, { max: hm, rot: -0.02, seed: 3 + s.n % 9 }); else headline(c, say, hx, y0, big, { max: hm, lines: say.length > 56 ? 3 : 2, rot: -0.012, scale: pop });
      const bw = W * 0.455, bh = body * 0.235;
      const optX = idx => W * (z.opts.length === 3 && idx === 2 ? 0.5 : idx % 2 ? 0.74 : 0.26);
      z.opts.forEach((o, i) => {
        const inn = outBack(prog(d, 1 + i * 0.16, 1.35 + i * 0.16)); if (inn <= 0) return; const right = i === z.right, dim = over && !right && !z.trend, x = optX(i), y = top + body * (i < 2 ? 0.588 : 0.858), k = over ? prog(e, 0, 0.3) : 0, late = over ? prog(e, 0.25 + i * 0.12, 0.45 + i * 0.12) : 0;
        c.save(); c.translate(x, y); c.rotate((hash(i + s.n) - 0.5) * 0.02 + (dim ? k * (hash(i) - 0.5) * 0.03 : 0)); const size = inn * (right ? 1 + 0.03 * k + 0.008 * Math.sin(t * 7) * k : dim ? 1 - 0.07 * k : 1); c.scale(size, size);
        c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(-bw / 2 + 8, -bh / 2 + 10, bw, bh); c.fillStyle = dim ? '#c9c5bb' : over && right ? '#45d06e' : HUES[i]; c.beginPath(); for (let j = 0; j <= 14; j++) c.lineTo(-bw / 2 + j / 14 * bw, -bh / 2 + (hash(i * 40 + j) - 0.5) * 7); for (let j = 14; j >= 0; j--) c.lineTo(-bw / 2 + j / 14 * bw, bh / 2 + (hash(i * 40 + j + 20) - 0.5) * 7); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = 9 * u0; c.stroke(); c.fill();
        ransom(c, 'ABCD'[i], -bw / 2 + bh * 0.46, 0, bh * 0.68, 9, { seed: i * 3 + 1, look: i === 3 ? [SERIF, 400, INK, PAPER] : undefined }); headline(c, o, bh * 0.4, -bh * 0.15 * k, Math.min(bh * 0.36, 46 * u0) * (1 - 0.18 * k), { max: bw - bh * 1.05, lines: o.length > 34 ? 3 : 2, bg: null, fg: dim ? '#6b675f' : INK, font: SANS, weight: 900 });
        if (late > 0) { const place = z.trend ? z.ranks[i] + 1 : 0, word = z.trend ? `${place}. PLADS` : right ? 'RIGTIGT' : 'FORKERT', q = lerp(2.6, 1, outCubic(late)); const full = right || z.trend ? `${word}: ${z.count[i]} hold` : word, zz = bh * 0.235; c.font = `900 ${zz}px ${SANS}`; c.translate(bw / 2 - c.measureText(full).width / 2 - zz * 0.8, bh * 0.31); c.rotate(-0.025); c.scale(q, q); c.globalAlpha = late; headline(c, full, 0, 0, zz, { bg: right ? '#16803c' : z.trend ? INK : RED, fg: right ? '#fff' : z.trend ? '#ffd21f' : '#fff', font: SANS, weight: 900 }); }
        c.restore();
      });
      if (!over && d > 0.6) { const hot = sec <= 5 && !calm, pulse = hot ? 1 + 0.16 * (1 - (left / 1000) % 1) : 1; headline(c, String(sec), W - disk * 3.4, top + disk * 1.06, Math.min(104 * u0, disk * 1.05), { bg: hot ? RED : INK, fg: hot ? '#fff' : '#ffd21f', rot: -0.04, scale: pulse, seed: 4 }); }
      if (shownAt > 0 && z.right >= 0) { burst(c, t, shownAt + 0.1, optX(z.right), top + body * (z.right < 2 ? 0.588 : 0.858), { n: 110, seed: s.n, speed: W * 0.6, size: 12, life: 2, colors: [PAPER, INK, ...FIELDS] }); misprint(c, W, H, e - 0.1, 1.2); }
    } else if (s.phase === 'q') {
      const x = W * 0.36, max = W * 0.6, y = top + body * 0.42, z = Math.min(body * 0.52, 260 * u0 * 1.2), words = s.cat.split(' '), long = words.length > 1 && s.cat.length > 9, rows = long ? [words[0], words.slice(1).join(' ')] : [s.cat], zz = long ? z * 0.72 : z;
      rows.forEach((w, i) => ransom(c, w, x, y + (i - (rows.length - 1) / 2) * zz * 1.12, zz, d - 0.45 - i * 0.2, { max, rot: -0.03, seed: 3 + s.n % 9 }));
      if (s.sub) headline(c, s.sub, x + W * 0.02, y + rows.length * zz * 0.56 + body * 0.13, Math.min(body * 0.2, 74 * u0), { max, bg: INK, fg: PAPER, rot: 0.018, scale: outBack(prog(d, 0.95, 1.25)) });
      const all = s.teams.length && done.size === s.teams.length; if (all && !allAt) allAt = t; if (!all) allAt = 0; const say = !s.open ? 'Lukket for svar' : all ? 'Alle har svaret' : '';
      if (say) { const a = allAt > 0 && s.open ? prog(t, allAt + 0.35, allAt + 0.6) : 1; if (a > 0) headline(c, say, W * 0.79, top + body * 0.9, 62 * u0, { max: W * 0.4, bg: RED, fg: '#fff', font: SANS, weight: 900, rot: -0.035, scale: lerp(2, 1, outCubic(a)) }); }
      if (allAt > 0) { burst(c, t, allAt + 0.4, mid, H * 0.5, { n: 130, seed: s.n, speed: W * 0.8, size: 13, life: 2.4, colors: [PAPER, INK, ...FIELDS] }); misprint(c, W, H, t - allAt - 0.4, 1); }
      if (d > 0.45) misprint(c, W, H, d - 0.45 - s.cat.length * 0.035, 0.8);
    } else {
      const [a, b] = s.phase === 'ready' ? ['Gør jer klar', 'Første sang er på vej'] : ['Deadline!', 'Svarene er afleveret. Redaktionen gør forsiden klar'];
      ransom(c, a, mid, top + body * 0.42, Math.min(body * 0.55, W * 0.13), d - 0.4, { max: W * 0.92, rot: -0.02, seed: 4 }); headline(c, b, mid, top + body * 0.83, 62 * u0, { max: W * 0.9, bg: INK, fg: PAPER, rot: 0.012, scale: outBack(prog(d, 1, 1.35)) });
    }

    // løbebåndet
    c.fillStyle = INK; c.fillRect(0, floor, W, foot + 1); c.fillStyle = RED; c.fillRect(0, floor, W, 5); c.font = `800 ${foot * 0.38}px ${SANS}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    const news = [s.phase === 'q' ? `${done.size} af ${s.teams.length} hold har svaret` : s.phase === 'lobby' ? grid ? 'Scan QR-koden med din telefon' : `Spilkode ${s.code}` : 'Hold godt fast i avisen', 'Jo hurtigere svar, jo flere point', ...(s.kort ? ['Et kort kan afbryde udsendelsen når som helst'] : []), ...LINES], pad = foot * 0.9, wide = news.map(x => c.measureText(x).width + pad), sum = wide.reduce((a, b) => a + b); let q = calm ? 24 : -((t * 85 * u0) % sum);
    for (let i = 0; q < W; i = (i + 1) % news.length) { if (q + wide[i] > 0) { c.fillStyle = PAPER; c.fillText(news[i], q, floor + foot * 0.54); c.fillStyle = '#ffd21f'; c.fillRect(q + wide[i] - pad * 0.62, floor + foot * 0.46, foot * 0.16, foot * 0.16); } q += wide[i]; }
    grain(c, W, H, t);
  });
  return () => { stop(); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('click', click); canvas.style.cursor = ''; };
}
