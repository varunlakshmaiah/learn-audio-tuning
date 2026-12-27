// Opens dist/index.html from disk in a local Chromium browser, clicks through every section,
// and fails on any page error. Usage: node scripts/smoke.mjs [screenshot-dir]
import puppeteer from 'puppeteer-core';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const exe = process.env.CHROME || '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser';
const shots = process.argv[2];
const browser = await puppeteer.launch({
  executablePath: exe,
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required'],
});
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => m.type() === 'error' && errors.push('console: ' + m.text()));
await page.setViewport({ width: +(process.env.WIDTH || 1440), height: 900 });
if (process.env.THEME) await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: process.env.THEME }]);
await page.goto(pathToFileURL(resolve('dist/index.html')).href);
await new Promise((r) => setTimeout(r, 800));
if (errors.length) {
  console.log(errors);
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const click = async (sel) => {
  await page.$eval(sel, (e) => e.click());
  await wait(300);
};

await click('#map button:nth-child(4)');
await click('#play');
await wait(2500);
if (shots) await page.screenshot({ path: `${shots}/learn.png` });
await click('#next');
for (const v of ['ear', 'fix', 'studio', 'toolbox', 'learn']) {
  await page.evaluate((h) => (location.hash = h), v);
  await wait(600);
  if (v === 'fix') await click('#jcheck');
  if (v === 'studio') {
    await click('#mexample').catch(() => {});
    await page.$eval('#apo', (e) => (e.value = 'Filter 1: ON PK Fc 100 Hz Gain -3.0 dB Q 1.00'));
    await click('#apoload');
  }
  if (shots) await page.screenshot({ path: `${shots}/${v}.png`, fullPage: true });
}
const state = await page.evaluate(() => ({
  play: document.querySelector('#play').textContent,
  io: document.querySelector('#iomsg')?.textContent,
}));
await browser.close();
console.log(JSON.stringify({ errors, state }));
process.exit(errors.length ? 1 : 0);
