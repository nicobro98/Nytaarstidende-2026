// Forbindelse til spillet: genopretter selv og holder uret synkront med serveren.
export function connect(code, hello, on) {
  let ws, alive = 0, offset = 0, best = 1e9, tries = 0, stopped = false, beat, retry;
  const send = m => { if (ws?.readyState === 1) { ws.send(JSON.stringify(m)); return true; } on.error?.('Ingen forbindelse, prøv igen om lidt'); return false; };
  const open = () => {
    clearTimeout(retry); if (stopped) return;
    const me = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/quiz/ws/${code}`);
    alive = Date.now();
    me.onopen = () => {
      tries = 0; best = 1e9; on.status?.(true); const h = hello(); if (h) send(h);
      for (let i = 0; i < 5; i++) setTimeout(() => me === ws && me.readyState === 1 && send({ t: 'time', c: Date.now() }), i * 250);
      clearInterval(beat);
      beat = setInterval(() => { if (Date.now() - alive > 35000) return me.close(); if (me.readyState === 1) me.send('ping'); }, 12000);
    };
    me.onmessage = e => {
      alive = Date.now(); if (e.data === 'pong') return;
      const m = JSON.parse(e.data);
      if (m.t === 'time') { const rtt = Date.now() - m.c; if (rtt < best) { best = rtt; offset = m.s + rtt / 2 - Date.now(); } return; }
      if (m.t === 'gone') { stopped = true; }
      on[m.t]?.(m.t === 'error' ? m.msg : m);
    };
    me.onclose = () => { if (me !== ws || stopped) return; on.status?.(false); retry = setTimeout(open, Math.min(5000, 400 * 2 ** tries++)); };
  };
  open();
  // Har telefonen sovet, kan forbindelsen være død uden at vide det
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !stopped && (ws.readyState > 1 || Date.now() - alive > 16000)) { const old = ws; open(); old.close(); } });
  return { send, now: () => Date.now() + offset, stop() { stopped = true; clearInterval(beat); clearTimeout(retry); ws.close(); } };
}
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Løsesumsbogstaver. Skærmlæsere får det hele ord.
export const letters = str => {
  let i = 0; const words = str.split(' ');
  return `<div class="rs" role="heading" aria-level="1" aria-label="${esc(str)}" style="--n:${Math.max(6, ...words.map(w => w.length))}">${words.map(w => `<span aria-hidden="true">${[...w].map(ch => `<i style="--i:${i};--r:${(i++ * 37 % 10) / 10}">${esc(ch)}</i>`).join('')}</span>`).join('')}</div>`;
};
export const mast = (l = '', r = '') => `<header class="mast"><b>Nytårstidende</b><div class="bar0"><span>${l}</span><span>${r}</span></div></header>`;
// Holdets avishoved: navn og point
export const mine = s => mast(s.n ? `Sang ${s.n} af ${s.total}` : 'Nytårsquiz', s.score === null ? '' : `<span id="pts">${points(s.score)} point</span>`).replace('</header>', `<div class="bar0 two"><span id="who">${esc(s.me.name)}</span></div></header>`);
export const FIELD = {
  Danmark: '#ffd21f',
  Internationalt: '#8fd3f0',
  'Dansk tv': '#ff9ec4',
  Film: '#c7b4ff',
  Musik: '#b9d83c',
  'Folk vi mistede': '#b5b3ac',
  Sport: '#7fe0b0',
  'Den manglende overskrift': '#ffdb4d',
  'Hvad skal det koste?': '#ff9466',
  'Hvem har sagt det?': '#f6a6ff',
  'Google Trends': '#ff8a1f',
};
export const points = n => n.toLocaleString('da-DK');
