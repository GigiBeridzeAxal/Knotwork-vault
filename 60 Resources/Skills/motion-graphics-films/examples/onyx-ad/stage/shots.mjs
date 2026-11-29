// Review tool. node shots.mjs sheet [--from a] [--to b] [--step s] [--w px]   contact sheet (one tile per step)
//              node shots.mjs at t1 t2 ...                                     full-size stills (1080 x 1920)
//              node shots.mjs strip t [--n 8]                                  n consecutive frames from t
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2), mode = argv[0];
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const out = path.join(here, 'out', 'review'); fs.mkdirSync(out, { recursive: true });
const scale = mode === 'at' ? 1.5 : mode === 'grid' ? 0.75 : parseFloat(opt('--scale', '0.5'));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: scale });
const errs = [];
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await page.goto(pathToFileURL(path.join(here, 'film.html')).href);
await page.evaluate(() => window.ready);
const cdp = await page.context().newCDPSession(page);
const shot = async (t, file) => {
  await page.evaluate(x => window.seek(x), t);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: 720, height: 1280, scale } });
  fs.writeFileSync(file, Buffer.from(data, 'base64'));
};
const fps = 30;
if (mode === 'sheet') {
  const from = parseFloat(opt('--from', '0')), to = parseFloat(opt('--to', '21.4')), step = parseFloat(opt('--step', '0.5'));
  const files = [];
  for (let t = from, i = 0; t <= to + 1e-6; t += step, i++) { const f = path.join(out, `s${String(i).padStart(3, '0')}.jpg`); await shot(Math.min(t, 21.399), f); files.push([f, t]); }
  const w = parseInt(opt('--w', '180'), 10), cols = parseInt(opt('--cols', '8'), 10);
  const name = path.join(out, `sheet_${from}-${to}.jpg`);
  execFileSync('montage', [...files.flatMap(([f, t]) => ['-label', t.toFixed(2), f]), '-tile', `${cols}x`, '-geometry', `${w}x${Math.round(w * 16 / 9)}+3+3`, '-pointsize', '14', '-background', '#222', '-fill', '#ddd', name]);
  files.forEach(([f]) => fs.rmSync(f));
  console.log(name);
} else if (mode === 'at') {
  for (const a of argv.slice(1)) { const t = parseFloat(a); const f = path.join(out, `at_${t.toFixed(2)}.jpg`); await shot(t, f); console.log(f); }
} else if (mode === 'grid') {
  // stills at phone-like size (540 x 960), two per row
  const ts = argv.slice(1).filter(a => !a.startsWith('--')).map(parseFloat), files = [];
  for (const t of ts) { const f = path.join(out, `g_${t.toFixed(2)}.jpg`); await shot(t, f); files.push([f, t]); }
  const name = path.join(out, `grid_${ts.map(t => t.toFixed(2)).join('_')}.jpg`);
  execFileSync('montage', [...files.flatMap(([f, t]) => ['-label', t.toFixed(2), f]), '-tile', '2x', '-geometry', '540x960+4+4', '-pointsize', '18', '-background', '#222', '-fill', '#ddd', name]);
  files.forEach(([f]) => fs.rmSync(f));
  console.log(name);
} else if (mode === 'strip') {
  const t0 = parseFloat(argv[1]), n = parseInt(opt('--n', '8'), 10);
  const f0 = Math.round(t0 * fps), files = [];
  for (let k = 0; k < n; k++) { const f = path.join(out, `k${f0}_${k}.jpg`); await shot((f0 + k) / fps, f); files.push([f, (f0 + k) / fps]); }
  const w = parseInt(opt('--w', '220'), 10);
  const name = path.join(out, `strip_${t0.toFixed(2)}.jpg`);
  execFileSync('montage', [...files.flatMap(([f, t]) => ['-label', t.toFixed(3), f]), '-tile', `${n > 4 ? 4 : n}x`, '-geometry', `${w}x${Math.round(w * 16 / 9)}+3+3`, '-pointsize', '14', '-background', '#222', '-fill', '#ddd', name]);
  files.forEach(([f]) => fs.rmSync(f));
  console.log(name);
}
if (errs.length) console.log('ERRORS:\n' + [...new Set(errs)].join('\n'));
await browser.close();
