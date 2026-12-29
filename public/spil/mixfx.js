// Holdblanding: alle figurer rystes sammen i en vild bunke i midten og splittes ud i deres nye hold.
// Samme funktion af tiden på storskærm, gamemaster og hver enkelt deltagers telefon.
import { TAU, clamp, lerp, prog, hash, outCubic, inCubic, outBack, stage, burst, calm } from './fx.js';
import { sheet, turn, grain, misprint, bits, headline, folk, put, memo, INK, PAPER, RED, FIELDS, SERIF, SANS, tick } from './paper.js';

export const MIX_END = 7;

export function mixEvents() {
  const ev = [
    [0.05, 'whoosh', 0.65],
    [0.85, 'riser', 2.3],
    [3.2, 'boom'],
    [3.22, 'whoosh', 0.6],
    [3.24, 'chord', 523.25, 0.9, 0.12],
    [3.5, 'coin'],
    [3.72, 'coin'],
    [3.95, 'coin'],
    [4.18, 'chord', 659.25, 1.4, 0.13],
  ];
  // Accelererende rystelyd (trommehvirvel / raslebøsse) mens figurerne rystes i posen
  for (let i = 0; i < 20; i++) {
    const k = i / 19;
    const at = 0.88 + (1 - (1 - k) ** 1.45) * 2.22;
    ev.push([at, i % 2 ? 'snare' : 'tick', i % 2 ? 0.16 + k * 0.2 : 0.9 + k * 0.65]);
  }
  return ev;
}

// Beregn kortenes placering på både bred storskærm og smal telefon.
// Hvis myTeamId er sat (telefonvisning) og der er flere hold, får eget hold en stor fremhævet plads øverst!
function layoutCards(W, H, teams, myTeamId) {
  const padX = Math.max(18, W * 0.045);
  const topY = Math.max(88, H * 0.175);
  const botY = H - Math.max(20, H * 0.04);
  const availW = W - padX * 2;
  const availH = Math.max(120, botY - topY);
  const portrait = H > W * 1.05;
  const myIdx = myTeamId ? teams.findIndex(t => t.id === myTeamId) : -1;

  if (myIdx >= 0 && teams.length > 1) {
    const heroH = Math.min(availH * (portrait ? 0.44 : 0.46), portrait ? 320 : 280);
    const heroW = Math.min(availW, portrait ? availW : Math.max(420, availW * 0.56));
    const gap = Math.max(12, Math.min(22, H * 0.022));
    const rest = teams.map((t, i) => i).filter(i => i !== myIdx);
    const restY = topY + heroH + gap;
    const restH = Math.max(80, botY - restY);
    const cols = portrait ? Math.min(2, rest.length) : Math.min(4, Math.max(2, Math.ceil(rest.length / Math.max(1, Math.floor(restH / 145)))));
    const rows = Math.ceil(rest.length / cols);
    const cellW = (availW - gap * (cols - 1)) / cols;
    const cellH = (restH - gap * (rows - 1)) / rows;
    const out = new Array(teams.length);
    out[myIdx] = { x: (W - heroW) / 2, y: topY, w: heroW, h: heroH, hero: true };
    rest.forEach((ti, idx) => {
      const r = Math.floor(idx / cols), col = idx % cols;
      const inRow = r === rows - 1 ? rest.length - r * cols : cols;
      const rowW = inRow * cellW + (inRow - 1) * gap;
      const startX = (W - rowW) / 2;
      out[ti] = { x: startX + col * (cellW + gap), y: restY + r * (cellH + gap), w: cellW, h: cellH, hero: false };
    });
    return out;
  }

  // Standard gitter (storskærm eller kun ét hold)
  const n = Math.max(1, teams.length);
  const best = (() => {
    let pick = { cols: 1, rows: n, score: -1 };
    for (let cols = 1; cols <= Math.min(n, portrait ? 2 : 5); cols++) {
      const rows = Math.ceil(n / cols);
      const cw = availW / cols, ch = availH / rows;
      const ratio = cw / ch;
      const target = 1.38;
      const area = Math.min(cw, ch * target) * Math.min(ch, cw / target);
      const score = area / (1 + Math.abs(Math.log(ratio / target)) * 0.45);
      if (score > pick.score) pick = { cols, rows, score };
    }
    return pick;
  })();
  const gap = Math.max(12, Math.min(24, Math.min(W, H) * 0.024));
  const cellW = (availW - gap * (best.cols - 1)) / best.cols;
  const cellH = (availH - gap * (best.rows - 1)) / best.rows;
  return teams.map((_, ti) => {
    const r = Math.floor(ti / best.cols), col = ti % best.cols;
    const inRow = r === best.rows - 1 ? n - r * best.cols : best.cols;
    const rowW = inRow * cellW + (inRow - 1) * gap;
    const startX = (W - rowW) / 2;
    return { x: startX + col * (cellW + gap), y: topY + r * (cellH + gap), w: cellW, h: cellH, hero: ti === myIdx };
  });
}

