// Skærmene, mens et kort er i gang. Serveren bestemmer indholdet; her bliver det til avis.
import { esc, letters } from './net.js';
import { portrait, cutout } from './paper.js';
import { COLOR, front } from './kort.js';
import { hash } from './fx.js';
const fig = m => `<figure><img src="${portrait(m.char)}" alt=""><figcaption>${esc(m.name)}</figcaption></figure>`;
const btn = b => `<button data-v="${esc(b.v)}" class="${b.char === undefined ? 'main' : 'face'}">${b.char === undefined ? '' : `<img src="${portrait(b.char)}" alt="">`}<span>${esc(b.label)}</span></button>`;
let _gavelImgs;
function gavelImgs() {
  if (_gavelImgs) return _gavelImgs;
  const head = cutout('auc-gavel-head', 210, 120, 48, 60, 2, c => {
    c.fillStyle = '#9b5e2a'; c.beginPath(); c.roundRect(14, -10, 128, 20, 6); c.fill();
    c.fillStyle = '#8b4e1e'; c.beginPath(); c.roundRect(-24, -36, 48, 72, 6); c.fill();
    c.fillStyle = '#ffd21f'; c.beginPath(); c.roundRect(-29, -46, 58, 16, 4); c.fill();
    c.beginPath(); c.roundRect(-29, 30, 58, 16, 4); c.fill();
  }, 5);
  const block = cutout('auc-gavel-block', 174, 66, 87, 36, 2, c => {
    c.fillStyle = '#6f4222'; c.beginPath(); c.moveTo(-64, 0); c.lineTo(64, 0); c.lineTo(74, 24); c.lineTo(-74, 24); c.closePath(); c.fill();
    c.fillStyle = '#9b5e2a'; c.beginPath(); c.moveTo(-54, -13); c.lineTo(54, -13); c.lineTo(62, 0); c.lineTo(-62, 0); c.closePath(); c.fill();
  }, 5);
  _gavelImgs = { head: head.img.toDataURL('image/png'), block: block.img.toDataURL('image/png') };
  return _gavelImgs;
}

