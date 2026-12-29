// Storskærms-animation når muldvarpen eller værten tilføjer +250 muldvarpepoint.
// En tegnet muldvarpe-figur spæner ind over skærmen med en sæk +250 point.
// Afslører aldrig hvem muldvarpen er eller hvad ordet er.
import { points } from './net.js';

let seen = 0, timer = 0, styled = false;

function ensureStyle() {
  if (styled) return;
  styled = true;
  const s = document.createElement('style');
  s.textContent = `
    #molefx { position: fixed; inset: 0; z-index: 40; pointer-events: none; overflow: hidden; }
    #molefx[hidden] { display: none; }
    .mole-flash {
      position: fixed; inset: 0;
      box-shadow: inset 0 0 12vmax 1.5vmax rgba(255, 210, 31, .85);
      animation: moleEdge 1.1s ease-out forwards;
    }
    .mole-pop {
      position: absolute; top: 12vh; left: 50%; transform: translateX(-50%) rotate(-2deg);
      background: #ffd21f; color: #141414; border: 5px solid #141414;
      box-shadow: 12px 12px 0 #141414; padding: 20px 36px; text-align: center;
      animation: molePop 3.6s cubic-bezier(.16,1,.3,1) forwards;
    }
    .mole-pop .kicker { font: 900 17px/1 var(--sans, system-ui); letter-spacing: .16em; text-transform: uppercase; background: #141414; color: #ffd21f; display: inline-block; padding: 5px 12px; margin-bottom: 8px; }
    .mole-pop .bigpts { font: 900 clamp(38px, 6vw, 70px)/1 var(--serif, Georgia); margin: 4px 0; }
    .mole-pop .sub { font: 700 clamp(15px, 2vw, 22px)/1.25 var(--sans, system-ui); margin-top: 6px; }
    .mole-pop .pool { font: 700 14px/1.2 var(--mono, monospace); margin-top: 8px; opacity: .85; }

    .mole-runner {
      position: absolute; bottom: 6vh; left: -260px;
      display: flex; align-items: flex-end; gap: 0;
      filter: drop-shadow(0 0 0 #fff) drop-shadow(6px 8px 0 rgba(20,20,20,.45));
      animation: moleSprint 1.8s cubic-bezier(.22,.61,.36,1) forwards;
    }
    .mole-runner.pass2 {
      bottom: 16vh; left: auto; right: -260px;
      animation: moleSprintBack 1.8s 1.75s cubic-bezier(.22,.61,.36,1) both;
    }
    .mole-runner.pass2 svg { transform: scaleX(-1); animation: moleBobBack .22s ease-in-out infinite alternate; }
    .mole-runner svg { width: 220px; height: 195px; overflow: visible; animation: moleBob .22s ease-in-out infinite alternate; }
    .mole-runner .leg-l { transform-origin: 86px 142px; animation: moleLeg .18s ease-in-out infinite alternate; }
    .mole-runner .leg-r { transform-origin: 124px 142px; animation: moleLeg .18s ease-in-out infinite alternate-reverse; }
    .mole-runner .dust { animation: moleDust .35s ease-out infinite; }
    .mole-runner .dust2 { animation: moleDust .35s .17s ease-out infinite; }

    @keyframes moleEdge { 0% { opacity: 1; } 100% { opacity: 0; } }
    @keyframes molePop {
      0% { opacity: 0; transform: translateX(-50%) scale(.4) rotate(-9deg); }
      10% { opacity: 1; transform: translateX(-50%) scale(1.1) rotate(2.5deg); }
      17% { transform: translateX(-50%) scale(1) rotate(-1.5deg); }
      84% { opacity: 1; transform: translateX(-50%) scale(1) rotate(-1.5deg); }
      100% { opacity: 0; transform: translateX(-50%) scale(.9) translateY(-30px) rotate(2deg); }
    }
    @keyframes moleSprint {
      0% { transform: translateX(0); }
      100% { transform: translateX(calc(100vw + 520px)); }
    }
    @keyframes moleSprintBack {
      0% { transform: translateX(0); }
      100% { transform: translateX(calc(-100vw - 520px)); }
    }
    @keyframes moleBob {
      0% { transform: translateY(0) rotate(-3deg); }
      100% { transform: translateY(-14px) rotate(4deg); }
    }
    @keyframes moleBobBack {
      0% { transform: scaleX(-1) translateY(0) rotate(-3deg); }
      100% { transform: scaleX(-1) translateY(-14px) rotate(4deg); }
    }
    @keyframes moleLeg {
      0% { transform: rotate(-28deg); }
      100% { transform: rotate(28deg); }
    }
    @keyframes moleDust {
      0% { opacity: .95; transform: translate(0, 0) scale(.6); }
      100% { opacity: 0; transform: translate(-42px, -18px) scale(1.4); }
    }
  `;
  document.head.append(s);
}

