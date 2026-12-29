import { front, back, COLOR, ART } from './kort.js';
import { sheet, bits, folk, put, INK, PAPER, RED, FIELDS } from './paper.js';
import { calm, burst } from './fx.js';

function player(c, id, x, state, size = 1.65) {
  c.save();
  c.translate(x, 125);
  c.scale(size, size);
  put(c, folk(0, { char: id, seed: 1 }, state, 2));
  c.restore();
}

function clock(c, t) {
  c.lineWidth = 13;
  c.strokeStyle = INK;
  c.fillStyle = PAPER;
  c.beginPath(); c.arc(0, 0, 133, 0, 2 * Math.PI); c.fill(); c.stroke();
  for (let i = 0; i < 12; i++) {
    c.fillStyle = INK; c.fillRect(-4, -118, 8, 19); c.rotate(Math.PI / 6);
  }
  c.lineCap = 'round';
  c.beginPath(); c.moveTo(-63, -49); c.lineTo(0, 0); c.lineTo(64, -64); c.stroke();
  c.rotate(Math.floor(t * 4) * Math.PI / 12);
  c.strokeStyle = RED;
  c.beginPath(); c.moveTo(0, -18); c.lineTo(0, 95); c.stroke();
}

function moleArt(c, t) {
  const bob = Math.sin(t * 7) * 6;
  c.save();
  c.translate(0, 12 + bob);
  // Muldvarpe-hale
  c.strokeStyle = '#d98c8c'; c.lineWidth = 14; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-64, 52); c.quadraticCurveTo(-104, 58, -112, 22); c.stroke();
  c.fillStyle = '#f0a5a5'; c.beginPath(); c.arc(-112, 22, 8, 0, Math.PI * 2); c.fill();
  // Krop
  c.fillStyle = '#4e392d'; c.strokeStyle = INK; c.lineWidth = 6;
  c.beginPath(); c.ellipse(0, 22, 74, 80, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#7c5d4b'; c.beginPath(); c.ellipse(0, 38, 44, 50, 0, 0, Math.PI * 2); c.fill();
  // Ører
  for (const s of [-1, 1]) {
    c.fillStyle = '#4e392d'; c.beginPath(); c.arc(s * 60, -48, 22, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f09b9b'; c.beginPath(); c.arc(s * 60, -48, 12, 0, Math.PI * 2); c.fill();
  }
  // Spion-hat (fedora)
  c.fillStyle = INK; c.beginPath(); c.ellipse(0, -56, 74, 15, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#1e2228'; c.beginPath(); c.moveTo(-48, -56); c.lineTo(-34, -104); c.lineTo(34, -104); c.lineTo(48, -56); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#ffd21f'; c.fillRect(-42, -70, 84, 12);
  // Solbriller
  c.fillStyle = INK;
  c.beginPath(); c.roundRect(-52, -36, 44, 24, 6); c.roundRect(8, -36, 44, 24, 6); c.fill();
  c.fillRect(-8, -28, 16, 6);
  c.strokeStyle = '#fff'; c.lineWidth = 3.5;
  c.beginPath(); c.moveTo(-42, -28); c.lineTo(-22, -28); c.moveTo(18, -28); c.lineTo(38, -28); c.stroke();
  // Snude, fortænder & knurhår
  c.fillStyle = '#f09b9b'; c.beginPath(); c.ellipse(0, 6, 26, 17, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#e25d76'; c.beginPath(); c.ellipse(0, 1, 13, 10, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = INK; c.beginPath(); c.roundRect(-18, 20, 36, 24, 4); c.fill();
  c.fillStyle = '#fff'; c.fillRect(-15, 22, 13, 20); c.fillRect(2, 22, 13, 20);
  c.strokeStyle = INK; c.lineWidth = 3.5;
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 24, 4); c.lineTo(s * 54, -2); c.moveTo(s * 24, 12); c.lineTo(s * 52, 18); c.stroke(); }
  // Lyserøde gravehandsker med kløer
  for (const s of [-1, 1]) {
    c.strokeStyle = '#f6e7d4'; c.lineWidth = 6;
    for (const dy of [-10, 0, 10]) { c.beginPath(); c.moveTo(s * 74, 34 + dy * 0.5); c.lineTo(s * 96, 34 + dy); c.stroke(); }
    c.fillStyle = '#f09b9b'; c.beginPath(); c.ellipse(s * 70, 34, 20, 16, 0, 0, Math.PI * 2); c.fill();
  }
  // +250 skilt nederst
  c.save(); c.translate(0, 96); c.rotate(-0.06);
  c.fillStyle = '#ffd21f'; c.strokeStyle = INK; c.lineWidth = 5;
  c.beginPath(); c.roundRect(-64, -26, 128, 52, 8); c.fill(); c.stroke();
  c.fillStyle = INK; c.font = '900 32px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('+250', 0, 2);
  c.restore();
  c.restore();
}

const DECK_CARDS = [
  ['bombe', 'BOMBEN'],
  ['auktion', 'AUKTIONEN'],
  ['rov', 'MENNESKEROV'],
  ['boks', 'SORTE BOKS'],
  ['del', 'DEL / STJÆL'],
];
let deckFaces = null;
function cardsFan(c, t) {
  deckFaces ??= DECK_CARDS.map(([card, name]) => front({ card, name, text: '', cacheKey: 'intro-fan-' + card }));
  const n = deckFaces.length;
  for (let i = 0; i < n; i++) {
    const k = i - (n - 1) / 2;
    const sway = Math.sin(t * 2.6 + i * 0.7) * 0.04;
    c.save();
    c.translate(k * 46, Math.abs(k) * 16 - 12);
    c.rotate(k * 0.22 + sway);
    c.scale(0.32, 0.32);
    c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 0; c.shadowOffsetX = 10; c.shadowOffsetY = 12;
    c.drawImage(deckFaces[i], -230, -330);
    c.restore();
  }
}

// Kortmotiv, kort billedtekst og eventuel særtegning.
const headlines = {
  time: 'Sådan spiller I', speed: 'Svar hurtigt!',
  cards: 'Pas på kortene!', mole: 'Hvem er muldvarp?',
  final: 'Tophemmeligt!',
};
const art = {
  time: ['bund', 'Lyt til sangen', clock],
  speed: ['del', 'Hurtigt og rigtigt', c => player(c, 20, 0, 'cheer', 2)],
  cards: ['boks', '11 overraskelseskort', cardsFan],
  mole: ['gidsel', 'Hemmeligt ord (+250)', moleArt],
  final: ['skat', 'Den store finale', c => { player(c, 3, -107, 'cheer', 1.4); player(c, 4, 104, 'cheer', 1.4); player(c, 0, 0, 'cheer', 1.95); }],
};

function deal(box, page, index, elapsed) {
  const [card, text, draw] = art[page.key];
  const canvas = box.querySelector('.face');
  const face = front({ card, name: page.key === 'cards' ? 'Overraskelseskort' : page.title,
    text, art: () => {}, cacheKey: 'intro-' + page.key });
  const ink = canvas.getContext('2d'), motif = draw ?? ART[card];
  const bg = box.querySelector('.print'), c = bg.getContext('2d');
  const start = performance.now() - elapsed;
  let frame, last = -Infinity;
  function paint(t) {
    sheet(c, bg.width, bg.height, COLOR[card], t, index);
    if (!calm) {
      bits(c, t * 0.62, bg.width, bg.height, bg.width < 600 ? 12 : 32);
      burst(c, t, 0.25, bg.width * 0.45, bg.height * 0.4,
        { n: 75, seed: index + 1, speed: bg.height, life: 1, size: 12, colors: [PAPER, INK, ...FIELDS] });
    }
    ink.clearRect(0, 0, canvas.width, canvas.height);
    ink.drawImage(face, 0, 0);
    ink.save();
    ink.translate(230, 322);
    if (!calm) {
      const beat = Math.sin(t * 4);
      ink.translate(0, -12 * beat);
      ink.rotate((page.key === 'expose' ? 0.22 : 0.055) * Math.sin(t * 3));
      const scale = 1 + 0.035 * beat;
      ink.scale(scale, scale);
    }
    motif(ink, t);
    ink.restore();
  }
  function resize() {
    bg.width = box.clientWidth;
    bg.height = box.clientHeight;
    paint(calm ? 0 : (performance.now() - start) / 1000);
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(box);
  function animate(time) {
    // Match the printed cutouts' stop-motion cadence for the entire slide.
    const tick = Math.floor((time - start) * 0.015);
    if (tick !== last) {
      last = tick;
      paint(tick / 15);
    }
    frame = requestAnimationFrame(animate);
  }
  if (!calm) frame = requestAnimationFrame(animate);
  return () => { observer.disconnect(); cancelAnimationFrame(frame); };
}

// Samme ur på storskærmen og telefonerne, også efter genindlæsning.
let lastStart, dialog, timer, waitTimer;

export function intro(s, now) {
  clearTimeout(waitTimer);
  if (s.phase !== 'ready' || s.skipIntro) {
    dialog?.close();
    return;
  }
  if (!s.introAt || lastStart === s.introAt) return;
  const wait = s.introAt - now();
  if (wait > 50) {
    waitTimer = setTimeout(() => intro(s, now), wait);
    return;
  }
  lastStart = s.introAt;
  const pages = [
    [9500, 'time', '30 sekunder', 'Læs spørgsmålet, lyt til sangen, og tal sammen. I har 30 sekunder. Den første fra holdet, der trykker, giver holdets stemme.'],
    [12500, 'speed', '5.000 point', 'Svar rigtigt først, og få 5.000 point. Jo længere I venter, jo færre point får I.'],
  ];
  if (s.cardsOn) pages.push([9000, 'cards', 'Pas på kortene!', 'Undervejs kan I vinde point, miste dem eller stjæle dem fra andre hold.']);
  if (s.moleOn) pages.push([14500, 'mole', 'Muldvarpen', 'Ét hold er hemmeligt muldvarp med et hemmeligt ord. Hver gang de får det sagt, får de +250 point – og muldvarpen spæner over skærmen! Halvvejs skal flertallet blive enige om, hvem muldvarpen er: gætter I rigtigt, deler I pointene – ellers beholder muldvarpen dem.']);
  pages.push([10000, 'final', 'Hvem fører?', 'Point og stilling er hemmelige. Først når quizzen er slut, afslører vi vinderne!']);

  let end = s.introAt;
  const slides = pages.map(([duration, key, title, text]) => ({ start: end, end: end += duration, key, title, text }));
  if (now() >= end) return;
  const box = document.createElement('dialog');
  dialog = box;
  box.className = 'quiz-intro';
  box.setAttribute('aria-label', 'Sådan spiller I');
  box.innerHTML = '<canvas class="print" aria-hidden="true"></canvas><article aria-live="polite"></article><footer><span></span><button>Spring intro over</button></footer>';
  box.querySelector('button').onclick = () => box.close();
  let cleanup;
  box.onclose = () => { cleanup?.(); if (dialog === box) clearTimeout(timer); box.remove(); };
  document.body.append(box);
  box.showModal();
  function advance() {
    if (!box.open || dialog !== box) return;
    const time = now(), i = slides.findIndex(page => page.end > time);
    if (i < 0) return box.close();
    const page = slides[i];
    cleanup?.();
    const article = box.querySelector('article');
    article.innerHTML = `<div class="deck" aria-hidden="true">
      <canvas width="460" height="660"></canvas><canvas width="460" height="660"></canvas>
      <canvas class="face" width="460" height="660"></canvas></div>
      <div class="rule"><h1><span class="intro-topic">${page.title}. </span>${headlines[page.key]}</h1><p>${page.text}</p></div>`;
    for (const card of article.querySelectorAll('canvas:not(.face)')) card.getContext('2d').drawImage(back(), 0, 0);
    cleanup = deal(box, page, i, time - page.start);
    box.querySelector('footer span').textContent = `Sådan spiller I · ${i + 1} / ${slides.length}`;
    timer = setTimeout(advance, page.end - time);
  }
  advance();
}
