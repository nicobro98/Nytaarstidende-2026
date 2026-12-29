import { Sound } from './fx.js';
import { bassLine } from './finale.js';

// Brug finalens rytme, men hold tempo og lydstyrke nede under tilmelding.
export function lobbyMusic(button) {
  let track, timer, enabled = true, finished = false, active = false;
  function label() {
    button.hidden = !active;
    button.textContent = !enabled || track?.ac.state !== 'running' ? 'Start ventemusik' : 'Slå ventemusik fra';
  }
  function unlock() {
    if (!enabled || finished) return;
    if (!window.AudioContext && !window.webkitAudioContext) { enabled = false; return; }
    if (!track) {
      track = new Sound();
      track.vol.gain.value = 0.18;
      track.ac.onstatechange = label;
    }
    track.ac.resume().catch(label);
  }
  function start() {
    if (!active || !enabled || timer) return;
    unlock();
    if (!track) return;
    let at = track.ac.currentTime + 0.05, step = 0;
    function schedule() {
      const now = track.ac.currentTime;
      if (at < now) at = now;
      while (at < now + 2) {
        track.bass(at, bassLine[step % bassLine.length], 0.075);
        if (step % 4 === 0) track.kick(at, 0.48);
        if (step % 8 === 4) track.snare(at, 0.12);
        at += 0.15;
        step++;
      }
    }
    schedule();
    timer = setInterval(schedule, 500);
  }
  function silence() {
    clearInterval(timer); timer = null;
    track?.stop(); track = null;
    label();
  }
  function finish() { finished = true; active = false; silence(); }
  return {
    unlock,
    finish,
    stop() { finish(); finished = false; },
    toggle() {
      enabled = !enabled || track?.ac.state !== 'running';
      if (enabled) { unlock(); start(); } else silence();
      label();
    },
    update(s) {
      if (s.phase === 'lobby') finished = false;
      if (finished) return;
      if (s.phase === 'lobby' || s.phase === 'ready') active = true;
      else if (s.phase !== 'q' || s.n !== 1) return finish();
      start(); label();
    },
  };
}