// Cached avispapir-tekstur til baggrunden i holdkortene (spalter, skillelinjer og let raster)
const NEWS_COPY = 'Holdene blev trukket ved årets store nytårslodtrækning. Kilder tæt på sofaen melder om højt humør og kampgejst. Eksperter kalder sammensætningen historisk og forudser hård dyst om de første 5.000 point. Værten afviser rygter om snyd og lover flere overraskelser i løbet af aftenen. '.repeat(6);
function newsTile() {
  return memo('mixNewsTile', () => {
    const k = document.createElement('canvas');
    k.width = 520; k.height = 400;
    const x = k.getContext('2d');
    // Let aviskorn og vandrette papirfibre
    for (let i = 0; i < 650; i++) {
      const px = hash(i * 13.1) * k.width, py = hash(i * 29.7) * k.height;
      x.fillStyle = i % 2 ? 'rgba(19,19,19,.045)' : 'rgba(110,95,70,.05)';
      x.fillRect(px, py, 1 + hash(i * 7) * 3, 1 + hash(i * 11) * 2);
    }
    // 3 klassiske avisspalter med tynde lodrette streger
    const cols = 3, pad = 16, gap = 16, cw = (k.width - pad * 2 - gap * (cols - 1)) / cols;
    const words = NEWS_COPY.split(' ');
    let wi = 0;
    x.fillStyle = INK;
    x.textAlign = 'left';
    x.textBaseline = 'alphabetic';
    for (let col = 0; col < cols; col++) {
      const cx0 = pad + col * (cw + gap);
      if (col > 0) {
        x.fillStyle = 'rgba(19,19,19,.28)';
        x.fillRect(cx0 - gap / 2, 12, 1, k.height - 24);
      }
      // Mini-rubrik i hver spalte
      x.fillStyle = INK;
      x.font = `700 13px ${SERIF}`;
      x.fillText(col === 0 ? 'NYTÅRSUDGAVEN 2026' : col === 1 ? 'LODTRÆKNINGEN' : 'SENESTE NYT', cx0, 24, cw);
      x.fillRect(cx0, 29, cw, 1.5);
      // Brødtekst i spalten
      x.font = `400 10.5px ${SERIF}`;
      for (let yy = 44; yy < k.height - 10; yy += 13.5) {
        let row = '';
        while (x.measureText(row + words[wi % words.length] + ' ').width < cw) row += words[wi++ % words.length] + ' ';
        x.fillText(row, cx0, yy);
      }
    }
    return k;
  });
}

const TEAM_TITLES = [
  'HOLD ÅRET DER GIK',
  'HOLD KRUDT OG KUGLER',
  'HOLD CHAMPAGNEPROP',
  'HOLD KRANSEKAGEN',
  'HOLD KONGENS NYTÅRSTALE',
  'HOLD BORDBOMBERNE',
  'HOLD STJERNEKASTERNE',
  'HOLD EKSTRAUDGAVEN',
  'HOLD NYTÅRSFORSÆTTET',
  'HOLD MIDNATSKLOKKEN',
  'HOLD TØMMERMÆNDENE',
  'HOLD GULDKONFETTI',
  'HOLD SIDSTE OMGANG',
  'HOLD RAKETVIDENSKAB',
  'HOLD DANSEGULVET',
  'HOLD KONFETTIKANONEN',
  'HOLD FØDEVARECHECKEN',
];

