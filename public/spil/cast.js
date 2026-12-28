// Spillernes figurer danser på quizsiderne med navn under
import { stage, outBack, prog, hash } from './fx.js';
import { folk, put, tick, SANS, INK } from './paper.js';
export function cast(canvas, people, state = 'idle') { // people: () => [{id, name, char}]
  const born = performance.now(), seen = new Map();
  return stage(canvas, (c, W, H) => {
    c.clearRect(0, 0, W, H); const t = (performance.now() - born) / 1000, list = people(); if (!list.length) return;
    let per = 1, u = 0; for (let n = 1; n <= list.length; n++) { const z = Math.min(H / Math.ceil(list.length / n) / 205, W / n / 104, 1.6); if (z > u) { u = z; per = n; } }
    const rows = Math.ceil(list.length / per);
    list.forEach((p, i) => {
      if (!seen.has(p.id)) seen.set(p.id, t + 0.15 + (i % 8) * 0.09); const k = outBack(prog(t, seen.get(p.id), seen.get(p.id) + 0.4)); if (k <= 0) return;
      const row = i / per | 0, n = Math.min(per, list.length - row * per), f = tick(t + hash(i), 6);
      c.save(); c.translate(W / 2 + (i % per - (n - 1) / 2) * W / per, H * (row + 1) / rows - 30 * u); c.scale(u * k, u * k);
      c.save(); c.translate(0, -(f % 2) * (state === 'cheer' ? 16 : 6)); c.rotate((hash(f + i * 5) - 0.5) * 0.12); put(c, folk(t, { char: p.char ?? 0, seed: i }, state, u * Math.min(devicePixelRatio, 2))); c.restore();
      let z = Math.max(17, 11 / u); c.font = `900 ${z}px ${SANS}`; const m = c.measureText(p.name).width, max = W / per / u - 6; if (m + 14 > max) { z *= max / (m + 14); c.font = `900 ${z}px ${SANS}`; }
      const w = c.measureText(p.name).width + 12; c.rotate((hash(i) - 0.5) * 0.08); c.fillStyle = '#fff'; c.fillRect(-w / 2, 4, w, z * 1.35); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.name, 0, 4 + z * 0.72); c.restore();
    });
  });
}
