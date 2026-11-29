// Write the film's sound cues (window.FILM) to snd/cues.json
import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path'; import fs from 'node:fs';
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 720, height: 1280 } });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(pathToFileURL(path.join(here, 'film.html')).href); await p.evaluate(() => window.ready);
const F = await p.evaluate(() => ({ len: FILM.len, fps: FILM.fps, sfx: FILM.sfx, blur: FILM.blur }));
fs.writeFileSync(path.join(here, '..', 'snd', 'cues.json'), JSON.stringify(F, null, 1));
console.log(F.sfx.length, 'cues'); if (errs.length) console.log('ERRORS', errs);
await b.close();
