// Real home page of gigiberidze.com at phone size (390 x 844, 2x), one screenshot every 40 px of scroll.
// Onyx's own layers are hidden: the film draws him. Serve the site build first (python3 -m http.server 3200 in out/).
import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
await p.goto(process.env.SITE || 'http://localhost:3200/', { waitUntil: 'networkidle' });
await p.addStyleTag({ content: '.onyx-root,.onyx-dock,.onyx-show-layer{display:none!important}' });
await p.waitForTimeout(1500);
for (let y = 0; y <= 640; y += 40) {
  const cur = await p.evaluate(() => scrollY);
  for (let k = 1; k <= 6; k++) { await p.evaluate(v => window.scrollTo(0, v), cur + (y - cur) * k / 6); await p.waitForTimeout(30); }
  await p.waitForTimeout(700);
  const sy = await p.evaluate(() => scrollY);
  await p.screenshot({ path: `assets/site/y${y}.jpg`, quality: 90 });
  if (sy !== y) console.log('asked', y, 'got', sy);
}
await b.close();
