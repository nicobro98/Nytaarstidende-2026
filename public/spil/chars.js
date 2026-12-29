// De figurer spillerne vælger imellem. Alle er tegnet i hånden som papirdukker.
// Fødderne står i (0,0), hovedets midte er (0,-88), og øjnene sidder altid i (±9,-92), så briller og flammer passer.
import { TAU, clamp, lerp, hash } from './fx.js';
import { pitchfork } from './folk.js';

const INK = '#141414';
const P = (c, col, ...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); };
const O = (c, col, x, y, rx, ry = rx, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, TAU); c.fillStyle = col; c.fill(); };
const L = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const R = (c, col, x, y, w, h, r = 0) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); };
const T = (c, s, x, y, z, col) => { c.font = `900 ${z}px "Libre Franklin", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };
const glasses = (c, col = INK) => { c.strokeStyle = col; c.lineWidth = 2.6; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 9, -4, 8, 0, TAU); c.stroke(); } L(c, col, 2.6, -1, -4, 1, -4); };
const brows = (c, col, y = -14, tilt = 0) => { for (const s of [-1, 1]) L(c, col, 3.4, s * 4, y + tilt, s * 15, y - tilt); };
const face = (c, skin, rx = 23, ry = 26) => { for (const s of [-1, 1]) O(c, skin, s * rx, 0, 5, 7); O(c, skin, 0, 0, rx, ry); };
const suit = (c, w, tie, shirt = '#fff') => { P(c, shirt, -9, -64, 9, -64, 0, -38); if (tie) P(c, tie, -3.5, -62, 3.5, -62, 5, -36, 0, -28, -5, -36); };

// w = halv kropsbredde, back/head/front tegnes bag, som og foran ansigtet (nulpunkt i hovedets midte), body oven på kroppen (fødder i 0)
const C = [
  { name: 'Christian Eriksen', skin: '#f4c29f', shirt: '#d8001d', legs: '#d8001d', shoes: '#d96b52', w: 17, body: c => { c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, -64, 7.5, 0.15, Math.PI - 0.15); c.stroke(); for (const s of [-1, 1]) { L(c, '#fff', 2.2, s * 11, -64, s * 14, -62, s * 11, -60); L(c, '#fff', 2.2, s * 14, -63, s * 17, -61, s * 14, -59); } T(c, '10', 0, -47, 16, '#fff'); O(c, '#fff', 10, -57, 3); O(c, '#d8001d', 10, -57, 1.5); R(c, '#fff', -17, -36, 34, 12, 2); for (const s of [-1, 1]) L(c, '#d8001d', 2, s * 13, -34, s * 15, -31, s * 13, -28); L(c, '#d0d5dd', 2, 0, -30, 0, -24); }, head: c => { face(c, '#f4c29f', 21, 25); P(c, '#a3825c', -18, 7, -11, 14, 0, 11, 11, 14, 18, 7, 15, 20, 0, 26, -15, 20); }, front: c => { P(c, '#a3825c', -21, -5, -22, -16, -16, -24, -7, -26, 7, -26, 16, -24, 22, -16, 21, -5, 19, -15, 13, -18, 6, -22, -6, -22, -13, -18, -19, -15); brows(c, '#856542', -12, 0); }, my: 14 },
  { name: 'Fødevarechecken', skin: '#f7c331', shirt: '#141414', legs: '#141414', w: 34, body: c => { R(c, '#f7c331', -34, -72, 68, 42, 2); R(c, '#b5d96c', -30, -72, 60, 38, 1); L(c, INK, 2.6, -34, -72, -34, -30, 34, -30, 34, -72); T(c, '2.500 KR.', 0, -55, 12.5, INK); L(c, INK, 1.8, -26, -40, -22, -42, -18, -39, -14, -41, -10, -39, -6, -41); L(c, INK, 1.8, 5, -37, 26, -37); L(c, INK, 2, 7, -41, 10, -45, 12, -38, 16, -44, 19, -39, 23, -43, 26, -39); }, head: c => { R(c, '#f7c331', -34, -30, 68, 50, 2); R(c, '#b5d96c', -30, -26, 60, 46, 1); L(c, INK, 2.6, -34, 20, -34, -30, 34, -30, 34, 20); R(c, '#f7c331', -26, -22, 12, 9, 1); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-26, -22, 12, 9); L(c, INK, 1.8, -10, -20, -6, -22, -2, -19, 2, -21, 6, -19, 10, -21); L(c, INK, 1.8, 15, -21, 19, -23, 23, -20, 27, -22); }, white: true, my: 9 },
  { name: 'Emmanuel Macron', skin: '#f0baa0', shirt: '#1b2240', legs: '#141a32', w: 17, body: c => { suit(c, 17, '#162552', '#fff'); for (const y of [-56, -49, -42, -35]) O(c, '#6ea4ff', 0, y, 1.4); O(c, '#e2001f', 9, -53, 2.6); }, back: c => O(c, '#4a382c', 0, -8, 25, 23), head: c => { face(c, '#f0baa0', 21, 25); for (const s of [-1, 1]) R(c, '#5c5550', s < 0 ? -21 : 18, -4, 3, 10, 1); }, front: c => { P(c, '#4a382c', -22, -6, -24, -19, -15, -31, 4, -33, 21, -26, 24, -14, 22, -5, 17, -17, 4, -22, -10, -20, -18, -15); L(c, '#6d5747', 2, -14, -25, 12, -26); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 2, -9); c.quadraticCurveTo(s * 11, -11, s * 19, -8); c.quadraticCurveTo(s * 20, 4, s * 11, 6); c.quadraticCurveTo(s * 3, 5, s * 2, -4); c.closePath(); c.fillStyle = '#1e6bff'; c.fill(); c.strokeStyle = '#e2e8f0'; c.lineWidth = 2; c.stroke(); P(c, '#99dcff', s * 5, -7, s * 12, -8, s * 8, 2, s * 4, 1); L(c, '#e2e8f0', 2, s * 19, -6, s * 23, -4); } L(c, '#e2e8f0', 2, -14, -10, 14, -10); L(c, '#e2e8f0', 2, -3, -6, 3, -6); }, my: 14 },
  { name: 'Ulven', skin: '#6d6d72', shirt: '#6d6d72', legs: '#4b4b50', w: 18, body: c => { P(c, '#d9d9d9', -10, -64, 10, -64, 6, -36, 0, -30, -6, -36); }, tail: '#6d6d72', head: c => { P(c, '#55555a', -30, -52, -8, -26, -30, -6); P(c, '#55555a', 30, -52, 8, -26, 30, -6); P(c, '#ff9eb0', -25, -42, -13, -26, -25, -16); P(c, '#ff9eb0', 25, -42, 13, -26, 25, -16); P(c, '#77777d', -26, -22, 26, -22, 35, 8, 22, 10, 14, 26, 0, 32, -14, 26, -22, 10, -35, 8); P(c, '#e4e4e4', -20, 6, 0, -4, 20, 6, 10, 26, 0, 30, -10, 26); O(c, INK, 0, 8, 6, 4.5); }, front: c => brows(c, INK, -14, 3), my: 18, fang: true },
  { name: 'Rasmus Søndergaard', skin: '#f1bea0', shirt: '#1d332d', legs: '#c8c4b4', w: 18, body: c => { suit(c, 18, '#6c8294', '#fff'); for (const x of [-6, 6]) for (const y of [-43, -35]) O(c, '#dfe4e6', x, y, 1.7); P(c, '#dce5ec', 7, -54, 14, -55, 13, -51, 8, -51); },
    hand(c, hx, hy) {
      // Kamera i hånden, så det følger armen i alle animationer
      c.save(); c.translate(hx - 10, hy - 14);
      R(c, '#23262c', 0, 0, 24, 17, 3);
      L(c, '#23262c', 2.8, 4, 0, 7, -6, 18, -6, 20, 0);
      R(c, '#3d434f', 23, 3, 7, 11, 2);
      O(c, '#58b8ff', 30, 8.5, 2.8, 5);
      O(c, '#fff', 29.5, 6.8, 1.1);
      R(c, '#5ad1ff', -5, 2, 6, 10, 1.5);
      O(c, '#ff1e1e', 5, 4.5, 2.2);
      c.restore();
    },
    back: c => { c.strokeStyle = '#1b1e24'; c.lineWidth = 6.5; c.beginPath(); c.arc(0, -10, 29, Math.PI, 0); c.stroke(); c.strokeStyle = '#00d8ff'; c.lineWidth = 2; c.beginPath(); c.arc(0, -10, 29, Math.PI + 0.25, -0.25); c.stroke(); }, head: c => { face(c, '#f1bea0', 22, 25); }, front: c => { P(c, '#8b6a4b', -21, -10, -16, -18, -8, -12, 0, -19, 8, -12, 16, -18, 21, -10, 17, -18, -17, -18); c.beginPath(); c.arc(0, -17, 23, Math.PI, 0); c.closePath(); c.fillStyle = '#132d73'; c.fill(); P(c, '#f5f7fa', -12, -18, -10, -37, 0, -40, 10, -37, 12, -18); O(c, '#ffd21f', 0, -29, 6); P(c, '#e2001f', -10, -26, -5, -31, -1, -28, -5, -25); P(c, '#e2001f', 10, -26, 5, -31, 1, -28, 5, -25); P(c, '#132d73', -24, -17, 30, -17, 33, -12, -22, -13); L(c, '#e2001f', 2.2, -21, -13.5, 31, -13); brows(c, '#634a34', -11, 0); for (const s of [-1, 1]) { R(c, '#1e2128', s < 0 ? -31 : 20, -12, 11, 22, 5); R(c, '#00d8ff', s < 0 ? -29 : 25, -7, 4, 12, 2); } L(c, '#22252c', 2.8, -25, 6, -19, 13, -10, 13); O(c, '#141414', -9, 13, 3.2, 2.3); } },
  { name: 'Lucia fra GTA', skin: '#b9794c', shirt: '#f4f4f4', legs: '#5aa0e0', w: 14, bare: true, body: c => { R(c, '#b9794c', -14, -38, 28, 6); R(c, '#5aa0e0', -14, -34, 28, 6); L(c, '#ffd21f', 2, -6, -64, 0, -57, 6, -64); }, back: c => { P(c, '#2a1712', 12, -28, 36, -30, 42, 0, 34, 34, 24, 24, 26, -6); O(c, '#2a1712', 0, -8, 26, 25); }, head: c => { face(c, '#b9794c', 20, 24); O(c, '#d8405c', 0, 11, 6, 3.4); }, front: c => { P(c, '#3a2119', -22, 2, -24, -18, -8, -31, 12, -31, 25, -16, 21, 2, 15, -16, 0, -22, -15, -14); brows(c, '#2a1712', -14, 2); c.strokeStyle = '#ffd21f'; c.lineWidth = 2.6; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 22, 13, 5.5, 0, TAU); c.stroke(); } } },
  { name: 'Dolly Parton', skin: '#ffc7a3', shirt: '#ff4fa3', legs: '#ffc7a3', w: 14, body: c => { P(c, '#ff4fa3', -14, -44, 14, -44, 31, -14, -31, -14); for (let i = 0; i < 7; i++) L(c, '#fff', 3, -27 + i * 9, -16, -27 + i * 9, -8); for (let i = 0; i < 9; i++) O(c, '#fff', -20 + (i * 17) % 40, -24 - (i * 7) % 34, 1.8); },
    back: c => { for (const [x, y, r] of [[0, -28, 27], [-24, -18, 20], [24, -18, 20], [-30, 4, 18], [30, 4, 18], [-26, 24, 14], [26, 24, 14], [-12, -42, 16], [12, -42, 16]]) O(c, '#ffe27a', x, y, r); }, head: c => { face(c, '#ffc7a3', 20, 24); for (const s of [-1, 1]) O(c, '#ff9ac0', s * 13, 6, 4.5); }, front: c => { for (const [x, y, r] of [[-15, -22, 12], [0, -26, 13], [15, -22, 12]]) O(c, '#fff0b0', x, y, r); for (const s of [-1, 1]) O(c, '#58b8ff', s * 9, -11, 7, 3); O(c, '#e2001f', 0, 11, 6, 3); } },
  { name: 'Larven fra helvede', skin: '#ff8a1f', legs: null, w: 0, shirt: '#2b2b2b', body: c => { for (const [y, r, k] of [[-14, 23, 0], [-34, 21, 1], [-54, 19, 0]]) { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; L(c, '#fff', 1.8, Math.cos(a) * r, y + Math.sin(a) * r * 0.7, Math.cos(a) * (r + 10), y + Math.sin(a) * (r * 0.7 + 9)); } O(c, k ? '#ff8a1f' : '#2b2b2b', 0, y, r, r * 0.72); } for (const s of [-1, 1]) for (const y of [-8, -28]) O(c, '#ff5a00', s * 23, y, 5, 4); },
    head: c => { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; L(c, '#fff', 2, Math.cos(a) * 22, Math.sin(a) * 22, Math.cos(a + 0.1) * 36, Math.sin(a + 0.1) * 36); } L(c, INK, 4, -10, -22, -18, -44); L(c, INK, 4, 10, -22, 18, -44); O(c, '#e2001f', -18, -45, 5); O(c, '#e2001f', 18, -45, 5); O(c, '#ff8a1f', 0, 0, 27, 25); } },
  { name: 'Rasmus Wallbridge', skin: '#f0b89a', shirt: '#168838', legs: '#3466b8', shoes: '#f4f4f4', w: 19, body: c => { O(c, '#1c2420', 0, -64, 8, 3.5); R(c, '#214a8a', -19, -35, 38, 5, 2); }, back: c => O(c, '#b98f46', 0, -10, 24, 21), head: c => { face(c, '#f0b89a', 22, 25); }, front: c => { P(c, '#cfa352', -22, -7, -24, -19, -15, -30, 0, -32, 15, -30, 24, -19, 22, -7, 19, -16, 12, -19, 0, -20, -12, -19, -19, -16); for (const x of [-11, -3, 5, 12]) L(c, '#a87d35', 2, x, -29, x + 2, -21); brows(c, '#9b7435', -13, 0); for (const s of [-1, 1]) { const x = s < 0 ? -19 : 2; R(c, 'rgba(255,128,36,.52)', x, -11, 17, 14, 4); c.strokeStyle = INK; c.lineWidth = 3.2; c.beginPath(); c.roundRect(x, -11, 17, 14, 4); c.stroke(); O(c, '#fff', s < 0 ? -16.5 : 16.5, -8.5, 1); L(c, INK, 3, s * 19, -8, s * 23, -5); } L(c, INK, 3.2, -2, -7, 2, -7); }, my: 14 },
  { name: 'Bangaranga-kuglen', skin: '#c9cfd8', shirt: '#8b2fff', legs: '#ff4f9a', w: 13, body: c => { P(c, '#ff4f9a', -13, -64, 13, -64, 0, -40); for (let i = 0; i < 8; i++) O(c, '#ffd21f', -10 + (i * 13) % 22, -32 - (i * 11) % 24, 2); }, head: c => { L(c, INK, 3, 0, -30, 0, -50); c.save(); c.beginPath(); c.arc(0, -1, 31, 0, TAU); c.clip(); c.fillStyle = '#c9cfd8'; c.fillRect(-35, -35, 70, 70); for (let y = -4; y < 4; y++) for (let x = -4; x < 4; x++) R(c, ['#ff4f9a', '#eef2f7', '#5ad1ff', '#8f98a6', '#ffd21f', '#e2e6ee', '#a77bff'][Math.floor(hash(x * 7 + y * 31) * 7)], x * 9 + 1, y * 9 + 1, 7.6, 7.6); c.restore(); }, white: true },
  { name: 'Bad Bunny', skin: '#c98d5e', shirt: '#fff', legs: '#2f6bff', w: 17, body: c => { T(c, '64', 0, -48, 20, '#e2001f'); }, back: c => { for (const s of [-1, 1]) { O(c, '#f4f4f4', s * 13, -48, 9, 30, s * 0.16); O(c, '#ff8fb8', s * 13, -47, 4.5, 22, s * 0.16); } }, head: c => { face(c, '#c98d5e', 22, 25); P(c, '#2a1a12', -20, 4, -14, 12, 0, 8, 14, 12, 20, 4, 16, 20, 0, 27, -16, 20); }, front: c => { P(c, '#1d1310', -23, -6, -22, -22, -8, -29, 8, -29, 22, -22, 23, -6, 17, -16, -17, -16); }, cool: true },
  { name: 'Isbjørnen', skin: '#f2f6f8', shirt: '#f2f6f8', legs: '#dbe5ea', w: 24, body: c => { R(c, '#e2001f', -25, -68, 50, 10, 4); P(c, '#e2001f', 8, -60, 20, -60, 22, -34, 11, -34); R(c, '#fff', 9, -50, 12, 4); }, head: c => { for (const s of [-1, 1]) { O(c, '#f2f6f8', s * 21, -23, 10); O(c, '#9fb4c0', s * 21, -23, 5); } O(c, '#f7fafb', 0, 0, 30, 26); O(c, '#d3dfe5', 0, 11, 14, 11); O(c, INK, 0, 5, 6, 4.5); }, my: 15 },
  { name: 'Jonas Vingegaard', skin: '#f6c7a6', shirt: '#ff7fb0', legs: '#1c1c1f', w: 12, body: c => { R(c, '#fff', -12, -52, 24, 9); L(c, '#c22c6a', 2, 0, -64, 0, -34); R(c, '#1c1c1f', -12, -36, 24, 6); }, head: c => { face(c, '#f6c7a6', 18, 25); for (const s of [-1, 1]) L(c, INK, 2, s * 18, -12, s * 10, 22); }, front: c => { P(c, '#ff7fb0', -23, -12, -24, -26, -10, -42, 12, -42, 26, -28, 30, -14, 18, -17, -16, -17); for (const x of [-12, 0, 12]) P(c, INK, x - 3, -19, x + 3, -19, x + 2, -37, x - 2, -37); }, thin: true },
  { name: 'Sandormen', skin: '#d59a55', legs: null, w: 0, shirt: '#c98a45', body: c => { for (const [y, w] of [[0, 30], [-14, 27], [-28, 25], [-42, 24], [-56, 24]]) { P(c, y % 28 ? '#b57635' : '#d59a55', -w, y, w, y, w - 1, y - 18, -w + 1, y - 18); } P(c, '#f0cf96', -40, 2, -26, -12, -8, -4, 8, -10, 26, -12, 40, 2); }, head: c => { P(c, '#d59a55', -25, 26, -28, 0, -24, -22, 24, -22, 28, 0, 25, 26); O(c, '#b57635', 0, -24, 30, 15); O(c, '#4a1420', 0, -25, 24, 10.5); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, x = Math.cos(a), y = Math.sin(a); P(c, '#fff', x * 24 - 3, -25 + y * 10.5, x * 24 + 3, -25 + y * 10.5, x * 12, -25 + y * 4); } }, white: true },
  { name: 'Jensen Huang', skin: '#eebd8f', shirt: '#1c1c1f', legs: '#1c1c1f', w: 18, body: c => { P(c, '#3b3b40', -9, -64, 9, -64, 3, -32, -3, -32); L(c, '#cfcfcf', 2, -10, -62, -2, -34); L(c, '#cfcfcf', 2, 10, -62, 2, -34); R(c, '#76b900', 6, -52, 9, 7); for (const s of [-1, 1]) L(c, '#77777d', 2, s * 16, -58, s * 12, -40); }, head: c => face(c, '#eebd8f', 22, 25), front: c => { P(c, '#d4d6da', -24, -4, -27, -20, -14, -36, 6, -38, 24, -28, 27, -10, 23, -4, 18, -18, 2, -24, -12, -18, -20, -14); glasses(c); } },
  { name: 'Solformørkelsen', skin: '#ffb300', shirt: '#26233a', legs: '#26233a', w: 12, body: c => { for (let i = 0; i < 9; i++) O(c, '#ffe27a', -9 + (i * 7) % 19, -34 - (i * 11) % 28, 1.6); }, head: c => { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 40 : 47; P(c, i % 2 ? '#ff8a1f' : '#ffd21f', Math.cos(a - 0.16) * 27, Math.sin(a - 0.16) * 27, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a + 0.16) * 27, Math.sin(a + 0.16) * 27); } O(c, '#fff3b0', 0, 0, 31); O(c, '#17151f', -1, 0, 28); }, white: true, mouth: '#fff3b0' },
  { name: 'AGF-fanen', skin: '#f4bf98', shirt: '#fff', legs: '#1b2e52', bare: true, w: 19,
    body(c) {
      // Korte hvide trøjeærmer med mørkeblå/rød kant
      for (const s of [-1, 1]) {
        P(c, '#fff', s * 15, -64, s * 25, -56, s * 22, -47, s * 15, -52);
        L(c, '#1b2e52', 1.8, s * 25, -55, s * 22, -47.5);
        L(c, '#a51c30', 1, s * 24, -55.5, s * 21.3, -48);
      }
      // Mørkeblå polokrave + V-hals
      P(c, '#1b2e52', -11, -66, -3, -66, -5, -58, -12, -60);
      P(c, '#1b2e52', 11, -66, 3, -66, 5, -58, 12, -60);
      P(c, '#1b2e52', -4, -64, 4, -64, 0, -56);
      // AGF-skjold + guldstjerne på venstre bryst
      O(c, '#f4c430', 10, -59.5, 1.5);
      P(c, '#fff', 7, -57, 13, -57, 13, -52, 10, -49.5, 7, -52);
      P(c, '#c8102e', 7.5, -56.5, 12.5, -56.5, 12.5, -54, 7.5, -54);
      P(c, '#1f5fc4', 8, -54, 12, -54, 11.5, -51.5, 10, -50.5, 8.5, -51.5);
      // Mørkeblåt CERES-bånd hen over brystet
      P(c, '#1b2e52', -16, -45, -11, -45, -11, -36, -16, -36, -14, -40.5);
      P(c, '#1b2e52', 16, -45, 11, -45, 11, -36, 16, -36, 14, -40.5);
      R(c, '#1b2e52', -12, -46, 24, 10, 1);
      T(c, 'CERES', 0, -41, 7.2, '#fff');
    },
    head: c => { face(c, '#f4bf98', 24, 25); for (const s of [-1, 1]) { R(c, '#fff', s * 15 - 5, 3, 10, 3); R(c, '#1f5fc4', s * 15 - 5, 6, 10, 3); } },
    front: c => { P(c, '#5c3d24', -23, -6, -24, -19, -14, -29, 2, -31, 18, -26, 24, -15, 23, -5, 18, -16, 4, -21, -12, -19, -19, -14); brows(c, '#4a311c'); }, my: 13 },
  { name: 'Benzinpumpen', skin: '#e2001f', legs: null, w: 0, shirt: '#e2001f', body: c => { R(c, '#2b2b2b', -29, -8, 58, 8, 2); R(c, '#e2001f', -24, -70, 48, 64, 3); R(c, '#fff', -17, -56, 34, 20, 2); T(c, '17,49', 0, -45.5, 12, INK); T(c, 'BLYFRI 95', 0, -22, 7.5, '#fff'); L(c, INK, 5, 24, -30, 35, -34, 37, -62, 30, -74); }, head: c => { R(c, '#e2001f', -29, -32, 58, 54, 9); R(c, '#fff', -23, -17, 46, 33, 5); T(c, 'AV!', 0, -24.5, 10, '#fff'); }, my: 9 },
  { name: 'Odysseus', skin: '#d99a6c', shirt: '#c78f2e', legs: '#d99a6c', w: 19, bare: true, body: c => { P(c, '#a8741c', -16, -60, 0, -54, 16, -60, 12, -46, 0, -42, -12, -46); for (let i = 0; i < 5; i++) P(c, i % 2 ? '#8c1c1c' : '#b32626', -20 + i * 8, -36, -12 + i * 8, -36, -12 + i * 8.6, -18, -21 + i * 8.6, -18); },
    hand(c, hx, hy) {
      // Spyd i hånden
      c.save(); c.translate(hx + 2, hy + 2); c.rotate(0.14);
      L(c, '#6b4a2b', 3.4, 0, 26, 0, -52);
      P(c, '#c78f2e', -2.5, 23, 2.5, 23, 0, 31);
      R(c, '#c78f2e', -3, -53, 6, 4, 1);
      P(c, '#cfd6dd', 0, -72, 6, -56, 0, -51, -6, -56);
      P(c, '#eef3f8', 0, -70, 0, -52, -4, -56);
      c.restore();
    },
    back: c => { P(c, '#c4161c', -34, 34, -38, 0, -30, -34, -8, -54, 16, -54, 34, -38, 22, -32, 0, -36, -20, -20, -24, 34); for (let i = 0; i < 7; i++) L(c, '#7d0c10', 2, -30 + i * 10, -30 - Math.sin(i / 6 * 3) * 14, -25 + i * 9, -20 - Math.sin(i / 6 * 3) * 12); }, head: c => { face(c, '#d99a6c', 21, 25); P(c, '#3a2417', -18, 8, 18, 8, 12, 30, 0, 38, -12, 30); }, front: c => { P(c, '#e0ab3e', -26, 24, -28, -14, -14, -34, 14, -34, 28, -14, 26, 24, 16, 20, 19, -2, 17, -14, 4, -12, 2, 6, -2, 6, -4, -12, -17, -14, -19, -2, -16, 20); L(c, '#8c6212', 2.4, -17, -15, 17, -15); }, my: 16 },
  { name: 'Det skæve PISA-tårn', skin: '#f3e6c8', legs: null, w: 0, shirt: '#e2d0a6', lean: 0.13, body: c => { for (let i = 0; i < 4; i++) { const y = -i * 16; R(c, i % 2 ? '#f3e6c8' : '#e2d0a6', -25, y - 16, 50, 16); R(c, '#a98f5e', -28, y - 17, 56, 3); for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(-19 + k * 9.5, y - 7, 3.2, Math.PI, 0); c.lineTo(-15.8 + k * 9.5, y - 1); c.lineTo(-22.2 + k * 9.5, y - 1); c.fillStyle = '#6d5a34'; c.fill(); } } }, head: c => { R(c, '#f3e6c8', -26, -22, 52, 47); R(c, '#a98f5e', -30, -25, 60, 5); R(c, '#a98f5e', -30, 22, 60, 5); R(c, '#e2d0a6', -18, -42, 36, 18); for (let k = 0; k < 3; k++) R(c, '#6d5a34', -13 + k * 10, -37, 6, 12, 3); P(c, '#a98f5e', -20, -42, 20, -42, 0, -52); }, white: true },
  {
    name: 'Sebastian Sawe', skin: '#69392c', shirt: '#ff776e', legs: '#69392c',
    shoes: '#fff', halfTights: '#101116', w: 14, thin: true, bare: true, my: 13,
    body(c) {
      O(c, this.skin, 0, -65, 8, 11);
      for (const side of [-1, 1]) {
        L(c, '#e34d54', 2, side * 13, -53, side * 11, -38);
      }
      for (let i = 0; i < 3; i++) L(c, INK, 1.6, 4 + i * 3, -50, 3 + i * 2.5, -51 - i * 1.5);
      R(c, '#fff', -11, -47, 22, 10, 1);
      T(c, 'SAWE', 0, -42, 7, INK);
      R(c, this.halfTights, -13, -36, 26, 9, 3);
    },
    head(c) {
      face(c, this.skin, 19, 26);
      P(c, '#251c1b', -19, -6, -18, -16, -12, -24, -4, -27, 5, -27, 14, -22, 19, -14, 19, -6, 15, -15, 8, -20, -8, -20, -15, -15);
      O(c, '#48251e', 0, 22, 6, 3);
      L(c, '#934f39', 2, 0, -1, -2, 5, 2, 5);
    },
    front: c => brows(c, '#241817', -12, 1),
  },
  { name: 'Donald Trump', skin: '#ff7b1c', shirt: '#1d2f6f', legs: '#16224f', w: 21, body: c => { suit(c, 21); P(c, '#e2001f', -4, -62, 4, -62, 7, -28, 0, -18, -7, -28); }, back: c => O(c, '#f3c53c', 0, -8, 28, 24),
    head: c => { face(c, '#ff7b1c', 24, 25); for (const s of [-1, 1]) O(c, '#ffd8b0', s * 9, -4, 8, 6); },
    front: c => {
      // Blondt hår under kasketten
      P(c, '#ffd84f', -27, -6, -26, -18, -18, -18, -22, -10);
      P(c, '#ffd84f', 27, -6, 26, -18, 18, -18, 22, -10);
      // Rød MAGA-kasket
      c.beginPath(); c.arc(0, -16, 25, Math.PI, 0); c.closePath(); c.fillStyle = '#d8001d'; c.fill();
      P(c, '#b30018', -26, -17, 32, -17, 35, -12, -24, -12);
      O(c, '#b30018', 0, -41, 3);
      T(c, 'MAGA', 0, -25, 11.5, '#fff');
      brows(c, '#d9a520', -13, 1);
    } },
  { name: 'Mette Frederiksen', skin: '#f3b996', shirt: '#d8001d', legs: '#23233a', w: 15, body: c => { P(c, '#fff', -8, -64, 8, -64, 0, -46); for (const y of [-42, -34]) O(c, INK, 0, y, 2); }, back: c => { O(c, '#8a5a2e', 0, -4, 28, 29); O(c, '#8a5a2e', 0, -27, 14, 10); },
    head: c => face(c, '#f3b996', 21, 25), front: c => { P(c, '#a06a36', -25, 2, -27, -18, -14, -32, 4, -34, 22, -26, 26, -8, 24, 4, 18, -14, 4, -22, -10, -18, -20, -10); brows(c, '#6d431e'); O(c, '#fff', -22, 9, 2.6); O(c, '#fff', 22, 9, 2.6); } },
  { name: 'Elon Musk', skin: '#f0bd98', shirt: '#141414', legs: '#141414', bare: true, w: 19,
    body(c) {
      // Korte sorte t-shirt-ærmer ved skuldrene
      for (const s of [-1, 1]) P(c, '#141414', s * 15, -64, s * 25, -56, s * 22, -47, s * 15, -52);
      // Hvidt SpaceX X på brystet (med buet højre ben)
      L(c, '#fff', 3, -9, -56, 8, -40);
      L(c, '#fff', 2.4, -8, -40, -1, -47);
      c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-2, -47); c.quadraticCurveTo(4, -55, 13, -58); c.stroke();
    },
    hand(c, hx, hy) {
      // Sølv SpaceX Starship i hånden (med sorte varmeskjolds-fliser og 4 finner)
      c.save(); c.translate(hx + 2, hy + 4); c.rotate(0.14);
      // Øvre finner (forward flaps)
      P(c, '#a8b1ba', -6, -42, -13, -34, -13, -29, -6, -30);
      P(c, '#a8b1ba', 6, -42, 13, -34, 13, -29, 6, -30);
      L(c, '#2b2e34', 1.2, -6, -41, -6, -30); L(c, '#2b2e34', 1.2, 6, -41, 6, -30);
      // Nedre finner (aft flaps)
      P(c, '#9fa8b2', -6, -13, -14, -4, -14, 8, -6, 8);
      P(c, '#9fa8b2', 6, -13, 14, -4, 14, 8, 6, 8);
      L(c, '#2b2e34', 1.3, -6, -12, -6, 8); L(c, '#2b2e34', 1.3, 6, -12, 6, 8);
      // Sølv skrog + spids næsekegle
      P(c, '#c5ccd4', -6, 8, -6, -34, -4, -45, 0, -52, 4, -45, 6, -34, 6, 8);
      // Metallisk lysstribe
      P(c, '#eef3f8', -3, 7, -3, -34, -1.5, -44, 0, -49, 1, -44, 1, 7);
      // Sort varmeskjold langs højre side + mørk næsespids
      P(c, '#2b2e34', 3.4, 8, 3.4, -35, 2.5, -44, 0, -52, 4, -45, 6, -34, 6, 8);
      P(c, '#2b2e34', -2.5, -47, 0, -52, 2.5, -47);
      // Ring-samlinger og mørkt vindue/port
      for (const y of [-33, -22, -11, 0]) L(c, '#7d8791', 0.8, -5.5, y, 3.4, y);
      O(c, '#2b2e34', 1, -18, 1.5);
      c.restore();
    },
    head: c => { face(c, '#f0bd98', 20, 24); },
    front: c => { P(c, '#4a3424', -21, -8, -22, -20, -8, -30, 12, -30, 23, -18, 21, -6, 15, -18, -4, -20, -15, -16); brows(c, '#4a3424'); } },
  { name: 'Vikingen', skin: '#f5c19a', shirt: '#c8102e', legs: '#6b4a2b', w: 21, body: c => { R(c, '#00205b', -4, -66, 8, 36); R(c, '#00205b', -21, -54, 42, 8); R(c, '#6b4a2b', -21, -36, 42, 6); },
    hand(c, hx, hy) {
      // Norsk flag på stang i hånden
      c.save(); c.translate(hx + 2, hy + 2); c.rotate(0.12);
      L(c, '#6b4a2b', 3.2, 0, 14, 0, -52);
      O(c, '#ffd21f', 0, -53, 2.8);
      // Flaget (rød bund, hvidt kors, mørkeblåt kors)
      R(c, '#ba0c2f', 2, -50, 28, 20, 1);
      R(c, '#fff', 8.5, -50, 6, 20);
      R(c, '#fff', 2, -43, 28, 6);
      R(c, '#00205b', 10, -50, 3, 20);
      R(c, '#00205b', 2, -41.5, 28, 3);
      c.restore();
    },
    head: c => { face(c, '#f5c19a', 23, 24); P(c, '#e07a1f', -25, 2, -10, 6, 0, 3, 10, 6, 25, 2, 21, 24, 9, 42, 0, 34, -9, 42, -21, 24); }, front: c => { P(c, '#f4ead0', -22, -20, -44, -30, -46, -52, -36, -38, -20, -34); P(c, '#f4ead0', 22, -20, 44, -30, 46, -52, 36, -38, 20, -34); c.beginPath(); c.arc(0, -14, 26, Math.PI, 0); c.closePath(); c.fillStyle = '#9aa3ab'; c.fill(); R(c, '#6f7880', -27, -19, 54, 7, 2); R(c, '#6f7880', -3, -39, 6, 34, 2); }, my: 12 },
  { name: 'Sam Altman', skin: '#f1be9d', shirt: '#4a5560', legs: '#252c36', shoes: '#e8eaed', w: 17,
    body(c) {
      // Ribbet crewneck-krave + lille klips-mikrofon
      c.strokeStyle = '#36404a'; c.lineWidth = 3.5; c.beginPath(); c.arc(0, -64, 8, 0.15, Math.PI - 0.15); c.stroke();
      R(c, INK, -1.5, -58, 3, 5, 1);
      // Hvidt OpenAI-symbol på trøjen
      c.strokeStyle = '#fff'; c.lineWidth = 1.8;
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6;
        c.beginPath(); c.arc(Math.cos(a) * 3.8, -45 + Math.sin(a) * 3.8, 4.2, a - 1.1, a + 1.5); c.stroke();
      }
    },
    back: c => O(c, '#3b3532', 0, -10, 23, 22),
    head: c => face(c, '#f1be9d', 20, 25),
    front(c) {
      // Pjusket mørkebrunt/gråsprængt hår, let strittende foran
      P(c, '#3b3532', -21, -5, -23, -18, -19, -29, -12, -26, -9, -35, -3, -29, 3, -35, 9, -28, 16, -32, 22, -22, 22, -6, 17, -16, 6, -21, -8, -21, -17, -15);
      // Sølvgrå stænk i håret
      L(c, '#9ba2aa', 2, -13, -27, -7, -32);
      L(c, '#9ba2aa', 1.8, 2, -28, 8, -31);
      L(c, '#9ba2aa', 1.6, 13, -25, 18, -27);
      brows(c, '#463e39', -12, 0);
    }, my: 13 },
];
export const CHARS = C.map(x => x.name);

function eyes(c, k, o) {
  const y = -4, my = k.my ?? 12, line = k.mouth ?? INK, white = k.white || o.fear > 0.3;
  if (o.dead) { for (const x of [-9, 9]) { if (k.white) O(c, '#fff', x, y, 8); L(c, INK, 4, x - 4, y - 4, x + 4, y + 4); L(c, INK, 4, x + 4, y - 4, x - 4, y + 4); } L(c, line, 3, -6, my, 6, my); return; }
  if (o.evil) { P(c, '#ff2200', -18, -13, -3, -5, -15, 3); P(c, '#ff2200', 18, -13, 3, -5, 15, 3); c.strokeStyle = line; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, my - 5, 10, 0.2, Math.PI - 0.2); c.stroke(); return; }
  for (const x of [-9, 9]) { if (white) O(c, '#fff', x, y, o.fear > 0.3 ? 9 : 7.5); O(c, INK, x, y, o.fear > 0.3 ? 3 : 3.9); if (o.fear <= 0.3) O(c, '#fff', x + 1.3, y - 1.4, 1.2); }
  if (k.cool && o.fear < 0.3) { P(c, INK, -20, -12, 20, -12, 18, 0, 5, 2, 0, -6, -5, 2, -18, 0); L(c, '#fff', 2, -15, -9, -10, -9); }
  if (o.fear > 0.3) O(c, line, 0, my, 5.5, 3 + 5 * o.fear);
  else { c.beginPath(); c.arc(0, my - 4, o.cheer ? 9 : 7, 0.1, Math.PI - 0.1); c.closePath(); c.fillStyle = line; c.fill(); if (o.cheer && !k.mouth) P(c, '#fff', -7, my - 3, 7, my - 3, 5, my, -5, my); }
  if (k.fang) for (const s of [-1, 1]) P(c, '#fff', s * 9, my - 3, s * 5, my - 3, s * 7, my + 5);
}

// Hvor hovedet er flyttet hen i et givent øjeblik. Bruges også til øjne, der tegnes oven på figuren
export function toHead(c, t, i, o) {
  const k = C[i % C.length]; o = { fear: 0, run: 0, cheer: 0, seed: 0, ...o }; const ph = t * (o.run ? 16 : 3) + o.seed * 5, stride = o.run * 20 * Math.sin(ph), bob = o.dead || o.ice ? 0 : Math.abs(Math.sin(t * (4 + o.cheer * 5) + o.seed * 4)) * (1 + 8 * o.cheer);
  c.translate(o.fear * Math.sin(t * 55 + o.seed) * 1.6, -bob); if (k.lean) c.rotate(k.lean + (k.legs ? 0 : stride * 0.004)); else if (!k.legs) c.rotate(stride * 0.006);
  c.translate(0, -88); if (!o.dead && !k.lean) c.rotate(0.06 * Math.sin(ph));
}
export function character(c, t, i, o) {
  const k = C[i % C.length]; o = { fear: 0, run: 0, cheer: 0, seed: 0, ...o };
  const ph = t * (o.run ? 16 : 3) + o.seed * 5, stride = o.run * 20 * Math.sin(ph), up = Math.max(o.cheer, o.fear), bob = o.dead || o.ice ? 0 : Math.abs(Math.sin(t * (4 + o.cheer * 5) + o.seed * 4)) * (1 + 8 * o.cheer), w = k.w || 22;
  c.save(); c.translate(o.fear * Math.sin(t * 55 + o.seed) * 1.6, -bob); if (k.lean) c.rotate(k.lean + (k.legs ? 0 : stride * 0.004)); else if (!k.legs) c.rotate(stride * 0.006);
  if (k.tail) L(c, k.tail, 11, -14, -38, -32, -34, -40, -50);
  if (o.mole) { L(c, '#d98c8c', 7, -14, -36, -31, -28, -42, -40); O(c, '#f0a5a5', -42, -40, 4); }
  if (k.legs) for (const s of [-1, 1]) { const x = s * Math.max(6, w * 0.45); L(c, k.legs, k.thin ? 7 : 10, x, -34, x + s + stride * 0.5 * -s, -17, x + s * 2 - stride * s, -4);
    if (k.halfTights) L(c, k.halfTights, 10, x, -32, x + s * (1 - stride * 0.5) * 0.76, -21);
    L(c, k.shoes ?? INK, 8, x + s * 2 - stride * s, -3, x + s * 7 - stride * s, -3); if (k.shoes) L(c, INK, 2, x + s * 1 - stride * s, 1, x + s * 8 - stride * s, 1); }
  if (k.back) { c.save(); c.translate(0, -88); k.back(c); c.restore(); }
  const wave = Math.sin(t * 11 + o.seed * 7) * 7 * up, skin = k.skin, sleeve = k.bare ? skin : k.shirt;
  const arm = s => {
    const x = s * (w - 2), ex = s * lerp(w + 9, w + 15, up), ey = lerp(-46, -70, up), hx = s * lerp(w + 6, w + 17, up) + wave, hy = lerp(-32, -92, up);
    L(c, sleeve, k.thin ? 7 : 9, x, -58, ex, ey, hx, hy);
    if (s === 1 && !o.mole) k.hand?.(c, hx, hy);
    if (o.mole) {
      // Muldvarpe-gravehandsker med kløer
      for (const dy of [-5, 0, 5]) L(c, '#f6e7d4', 3.4, hx + s * 5, hy + dy * 0.6, hx + s * 14, hy + dy);
      O(c, '#f09b9b', hx, hy, 9.5, 8);
      L(c, '#c96f6f', 2, hx - s * 3, hy - 3, hx + s * 4, hy - 3);
    } else O(c, skin, hx, hy, 5.5);
  };
  arm(-1); if (!o.fork) arm(1);
  if (k.w) R(c, k.shirt, -k.w, -66, k.w * 2, 36, 9); k.body?.(c);
  if (o.fork) { L(c, sleeve, 9, w - 3, -58, w + 6, -50, 26, -53); O(c, skin, 26, -53, 5.5); }
  c.translate(0, -88); if (!o.dead && !k.lean) c.rotate(0.06 * Math.sin(ph));
  if (o.mole) for (const s of [-1, 1]) { O(c, '#4e392d', s * 22, -23, 11, 11); O(c, '#f09b9b', s * 22, -23, 6.2, 6.2); }
  k.head(c); if (!o.blind) eyes(c, k, o); k.front?.(c); if (k.front && !o.blind && (k.cool || o.evil)) eyes(c, k, o);
  if (o.mole) {
    // Store fortænder, lyserød muldvarpenæse og knurhår
    const my = k.my ?? 12;
    R(c, INK, -7.5, my - 2, 15, 11, 2);
    R(c, '#fff', -6.2, my - 1, 5.6, 9, 1.2);
    R(c, '#fff', 0.6, my - 1, 5.6, 9, 1.2);
    O(c, '#f09b9b', 0, 5, 9.5, 6.5);
    O(c, '#e25d76', 0, 3, 5.4, 4.2);
    O(c, '#fff', -1.8, 1.8, 1.4, 1);
    for (const s of [-1, 1]) {
      L(c, INK, 1.7, s * 8, 4, s * 20, 2);
      L(c, INK, 1.7, s * 8, 7, s * 19, 9);
    }
  }
  c.restore();
  if (o.char || o.ice) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = o.char ? 'rgba(18,12,10,.86)' : 'rgba(140,215,250,.72)'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); }
}
