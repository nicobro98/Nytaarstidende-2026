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

// Kortmotiv, kort billedtekst og eventuel særtegning.
const headlines = {
  time: 'Sådan spiller I', speed: 'Svar hurtigt!', trends: 'Gæt førstepladsen',
  cards: 'Pas på kortene!',
  bus: 'Tør I satse?', stab: 'Ven eller fjende?', final: 'Tophemmeligt!',
};
const art = {
  time: ['bund', 'Lyt til sangen', clock],
  speed: ['del', 'Hurtigt og rigtigt', c => player(c, 20, 0, 'cheer', 2)],
  trends: ['likely', 'Hvad trendede mest?'],
  cards: ['boks', 'Alt kan ske!'],
  bus: ['bombe', 'Del sejren eller sats'],
  stab: ['rov', 'Hvem tager præmien?'],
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
let lastStart, dialog, timer;

export function intro(s, now) {
  if (s.phase !== 'ready' || s.skipIntro) {
    dialog?.close();
    return;
  }
  if (!s.introAt || lastStart === s.introAt) return;
  lastStart = s.introAt;
  const pages = [
    [6000, 'time', '30 sekunder', 'Lyt til sangen, og tal sammen. I har 30 sekunder. Det første svar fra holdets telefoner tæller.'],
    [8500, 'speed', '5.000 point', 'Svar rigtigt i første sekund, og få 5.000 point. Jo længere I venter, jo færre point får I. I sidste sekund får I 3.000.'],
  ];
  if (s.trends) pages.push([7500, 'trends', 'Google Trends', 'Gæt, hvad der trendede mest. Førstepladsen giver fulde point. De næste tre giver 75 %, 50 % og 25 %.']);
  if (s.cardsOn) pages.push([5500, 'cards', 'Pas på kortene!', 'Undervejs kan I vinde point, miste dem eller stjæle dem fra andre hold.']);
  if (s.multipleTeams) {
    pages.push([9500, 'bus', 'Under bussen', 'Er I flere hold i spidsen, kan I dele sejren eller kaste de andre under bussen. Kun ét hold kan slippe godt fra det. Prøver flere, ryger de selv ud!']);
  }
  if (s.stikOn && s.teamPlay) {
    pages.push([7500, 'stab', 'Rygstik', 'Vinder I sammen? Så får I et sidste valg på telefonen. Del præmien med holdet, eller stik de andre i ryggen og tag det hele selv.']);
  }
  pages.push([7000, 'final', 'Hvem fører?', 'Point og stilling er hemmelige. Først når quizzen er slut, afslører vi vinderne!']);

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