// Tegn et enkelt holdkort i avisklip-stil
function drawCard(c, box, team, ti, scale, rot, isMine) {
  if (scale <= 0.01) return;
  const { x, y, w, h, hero } = box;
  const cx = x + w / 2, cy = y + h / 2;
  const accent = isMine ? '#ffd21f' : FIELDS[(ti + 1) % FIELDS.length];
  c.save();
  c.translate(cx, cy);
  c.rotate(rot);
  c.scale(scale, scale);

  // Hård avisskygge
  c.fillStyle = 'rgba(19,19,19,.32)';
  c.fillRect(-w / 2 + 7, -h / 2 + 9, w, h);

  // Selve papirudklippet
  c.fillStyle = isMine ? '#fff9db' : PAPER;
  c.strokeStyle = INK;
  c.lineWidth = hero ? 4 : 3;
  c.fillRect(-w / 2, -h / 2, w, h);

  // Avispapir-spalter trykt inde i den grå/cremefarvede firkant bag figurerne
  const headH = Math.max(24, Math.min(hero ? 42 : 34, h * 0.22));
  const footH = Math.max(22, Math.min(hero ? 36 : 28, h * 0.19));
  c.save();
  c.beginPath();
  c.rect(-w / 2 + 2, -h / 2 + headH, w - 4, h - headH - 2);
  c.clip();
  const tile = newsTile();
  c.globalAlpha = isMine ? 0.15 : 0.19;
  const ox = ((ti * 73) % 140), oy = ((ti * 47) % 110);
  for (let tx = -w / 2 - ox; tx < w / 2; tx += tile.width) {
    for (let ty = -h / 2 + headH - oy; ty < h / 2; ty += tile.height) {
      c.drawImage(tile, tx, ty);
    }
  }
  // Blød avispapir-bundstrimmel så holdnavnene nederst står knivskarpt
  c.globalAlpha = 0.86;
  c.fillStyle = isMine ? '#fff9db' : PAPER;
  c.fillRect(-w / 2 + 2, h / 2 - footH - 2, w - 4, footH + 2);
  c.globalAlpha = 1;
  c.fillStyle = 'rgba(19,19,19,.25)';
  c.fillRect(-w / 2 + 8, h / 2 - footH - 2, w - 16, 1.5);
  c.restore();

  // Ramme omkring kortet
  c.strokeStyle = INK;
  c.lineWidth = hero ? 4 : 3;
  c.strokeRect(-w / 2, -h / 2, w, h);

  // Farvet topbjælke
  c.fillStyle = accent;
  c.fillRect(-w / 2 + 1.5, -h / 2 + 1.5, w - 3, headH);
  c.fillStyle = INK;
  c.fillRect(-w / 2, -h / 2 + headH, w, 2.5);

  // Festligt holdnavn i topbjælken (fx "HOLD ÅRET DER GIK")
  const sw = isMine ? Math.min(86, w * 0.28) : 0;
  c.fillStyle = INK;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  const lblSize = Math.max(11, Math.min(hero ? 19 : 15, headH * 0.54));
  c.font = `900 ${lblSize}px ${SANS}`;
  const teamTitle = TEAM_TITLES[ti % TEAM_TITLES.length];
  const title = isMine ? `★ ${teamTitle}` : teamTitle;
  c.fillText(title, -w / 2 + 10, -h / 2 + headH / 2 + 1, w - (isMine ? sw + 28 : 20));

  // Rødt stempel på eget hold
  if (isMine) {
    c.save();
    c.translate(w / 2 - sw / 2 - 10, -h / 2 + headH / 2 + 1);
    c.rotate(-0.08);
    c.fillStyle = RED;
    const sh = Math.max(18, headH * 0.62);
    c.fillRect(-sw / 2, -sh / 2, sw, sh);
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.font = `900 ${Math.max(10, sh * 0.55)}px ${SANS}`;
    c.fillText('DIT HOLD', 0, 1, sw - 8);
    c.restore();
  }

  // Navne nederst i kortet
  c.fillStyle = INK;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const nameText = team.members.map(p => p.name).join(' & ');
  const nameSize = Math.max(12, Math.min(hero ? 24 : 18, footH * 0.72));
  c.font = `400 ${nameSize}px ${SERIF}`;
  c.fillText(nameText, 0, h / 2 - footH * 0.55, w - 16);

  c.restore();
}

