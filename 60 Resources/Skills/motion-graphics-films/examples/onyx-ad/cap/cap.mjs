import { chromium } from 'playwright';
import fs from 'node:fs';
const ys = process.argv.slice(2).map(Number);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
await p.goto(process.env.SITE || 'https://gigiberidze.com/', { waitUntil: 'networkidle' });
await p.addStyleTag({ content: '.onyx-root,.onyx-dock,.onyx-show-layer{display:none!important}' });
await p.waitForTimeout(1200);
fs.mkdirSync('shots', { recursive: true });
for (const y of ys) {
  // step there so scroll-driven pieces update like a real scroll
  const cur = await p.evaluate(() => scrollY);
  const steps = 12;
  for (let k = 1; k <= steps; k++) { await p.evaluate(v => window.scrollTo(0, v), cur + (y - cur) * k / steps); await p.waitForTimeout(40); }
  await p.waitForTimeout(900);
  await p.screenshot({ path: `shots/y${y}.png` });
  const r = await p.evaluate(() => { const e = document.querySelector('[data-onyx-item="work.rouse"]'); const k = document.querySelector('[data-onyx-item="work.knotwork"]'); const a = e.getBoundingClientRect(), c = k.getBoundingClientRect(); return { rouse: [a.left, a.top, a.width, a.height].map(Math.round), knot: [c.left, c.top, c.width, c.height].map(Math.round), sy: scrollY }; });
  console.log(y, JSON.stringify(r));
}
await b.close();