export function panel(ev, points) { // points: holdets eget tal, udelades hos værten
  const s = ev.scr, a = ev.ask, fx = s.bang ? 'bang' : s.bomb && (a || points === undefined) ? 'tick' : s.party || s.coins ? 'party' : ''; let own = '';
  if (ev.stage === 'rules') {
    const emphasize = line => esc(line).replace(/([+−]?[0-9][0-9.]* (?:point|sekunder)|50\/50|ALLE|DEL|STJÆL)/g, '<strong>$1</strong>');
    return `<section class="card-rules" style="--field:${COLOR[ev.card]}">
      <canvas width="460" height="660" aria-hidden="true"></canvas>
      <article><header><b>${esc(ev.name)}</b><span data-until="${ev.until}" role="timer"></span></header>
      <h1>${esc(s.text)}</h1>${s.lines.map(line => `<p>${emphasize(line)}</p>`).join('')}</article>
    </section>`;
  }
  if (ev.ballot) {
    const me = ev.ballot.members.find(m => !ev.ballot.mine[m.id]);
    own = me ? `<h2>${esc(me.name)} stemmer</h2><div class="faces" data-m="${me.id}">${ev.ballot.all.filter(m => m.id !== me.id).map(m => btn({ v: m.id, label: m.name, char: m.char })).join('')}</div>` : '<p class="big">I har stemt.</p>';
  } else if (ev.bid) {
    const b = ev.bid, opts = [b.min, b.min + 1000, b.min + 2500, b.have].filter((x, i, l) => x >= b.min && x <= b.have && l.indexOf(x) === i);
    own = b.mine ? `<p class="big">I har højeste bud: ${b.best.toLocaleString('da-DK')} point</p>` : opts.length ? `<p class="big">I har ${b.have.toLocaleString('da-DK')} point</p><div class="bids">${opts.map(x => btn({ v: x, label: `Byd ${x.toLocaleString('da-DK')}${x === b.have ? ' (alt)' : ''}` })).join('')}</div>` : `<p class="big">I har ${b.have.toLocaleString('da-DK')} point og kan ikke byde over.</p>`;
  } else if (a) own = `<p class="big">${esc(a.text)}</p>${a.lock ? `<p class="big vent" data-lock="${a.lock}"></p>` : ''}<div class="${a.btns.some(b => b.char !== undefined) ? 'faces' : 'bids'}">${a.btns.map(btn).join('')}</div>`;
  else if (ev.wait) own = `<p class="big">${esc(ev.wait)}</p>`;
  const head = a?.head ?? s.head, hide = a && !a.bomb && !s.jail;
  const gi = ev.card === 'auktion' && (ev.stage === 'bid' || ev.stage === 'saelg' || ev.stage === 'done') ? gavelImgs() : null;
  const auctionGavel = gi ? `<div class="auc-gavel ${s.bid || ev.stage === 'done' ? 'slam' : 'idle'}" data-hit="${s.bid?.n ?? ev.stage}" aria-hidden="true"><svg class="gavel-sparks" viewBox="0 0 220 145"><g stroke="#131313" stroke-width="5" stroke-linecap="round"><line x1="22" y1="88" x2="4" y2="76"/><line x1="36" y1="68" x2="22" y2="50"/><line x1="120" y1="88" x2="138" y2="76"/></g></svg><img class="gavel-block" src="${gi.block}" alt=""><img class="gavel-head" src="${gi.head}" alt=""></div>` : '';
  const bidBadge = s.bid ? `<div class="bid-flash" data-bid="${s.bid.n}"><span class="bid-sum">${s.bid.sum.toLocaleString('da-DK')} POINT!</span><span class="bid-who">${s.bid.who.map(p => `<img src="${portrait(p.char)}" alt="">`).join('')}<b>${esc(s.bid.team)}</b></span></div>` : '';
  const moleStamp = s.moleReveal ? `<div class="mole-reveal"><span class="mole-stamp">${s.caught ? 'FANGEDE MULDVARPEN!' : 'AFSLØRET!'}</span><div class="mole-word">HEMMELIGT ORD: <b>"${esc(s.word)}"</b></div><div class="mole-pts">${s.caught ? 'STJÅLET: ' : '+'}${(s.pts ?? 0).toLocaleString('da-DK')} POINT (${s.count ?? 0}×)</div></div>` : '';
  return `<div class="evin ${fx} ${s.jail ? 'jail' : ''} ${s.moleReveal ? 'mole-spot' : ''}" style="--field:${COLOR[ev.card] ?? '#ffd21f'}"><div class="field">${letters(head)}</div><div class="in">
    ${auctionGavel}${s.figs.length && !hide && !ev.ballot ? `<div class="figs">${s.figs.map(p => `<figure><img src="${portrait(p.char, s.moleReveal ? 'moleCheer' : 'cheer')}" alt=""><figcaption>${esc(p.name)}</figcaption></figure>`).join('')}</div>` : ''}${moleStamp}${bidBadge}${a ? '' : `<p class="said">${esc(s.text)}</p>`}
    ${ev.until ? `<div class="tid" data-until="${ev.until}"></div>` : ''}${ev.count && points === undefined ? `<p class="big">${ev.count[0]} af ${ev.count[1]} har stemt</p>` : ''}${s.box ? '<div class="boks">?</div>' : ''}
    ${s.lines ? `<ul>${s.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}${own}</div></div>`;
}
export function mount(el, ev, now, send, points) { // sætter kun ind, når noget er ændret
  const html = panel(ev, points), stage = ev.id + ev.stage + (ev.scr.q ?? '') + ev.scr.head + (ev.ask?.bomb ? 'min' : ''), fresh = el.dataset.stage !== stage;
  if (el.dataset.html !== html) { const top = el.scrollTop; el.dataset.html = html; el.innerHTML = html; el.classList.toggle('still', !fresh); el.scrollTop = fresh ? 0 : top; }
  if (fresh && ev.stage === 'rules') {
    el.querySelector('canvas').getContext('2d').drawImage(front(ev), 0, 0);
  }
  if (fresh) { el.dataset.stage = stage; if (ev.ask || ev.ballot || ev.bid) try { navigator.vibrate?.(ev.ask?.bomb ? [80, 80, 80, 80, 80] : [150, 60, 150]); } catch {} }
  el.onclick = e => { const b = e.target.closest('[data-v]'); if (b && send) send({ t: 'ev', id: ev.id, v: isNaN(b.dataset.v) ? b.dataset.v : +b.dataset.v, m: b.closest('[data-m]')?.dataset.m }); };
  if (points === undefined) { fit(el); el.querySelectorAll('img').forEach(i => { if (!i.complete) i.onload = () => fit(el); }); onresize = () => el.hidden || fit(el); }
  clearInterval(el.timer); const run = () => {
    el.querySelectorAll('[data-until]').forEach(x => { x.textContent = Math.max(0, Math.ceil((x.dataset.until - now()) / 1000)); });
    const lock = el.querySelector('[data-lock]'); if (lock) { const left = lock.dataset.lock - now(); lock.textContent = left > 0 ? `Vent ${Math.ceil(left / 1000)} …` : 'SEND DEN NU!'; el.querySelectorAll('[data-v]').forEach(b => { b.disabled = left > 0; }); }
    if (ev.scr.bomb) el.getAnimations({ subtree: true }).forEach(a => { if (a.animationName === 'alarm') a.playbackRate = 1 + Math.min(1.5, Math.max(0, now() - ev.at) / 3000); });
  };
   run(); el.timer = setInterval(run, 100); el.hidden = false;
}
// Storskærm: alt skal kunne ses på én gang, fri af knapperne nederst
function fit(el) {
  const rs = el.querySelector('.rs'), inn = el.querySelector('.in'); if (!rs) return; el.hidden = false;
  for (let z = 1; z > 0.28; z -= 0.06) { rs.style.zoom = Math.max(0.5, z); inn.style.zoom = z; inn.style.maxWidth = `min(${980 / z}px, ${innerWidth * 0.94 / z}px)`; if (inn.getBoundingClientRect().bottom - el.getBoundingClientRect().top + el.scrollTop < innerHeight - 78) break; }
}
export function unmount(el) { clearInterval(el.timer); el.hidden = true; el.innerHTML = ''; delete el.dataset.html; delete el.dataset.stage; }
// Bomben: fuldt tryk efter ca. 4,5 sekunder, og så bliver den der med falske klimakser og pludselige stop.
// Musikken ved ikke, hvornår den springer, så den kan ikke røbe det.
export function bombMusic(seed) {
  const out = [], END = 25, holes = []; for (let t = 5.25 + 1.5 * hash(seed), i = 1; t < END; t += 2.4 + 2.2 * hash(seed + i++)) holes.push(t);
  const quiet = t => holes.some(h => t > h && t < h + 0.42), add = (t, ...x) => { if (!quiet(t)) out.push([t, ...x]); };
  let t = 0.5, n = 0; while (t < END) {
    const k = Math.min(1, t / 4.5), step = 0.46 - 0.3 * k ** 0.8, up = 2 ** ((k * 7 + Math.min(5, Math.max(0, t - 4.5) * 0.24)) / 12);
    add(t, 'tick', 1 + 0.5 * k); add(t, 'bass', (n % 2 ? 58.3 : 55) * up, 0.12 + 0.2 * k); // to toner, der gnider mod hinanden
    if (n % 2 === 0 || k > 0.75) add(t, 'kick', 0.45 + 0.5 * k); if (k > 0.35 && n % 2) add(t, 'snare', 0.1 + 0.28 * k); if (k > 0.55) add(t + step / 2, 'tick', 1.9);
    if (k > 0.7 && n % 4 === 0) add(t, 'tone', 466 * up, step * 1.8, 'sawtooth', 0.09 * k, 440 * up); if (k > 0.7 && n % 4 === 2) add(t, 'tone', 622 * up, step * 1.8, 'sawtooth', 0.09 * k, 587 * up);
    t += step; n++;
  }
  out.push([0.5, 'riser', 4]); let from = 4.5; for (const h of holes) { out.push([from, 'riser', Math.max(0.6, h - from)], [h + 0.42, 'boom']); from = h + 0.42; } // stigning, stop, slag, forfra
  return out;
}
export function sounds(ev) { // kun værtens pc
  const s = ev.scr, out = [[0, 'whoosh', 0.5], [0.25, 'boom']];
  if (s.bomb) out.push(...bombMusic(ev.id));
  if (s.bang) out.push([0, 'noise', 1.6, 3000, 1, 60], [0.05, 'boom'], [0.3, 'boom']);
  if (s.moleReveal) { out.push([0.1, 'riser', 1.0], [1.15, 'boom'], [1.2, 'chord', 440, 1.8]); for (let i = 0; i < 8; i++) out.push([1.3 + i * 0.1, 'coin']); }
  else if (s.party || s.coins) { out.push([0.3, 'chord', 392, 1.6]); for (let i = 0; i < 10; i++) out.push([0.4 + i * 0.11, 'coin']); }
  if (s.drink) out.push([0.3, 'howl']); if (s.jail) out.push([0.3, 'tone', 110, 1.4, 'sawtooth', 0.3, 70]);
  if (ev.stage === 'open') { out.push([0.3, 'riser', 4.4]); for (let i = 0; i < 12; i++) out.push([0.6 + i * 0.36, 'kick', 0.8]); }
  if (ev.until) for (let i = 1; i < 6; i++) out.push([5 + i, 'tick', 0.7]); return out.sort((a, b) => a[0] - b[0]);
}
