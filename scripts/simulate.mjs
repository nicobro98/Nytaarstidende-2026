#!/usr/bin/env node
// Live-simulering af Nytårsquiz 2026 i Chrome:
// Åbner Gamemaster + Storskærm + 4 bot-spillere i separate vinduer, så du selv kan scanne QR-koden
// og spille med fra din egen telefon mod bots før nytårsaften.
//
// Brug:
//   npx --yes -p playwright-core node scripts/simulate.mjs https://nytaarstidende-2026.<dit-navn>.workers.dev
//   (eller uden URL for lokal test mod http://localhost:8787)

import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const BASE = (process.argv[2] || 'http://localhost:8787').replace(/\/$/, '');
const BOTS = [
  ['Anna', 23, 20],
  ['Simon', 24, 375],
  ['Freja', 21, 730],
  ['Malthe', 6, 1085],
];

const browser = await chromium.launch({ channel: 'chrome', headless: false, args: ['--window-size=720,460'] });

const gmCtx = await browser.newContext({ viewport: null });
const gm = await gmCtx.newPage();
await gm.goto(`${BASE}/gamemaster`);

// Opret nyt spil åbner automatisk Storskærm i højre halvdel
const [stage] = await Promise.all([
  gmCtx.waitForEvent('page'),
  gm.click('[data-do=new]'),
]);
await gm.waitForSelector('input[value=me]');
await stage.waitForLoadState('domcontentloaded');
const code = await gm.evaluate(() => JSON.parse(localStorage.gm).code);

const place = async (page, left, top, width, height) => {
  const cdp = await page.context().newCDPSession(page);
  const { windowId } = await cdp.send('Browser.getWindowForTarget');
  await cdp.send('Browser.setWindowBounds', { windowId, bounds: { left, top, width, height } });
};
await place(gm, 20, 40, 700, 440);
await place(stage, 735, 40, 700, 440);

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
console.log(`Spilkode: ${code}`);
console.log(`Deltag fra din egen telefon: ${BASE}/nytaar?k=${code}`);
console.log(`Tryk Ctrl+C i terminalen (eller luk Chrome) for at afslutte simuleringen.\n`);

await new Promise(() => {});
