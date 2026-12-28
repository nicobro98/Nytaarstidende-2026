// QR version 5-M, maske 0. To blokke med hver 43 databyte og 24 fejlkorrektionsbyte.
export function qr(text) {
  const data = [...new TextEncoder().encode(text)], N = 37, blockSize = 43, ecc = 24; if (data.length > 2 * blockSize - 2) return null;
  const bits = '0100' + data.length.toString(2).padStart(8, '0') + data.map(b => b.toString(2).padStart(8, '0')).join('') + '0000';
  const w = []; for (let i = 0; i < bits.length; i += 8) w.push(parseInt(bits.slice(i, i + 8).padEnd(8, '0'), 2)); for (let i = 0; w.length < 2 * blockSize; i++) w.push(i % 2 ? 0x11 : 0xec);
  const ex = [], lg = []; for (let i = 0, x = 1; i < 255; i++) { ex[i] = x; lg[x] = i; x <<= 1; if (x > 255) x ^= 0x11d; }
  const mul = (a, b) => (a && b ? ex[(lg[a] + lg[b]) % 255] : 0);
  let gen = [1]; for (let i = 0; i < ecc; i++) { const g = Array(gen.length + 1).fill(0); gen.forEach((c, j) => { g[j] ^= c; g[j + 1] ^= mul(c, ex[i]); }); gen = g; }
  const blocks = [w.slice(0, blockSize), w.slice(blockSize)];
  for (const block of blocks) {
    const rem = [...block, ...Array(ecc).fill(0)];
    for (let i = 0; i < blockSize; i++) {
      const f = rem[i];
      gen.forEach((c, j) => { rem[i + j] ^= mul(c, f); });
    }
    block.push(...rem.slice(blockSize));
  }
  // Skift mellem blokkene, først data og derefter fejlkorrektion.
  const all = blocks[0].flatMap((b, i) => [b, blocks[1][i]]).map(b => b.toString(2).padStart(8, '0')).join('');
  const m = Array.from({ length: N }, () => Array(N).fill(null)), box = (r, c, s, on) => { for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) if (m[r + i]?.[c + j] !== undefined) m[r + i][c + j] = on(i, j); };
  for (const [r, c] of [[0, 0], [0, N - 7], [N - 7, 0]]) box(r - 1, c - 1, 9, (i, j) => { const d = Math.max(Math.abs(i - 4), Math.abs(j - 4)); return d < 2 || d === 3; });
  box(N - 9, N - 9, 5, (i, j) => Math.max(Math.abs(i - 2), Math.abs(j - 2)) !== 1);
  for (let i = 8; i < N - 8; i++) m[6][i] = m[i][6] = i % 2 === 0;
  [...'101010000010010'].forEach((b, i) => { const on = b === '1', [r, c] = i < 6 ? [8, i] : i === 6 ? [8, 7] : i === 7 ? [8, 8] : i === 8 ? [7, 8] : [14 - i, 8]; m[r][c] = on; if (i < 7) m[N - 1 - i][8] = on; else m[8][N - 15 + i] = on; });
  m[N - 8][8] = true;
  let k = 0, up = true;
  for (let c = N - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < N; i++) { const r = up ? N - 1 - i : i; for (const q of [c, c - 1]) if (m[r][q] === null) m[r][q] = (all[k++] === '1') !== ((r + q) % 2 === 0); } up = !up; }
  return m;
}