// Tegn en takket tegneserie-eksplosion / rystesky bag bunken i midten
function drawStarburst(c, x, y, r, rot, pulse) {
  const spikes = 16;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(pulse, pulse);
  c.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * TAU;
    const rr = i % 2 === 0 ? r : r * 0.74;
    i ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  c.closePath();
  c.fillStyle = PAPER;
  c.fill();
  // Avispapir-spalter klippet inde i selve rystestjernen
  c.save();
  c.clip();
  const tile = newsTile();
  c.globalAlpha = 0.22;
  for (let tx = -r - 40; tx < r; tx += tile.width) {
    for (let ty = -r - 40; ty < r; ty += tile.height) {
      c.drawImage(tile, tx, ty);
    }
  }
  c.restore();
  c.lineWidth = 4;
  c.strokeStyle = INK;
  c.stroke();
  c.restore();
}

export function mixAnim(canvas, m, now, onEnd) {
  let done = false;
  const teams = (m.teams || []).filter(t => t.members?.length);
  const all = [];
  teams.forEach((team, ti) => {
    team.members.forEach((p, mi) => {
      const idx = all.length;
      all.push({
        name: p.name,
        char: p.char,
        seed: (p.char + 1) * 13 + idx * 7,
        ti,
        mi,
        teamSize: team.members.length,
        isMine: m.myTeamId && team.id === m.myTeamId,
        angle: (idx / Math.max(1, teams.reduce((a, b) => a + b.members.length, 0))) * TAU,
      });
    });
  });

  return stage(canvas, (c, W, H) => {
    const t = Math.max(0, (now() - m.at) / 1000);
    if (t >= MIX_END && !done) { done = true; onEnd?.(); }

    const cx = W / 2, cy = H * 0.54;
    const shakeRamp = prog(t, 0.85, 3.15);
    const shakeAmp = t >= 0.85 && t < 3.22 && !calm ? (4 + 18 * shakeRamp * shakeRamp) : 0;
    const sx = shakeAmp ? Math.sin(t * 78) * shakeAmp + Math.cos(t * 113) * shakeAmp * 0.45 : 0;
    const sy = shakeAmp ? Math.cos(t * 89) * shakeAmp + Math.sin(t * 127) * shakeAmp * 0.45 : 0;

    c.save();
    c.translate(sx, sy);

    // 1. Baggrund: orange under rystning -> papir-riv over i klar cyan/gul når holdene splittes
    const endBg = m.myTeamId ? '#8fd3f0' : '#ffd21f';
    if (t < 3.15) sheet(c, W, H, '#ff8a1f', t, 2);
    else turn(c, W, H, '#ff8a1f', endBg, prog(t, 3.15, 3.45), t, 4);

    // 2. Takket rystesky bag bunken under rystefasen
    if (t < 3.35) {
      const grow = outBack(prog(t, 0.25, 0.85));
      const popOut = t > 3.15 ? 1 + prog(t, 3.15, 3.35) * 0.9 : 1;
      const alpha = t > 3.18 ? 1 - prog(t, 3.18, 3.35) : 1;
      const r = Math.min(W, H) * 0.29 * grow * popOut;
      c.save();
      c.globalAlpha = alpha;
      drawStarburst(c, cx, cy, r, t * (0.6 + shakeRamp * 2.4), 1 + Math.sin(t * 28) * 0.05 * shakeRamp);
      c.restore();
    }

    // 3. Holdkort popper ind ved splittet (t >= 3.22)
    const boxes = layoutCards(W, H, teams, m.myTeamId);
    if (t >= 3.22) {
      teams.forEach((team, ti) => {
        const delay = (m.myTeamId && team.id === m.myTeamId) ? 0 : 0.05 + (ti % 6) * 0.045;
        const k = prog(t, 3.22 + delay, 3.62 + delay);
        const sc = k > 0 ? outBack(k) : 0;
        const rot = (hash(ti * 19 + 3) - 0.5) * 0.05;
        drawCard(c, boxes[ti], team, ti, sc, rot, m.myTeamId && team.id === m.myTeamId);
      });
    }

    // 4. Figurerne: ind mod midten -> rystes vildt sammen -> flyver ud i deres holdkort -> jubler!
    const gather = prog(t, 0.0, 0.85);
    const split = prog(t, 3.20, 4.10);
    const baseScale = clamp(Math.min(W, H) / 720, 0.42, 0.95);

    // Sorter så forreste figurer i bunken veksler under rystning, og eget hold altid er forrest ved split
    const order = all.map((p, idx) => ({ p, idx })).sort((a, b) => {
      if (t < 3.2) return Math.sin(t * 14 + a.idx * 2.1) - Math.sin(t * 14 + b.idx * 2.1);
      return (a.p.isMine ? 1 : 0) - (b.p.isMine ? 1 : 0);
    });

    for (const { p, idx } of order) {
      const box = boxes[p.ti];
      const headH = Math.max(24, Math.min(box.hero ? 42 : 34, box.h * 0.22));
      const footH = Math.max(22, Math.min(box.hero ? 36 : 28, box.h * 0.19));
      const innerH = Math.max(40, box.h - headH - footH - 8);
      const slotW = (box.w - 18) / p.teamSize;
      const targetX = box.x + 9 + slotW * (p.mi + 0.5);
      const targetY = box.y + headH + innerH * 0.92;
      const targetScale = Math.min((innerH * 1.02) / 172, (slotW * 0.96) / 112, box.hero ? 0.96 : 0.88);

      let x, y, rot = 0, sc = baseScale, state = 'party';

      if (t < 0.85) {
        // Indflyvning fra kanten af skærmen mod bunken i midten
        const e = outCubic(gather);
        const startR = Math.max(W, H) * 0.72;
        const sx0 = cx + Math.cos(p.angle) * startR;
        const sy0 = cy + Math.sin(p.angle) * startR;
        const pileR = Math.min(W, H) * 0.12 * (0.4 + 0.6 * hash(p.seed));
        const px = cx + Math.cos(p.angle * 2) * pileR;
        const py = cy + Math.sin(p.angle * 2) * pileR * 0.7 + 45 * baseScale;
        x = lerp(sx0, px, e);
        y = lerp(sy0, py, e);
        rot = (1 - e) * (idx % 2 ? 1.8 : -1.8);
        state = 'party';
      } else if (t < 3.2) {
        // Rystes vildt sammen i en hvirvlende bunke i midten!
        const r = prog(t, 0.85, 3.15);
        const swirl = t * (5.5 + r * 9.5) + p.angle * 2.3;
        const radX = Math.min(W, H) * (0.14 - 0.045 * r) * (0.45 + 0.55 * Math.sin(t * 7 + p.seed));
        const radY = radX * 0.72;
        const jitter = calm ? 0 : (6 + 22 * r);
        x = cx + Math.cos(swirl) * radX + Math.sin(t * 43 + p.seed) * jitter;
        y = cy + Math.sin(swirl * 1.15) * radY + Math.cos(t * 39 + p.seed) * jitter + 45 * baseScale;
        rot = Math.sin(t * (16 + r * 18) + p.seed) * (0.28 + 0.35 * r);
        sc = baseScale * (0.9 + 0.15 * Math.sin(t * 19 + p.seed));
        state = 'fear';
      } else {
        // Eksplosiv flyvetur fra bunken ud i eget holdkort!
        const delay = (p.isMine ? 0 : 0.04 + (p.ti % 5) * 0.035);
        const fly = prog(t, 3.20 + delay, 3.92 + delay);
        const e = outBack(fly);
        const arc = Math.sin(clamp(fly) * Math.PI) * Math.min(W, H) * 0.14;
        const fromX = cx + Math.cos(p.angle * 2) * 30;
        const fromY = cy + 40 * baseScale;
        x = lerp(fromX, targetX, clamp(e, 0, 1.08));
        y = lerp(fromY, targetY, clamp(e, 0, 1.08)) - arc;
        sc = lerp(baseScale * 0.85, targetScale, outCubic(fly));
        if (fly < 1) {
          rot = (1 - fly) * (idx % 2 ? 2.6 : -2.6);
          state = 'party';
        } else {
          const hop = Math.abs(Math.sin((t - 3.9) * 6.5 + p.seed)) * (box.hero ? 11 : 7);
          y -= hop;
          rot = Math.sin((t - 3.9) * 4.5 + p.seed) * 0.07;
          state = 'cheer';
        }
      }

      const v = folk(t, p, state, Math.max(0.8, sc * 1.4));
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.scale(sc, sc);
      put(c, v, 5);
      c.restore();
    }

    // 5. Rystegnister / papirflager der flyver ud fra bunken under rystning
    if (t >= 0.9 && t < 3.2) {
      const f = tick(t, 12);
      for (let i = 0; i < 14; i++) {
        const a = hash(f * 17 + i) * TAU;
        const dist = Math.min(W, H) * (0.16 + 0.16 * hash(f * 31 + i));
        c.save();
        c.translate(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist);
        c.rotate(a);
        c.fillStyle = i % 3 === 0 ? RED : i % 3 === 1 ? '#ffd21f' : INK;
        c.fillRect(-10, -3, 20, 6);
        c.restore();
      }
    }

    // 6. Konfetti-eksplosion ved splittet + dalende aviskonfetti bagefter
    if (t >= 3.2) {
      burst(c, t, 3.2, cx, cy, { n: 95, seed: 27, speed: Math.min(W, H) * 0.95, g: 520, life: 2.1, size: 9, colors: [PAPER, INK, RED, '#ffd21f', '#8fd3f0', '#b9d83c'] });
      if (t >= 3.45) bits(c, t - 3.45, W, H, m.myTeamId ? 42 : 65);
    }

    // 7. Overskrift i toppen
    const topTitleY = Math.max(40, H * 0.088);
    const titleSize = Math.min(W * 0.072, H * 0.075, 58);
    if (t < 0.85) {
      headline(c, 'BLANDER HOLD …', cx, topTitleY, titleSize, { max: W * 0.9, bg: PAPER, fg: INK, rot: -0.015 });
    } else if (t < 3.2) {
      const wob = Math.sin(t * 28) * 0.045 * (0.4 + shakeRamp);
      headline(c, 'RYSTER POSEN!', cx, topTitleY, titleSize * (1 + shakeRamp * 0.08), { max: W * 0.9, bg: RED, fg: '#fff', rot: wob });
    } else {
      const pop = outBack(prog(t, 3.22, 3.55));
      const label = m.myTeamId ? 'DIT HOLD ER KLAR!' : 'HOLDENE ER KLAR!';
      headline(c, label, cx, topTitleY, titleSize, { max: W * 0.9, bg: INK, fg: PAPER, scale: pop, rot: -0.012 });
    }

    // Hvidt blitz-glimt lige ved splittet
    if (t >= 3.18 && t < 3.42) {
      c.fillStyle = `rgba(255,255,255,${(1 - prog(t, 3.18, 3.42)) * 0.65})`;
      c.fillRect(-50, -50, W + 100, H + 100);
    }

    c.restore();

    // Trykplade-hop ved splittet + aviskorn
    misprint(c, W, H, t - 3.2, 1.15);
    grain(c, W, H, t);
  });
}
