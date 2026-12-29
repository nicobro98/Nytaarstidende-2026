#!/usr/bin/env node
// Live-simulering af Nytårsquiz 2026:
// - Åbner Gamemaster i din RIGTIGE Google Chrome-profil (hvor Spotify allerede er logget ind!)
// - Åbner 4 bot-spillere i separate telefonvinduer nederst på skærmen
// - Udskriver spilkode og link, så du kan spille med fra din egen telefon samtidig.
//
// Brug:
//   npx --yes -p playwright-core node scripts/simulate.mjs https://nytaarstidende-2026.<dit-navn>.workers.dev
//   (eller uden URL for lokal test mod http://localhost:8787)

import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const BASE = (process.argv[2] || 'http://localhost:8787').replace(/\/$/, '');
const BOTS = [
  ['Anna', 23, 20],
  ['Simon', 24, 375],
  ['Freja', 21, 730],
  ['Malthe', 6, 1085],
];

// 1. Opret nyt spil direkte via API'et
const res = await fetch(`${BASE}/api/quiz/new`, { method: 'POST' });
if (!res.ok) throw new Error(`Kunne ikke oprette spil (${res.status})`);
const room = await res.json();
const { code } = room;

// 2. Åbn Gamemaster i din RIGTIGE Chrome-profil (med dit Spotify-login!)
const gmUrl = `${BASE}/gamemaster#gm=${encodeURIComponent(JSON.stringify(room))}`;
if (process.platform === 'darwin') {
  try {
    execFileSync('open', ['-a', 'Google Chrome', gmUrl]);
  } catch {
    execFileSync('open', [gmUrl]);
  }
} else if (process.platform === 'win32') {
  execFileSync('cmd.exe', ['/c', 'start', '', gmUrl]);
} else {
  execFileSync('xdg-open', [gmUrl]);
}

// 3. Åbn 4 bot-spillere i separate Playwright telefonvinduer nederst på skærmen
const browser = await chromium.launch({ channel: 'chrome', headless: false, args: ['--window-size=345,420'] });
const place = async (page, left, top, width, height) => {
  const cdp = await page.context().newCDPSession(page);
  const { windowId } = await cdp.send('Browser.getWindowForTarget');
  await cdp.send('Browser.setWindowBounds', { windowId, bounds: { left, top, width, height } });
};

for (const [name, ch, left] of BOTS) {
  const ctx = await browser.newContext({ viewport: null });
  const p = await ctx.newPage();
  await place(p, left, 495, 345, 420);
  await p.goto(`${BASE}/nytaar?k=${code}`);
  await p.waitForSelector('.name', { timeout: 15000 });
  await p.fill('.name', name);
  await p.click('.who');
  await p.waitForSelector('#pick button[data-c]');
  await p.click(`#pick button[data-c="${ch}"]`);
  await p.click('form button.main');
  await p.waitForSelector('.cast');
}

console.log(`\nLive-simulering klar!`);
console.log(`Gamemaster åbnet i din rigtige Chrome-profil (tryk "Åbn storskærm ↗" for 50/50 split-screen)`);
console.log(`Spilkode: ${code}`);
console.log(`Deltag fra din egen telefon: ${BASE}/nytaar?k=${code}`);
console.log(`Tryk Ctrl+C i terminalen (eller luk bot-vinduerne) for at afslutte simuleringen.\n`);

await new Promise(() => {});
