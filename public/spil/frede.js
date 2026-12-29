// Krudtminister Frede + fyrværkerikasse & krudt-jetpack i avis-papirklipstil.
import { TAU, hash } from './fx.js';
import { INK, RED, SANS, tick, cutout, put } from './paper.js';

const P = (c, pts, col) => { c.beginPath(); for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); };
const R = (c, x, y, w, h, col, r = 0) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); };
const O = (c, x, y, rx, ry, col) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = col; c.fill(); };

// Frede som papirdukke (lyst tilbagestrøget hår, mørkegrå blazer, åben hvid skjorte, sikkerhedsbriller, gult KRUDTMINISTER-bånd)
export function fredeCut(state = 'cheer') {
  return cutout('krudtminister-frede-' + state, 160, 210, 80, 186, 2, c => {
    const up = state === 'cheer' ? 1 : state === 'light' ? 0.55 : 0;
    // Ben & sko
    for (const s of [-1, 1]) {
      c.strokeStyle = '#2a2d33'; c.lineWidth = 10; c.lineCap = 'round';
      c.beginPath(); c.moveTo(s * 8, -34); c.lineTo(s * 10, -4); c.stroke();
      c.strokeStyle = INK; c.lineWidth = 8;
      c.beginPath(); c.moveTo(s * 10, -3); c.lineTo(s * 15, -3); c.stroke();
    }
    // Arme (mørkegrå blazer-ærmer)
    for (const s of [-1, 1]) {
      const ex = s * (up > 0.7 ? 32 : 27), ey = up > 0.7 ? -68 : -48;
      const hx = s * (up > 0.7 ? 35 : state === 'light' && s === 1 ? 38 : 25);
      const hy = up > 0.7 ? -92 : state === 'light' && s === 1 ? -58 : -34;
      c.strokeStyle = '#4a4e54'; c.lineWidth = 9; c.lineCap = 'round';
      c.beginPath(); c.moveTo(s * 16, -58); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke();
      O(c, hx, hy, 5.5, 5.5, '#f2c0a0');
      // Lighter med flamme i højre hånd når han tænder!
      if (state === 'light' && s === 1) {
        R(c, hx + 2, hy - 10, 8, 12, RED, 2);
        R(c, hx + 3, hy - 13, 6, 4, '#cfd6dd', 1);
        O(c, hx + 6, hy - 18, 4.5, 7, '#ff8a1f');
        O(c, hx + 6, hy - 17, 2.2, 4, '#ffe45c');
      }
    }
    // Mørkegrå blazer + åben hvid skjorte
    R(c, -19, -66, 38, 36, '#4a4e54', 9);
    P(c, [-9, -66, 9, -66, 4, -30, -4, -30], '#fff');
    P(c, [-10, -66, -3, -54, -12, -52], '#3a3e44');
    P(c, [10, -66, 3, -54, 12, -52], '#3a3e44');
    // Åben hvid skjortekrave
    P(c, [-8, -66, 0, -56, -10, -58], '#eef2f5');
    P(c, [8, -66, 0, -56, 10, -58], '#eef2f5');
    // Gult KRUDTMINISTER-bånd skråt over blazeren
    P(c, [-18, -60, -10, -64, 19, -36, 11, -30], '#ffd21f');
    c.save(); c.translate(0, -48); c.rotate(0.72);
    c.font = `900 6.5px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK;
    c.fillText('KRUDT', 0, 0);
    c.restore();

    // Hoved
    c.save(); c.translate(0, -88);
    O(c, -21, 0, 6, 7.5, '#f2c0a0'); O(c, 21, 0, 6, 7.5, '#f2c0a0');
    O(c, 0, 0, 21, 25, '#f2c0a0');
    // Øjne & smil
    for (const x of [-8.5, 8.5]) { O(c, x, -4, 3.6, 3.6, INK); O(c, x + 1.1, -5.2, 1.1, 1.1, '#fff'); }
    c.fillStyle = INK; c.beginPath(); c.arc(0, 8, 8, 0.1, Math.PI - 0.1); c.closePath(); c.fill();
    P(c, [-6, 9, 6, 9, 4.5, 12, -4.5, 12], '#fff');
    // Lyst, tilbagestrøget hår (som på billedet!)
    P(c, [-22, -7, -24, -20, -15, -31, 4, -34, 21, -27, 25, -14, 22, -6, 17, -17, 4, -21, -11, -19, -18, -14], '#d8b97c');
    P(c, [-16, -24, -4, -32, 14, -29, 20, -21, 4, -23], '#ebd4a0');
    // Øjenbryn
    for (const s of [-1, 1]) { c.strokeStyle = '#9c7e4c'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(s * 14, -12); c.lineTo(s * 4, -13); c.stroke(); }
    // Sikkerhedsbriller over øjnene (gennemsigtigt lyseblåt glas + sort rem)
    R(c, -22, -10, 44, 12, 'rgba(143,211,240,.52)', 4);
    c.strokeStyle = '#1e2228'; c.lineWidth = 2.4; c.strokeRect(-20, -10, 18, 12); c.strokeRect(2, -10, 18, 12);
    c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-16, -7); c.lineTo(-10, -7); c.moveTo(6, -7); c.lineTo(12, -7); c.stroke();
    c.restore();
  }, 4);
}

export function drawFrede(c, t, x, y, state = 'cheer', scale = 1, rot = 0) {
  const bob = Math.abs(Math.sin(t * 7)) * (state === 'cheer' ? 8 : 2);
  c.save(); c.translate(x, y - bob); c.rotate(rot); c.scale(scale, scale);
  put(c, fredeCut(state), 5);
  c.restore();
}

// Kæmpe kasse nytårskrudt med raketter og batterier
export const krudtKasse = () => cutout('krudt-kasse', 190, 190, 95, 176, 2, c => {
  // Raketter der stikker op af kassen
  const rockets = [[-46, -110, -0.22, RED], [-18, -128, -0.06, '#ffd21f'], [16, -124, 0.08, '#2f8bff'], [44, -106, 0.24, '#ff6a00']];
  for (const [rx, ry, rot, col] of rockets) {
    c.save(); c.translate(rx, ry); c.rotate(rot);
    R(c, -2, 0, 4, 70, '#b98a4a');
    R(c, -10, -34, 20, 44, col, 3);
    R(c, -10, -16, 20, 8, '#fff');
    P(c, [-13, -34, 0, -56, 13, -34], INK);
    c.restore();
  }
  // Selve krudtkassen
  R(c, -66, -72, 132, 72, '#c89b5b', 6);
  R(c, -66, -72, 132, 14, '#a87d42', 4);
  R(c, -56, -50, 112, 34, '#ffd21f', 3);
  c.font = `900 13px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK;
  c.fillText('KRUDTMINISTER', 0, -38);
  c.font = `900 11px ${SANS}`; c.fillStyle = RED;
  c.fillText('100% LOVLIGT*', 0, -24);
}, 5);

// Fyrværkeri-jetpack (4 raketter tapet sammen på ryggen!)
export const jetpack = () => cutout('krudt-jetpack', 140, 170, 70, 110, 2, c => {
  for (const [x, col] of [[-26, RED], [-9, '#ffd21f'], [9, '#2f8bff'], [26, '#ff6a00']]) {
    R(c, x - 9, -56, 18, 76, col, 3);
    R(c, x - 9, -24, 18, 8, '#fff');
    P(c, [x - 11, -56, x, -78, x + 11, -56], INK);
  }
  // Sølv gaffatape hen over raketterne
  R(c, -38, -36, 76, 12, '#cfd6dd', 2);
  R(c, -38, -6, 76, 12, '#cfd6dd', 2);
  c.font = `900 9px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK;
  c.fillText('FREDE JETPACK', 0, -30);
}, 4);

// Kæmpe klassisk nytårsraket (mørkeblå/sølv med nytårsstjerner og træpind)
export const giantRocket = () => cutout('krudt-kaemperaket', 320, 150, 160, 75, 2, c => {
  // Kraftig træpind bagud
  R(c, -152, -5, 92, 10, '#b98a4a', 3);
  R(c, -152, -5, 92, 4, '#d6aa6b', 2);
  // Styre-finner i sølv/blå
  P(c, [-66, -24, -92, -46, -42, -24], '#cfd6dd');
  P(c, [-66, 24, -92, 46, -42, 24], '#cfd6dd');
  // Selve raketkroppen: klassisk nytårs-blå med hvide/lyseblå striber og stjerner
  R(c, -70, -28, 154, 56, '#1e3a8a', 8);
  R(c, -56, -28, 12, 56, '#e8eef5');
  R(c, 54, -28, 12, 56, '#e8eef5');
  R(c, -44, -28, 6, 56, '#60a5fa');
  R(c, 48, -28, 6, 56, '#60a5fa');
  // Små hvide stjerner langs kroppen
  const star = (sx, sy, r) => {
    c.fillStyle = '#fff'; c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r;
      i ? c.lineTo(sx + Math.cos(a) * q, sy + Math.sin(a) * q) : c.moveTo(sx + Math.cos(a) * q, sy + Math.sin(a) * q);
    }
    c.closePath(); c.fill();
  };
  star(-24, -15, 7); star(30, -15, 7); star(-24, 15, 6); star(30, 15, 6);
  // Etiket i midten
  R(c, -18, -14, 42, 28, '#fff', 4);
  c.font = `900 10px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK;
  c.fillText('NYTÅR', 3, -4);
  c.fillText('2027', 3, 7);
  // Spids mørkeblå/sølv næsekegle
  P(c, [82, -33, 146, 0, 82, 33], '#e8eef5');
  P(c, [104, -22, 146, 0, 104, 22], '#1e3a8a');
  // Dyse bagtil
  P(c, [-70, -18, -86, -24, -86, 24, -70, 18], '#343840');
}, 5);

// Enkelt flyvende nytårsraket
export const flyRocket = (col = RED) => cutout('fly-raket-' + col, 80, 140, 40, 80, 2, c => {
  R(c, -2, 0, 4, 52, '#b98a4a');
  R(c, -11, -38, 22, 46, col, 3);
  R(c, -11, -18, 22, 8, '#ffd21f');
  P(c, [-14, -38, 0, -64, 14, -38], INK);
}, 3);

// Gnist- og flammejet under raketter / jetpack
export function jetFlames(c, t, x, y, scale = 1) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  const f = tick(t, 20);
  for (let i = 0; i < 6; i++) {
    const dx = (i - 2.5) * 9, len = 46 + 42 * hash(i * 7 + f);
    P(c, [dx - 9, 0, dx + 9, 0, dx + (hash(i + f) - 0.5) * 14, len], i % 2 ? '#ff6a00' : '#ffd21f');
    P(c, [dx - 4, 0, dx + 4, 0, dx, len * 0.55], '#fff6c2');
  }
  c.restore();
}