function moleSvg(pts, flipText = false) {
  return `<svg viewBox="0 0 220 195" aria-hidden="true">
    <!-- Støvskyer og jordklumper bag muldvarpen -->
    <g class="dust">
      <circle cx="32" cy="156" r="11" fill="#8b6542"/>
      <circle cx="18" cy="144" r="7" fill="#c79e6b"/>
      <circle cx="44" cy="164" r="6" fill="#ffd21f"/>
    </g>
    <g class="dust2">
      <circle cx="24" cy="164" r="9" fill="#6b4a2b"/>
      <circle cx="8" cy="154" r="6" fill="#ffd21f"/>
    </g>
    <!-- Hvid papirklip-kontur -->
    <g stroke="#fff" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
      <ellipse cx="106" cy="116" rx="44" ry="48"/>
      <rect x="78" y="8" width="118" height="54" rx="10" transform="rotate(-7 137 35)"/>
    </g>
    <!-- Løbende ben & gravekløer -->
    <g class="leg-l">
      <path d="M86 142 L70 166 L54 166" stroke="#141414" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <path d="M54 166 L44 162 M54 166 L46 172" stroke="#e9a9a0" stroke-width="4" stroke-linecap="round"/>
    </g>
    <g class="leg-r">
      <path d="M124 142 L144 166 L160 164" stroke="#141414" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <path d="M160 164 L170 160 M160 164 L168 170" stroke="#e9a9a0" stroke-width="4" stroke-linecap="round"/>
    </g>
    <!-- Muldvarpe-krop -->
    <ellipse cx="106" cy="116" rx="44" ry="48" fill="#4e392d" stroke="#141414" stroke-width="4"/>
    <ellipse cx="114" cy="124" rx="26" ry="30" fill="#7c5d4b"/>
    <!-- Spion-hat (fedora) -->
    <ellipse cx="104" cy="70" rx="42" ry="9" fill="#141414"/>
    <path d="M76 70 L84 44 L122 44 L132 70 Z" fill="#1e2228" stroke="#141414" stroke-width="3"/>
    <rect x="80" y="61" width="48" height="7" fill="#ffd21f"/>
    <!-- Solbriller & snude -->
    <rect x="92" y="82" width="22" height="13" rx="3" fill="#141414"/>
    <rect x="118" y="82" width="22" height="13" rx="3" fill="#141414"/>
    <line x1="114" y1="88" x2="118" y2="88" stroke="#141414" stroke-width="3"/>
    <line x1="97" y1="86" x2="105" y2="86" stroke="#fff" stroke-width="2"/>
    <line x1="123" y1="86" x2="131" y2="86" stroke="#fff" stroke-width="2"/>
    <!-- Lyserød muldvarpe-snude & smørret grin -->
    <ellipse cx="145" cy="100" rx="13" ry="9" fill="#f09b9b" stroke="#141414" stroke-width="3"/>
    <circle cx="155" cy="99" r="5" fill="#e25d76"/>
    <path d="M116 112 Q132 122 146 110" stroke="#141414" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <!-- Arme løftet op med point-skiltet -->
    <path d="M78 106 L82 62" stroke="#4e392d" stroke-width="11" stroke-linecap="round"/>
    <path d="M136 106 L154 58" stroke="#4e392d" stroke-width="11" stroke-linecap="round"/>
    <circle cx="82" cy="60" r="7" fill="#f09b9b" stroke="#141414" stroke-width="2.5"/>
    <circle cx="154" cy="56" r="7" fill="#f09b9b" stroke="#141414" stroke-width="2.5"/>
    <!-- Gul point-pakke / skilt med +250 -->
    <g transform="rotate(-7 137 35)">
      <rect x="78" y="8" width="118" height="54" rx="10" fill="#ffd21f" stroke="#141414" stroke-width="4.5"/>
      <text x="137" y="42" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="30" fill="#141414"${flipText ? ' transform="translate(274 0) scale(-1 1)"' : ''}>+${points(pts)}</text>
    </g>
  </svg>`;
}

export function moleFx(ping, onSound, showVisual = true) {
  if (!ping || ping.id === seen) return;
  seen = ping.id;
  if (Date.now() - ping.at > 6000) return; // gammel ping ved genindlæsning
  onSound?.();
  if (!showVisual) return;
  ensureStyle();
  let el = document.getElementById('molefx');
  if (!el) { el = document.createElement('div'); el.id = 'molefx'; document.body.append(el); }
  el.hidden = false;
  el.innerHTML = `<div class="mole-flash"></div>
    <div class="mole-pop">
      <div class="kicker">MULDVARP!</div>
      <div class="bigpts">+${points(ping.pts)} POINT</div>
      <div class="sub">Det hemmelige ord blev sagt!</div>
      <div class="pool">Muldvarpepulje: ${points(ping.total)} point (${ping.n}×)</div>
    </div>
    <div class="mole-runner">${moleSvg(ping.pts)}</div>
    <div class="mole-runner pass2">${moleSvg(ping.pts, true)}</div>`;
  clearTimeout(timer);
  timer = setTimeout(() => { el.hidden = true; el.innerHTML = ''; }, 3900);
}
