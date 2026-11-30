// Render the film. node render.mjs [--from S] [--to S] [--sub N] [--jobs J] [--scale F] [--out file.mp4]
//                  node render.mjs --encode [--scale F] [--out file.mp4]   (encode the frames already on disk)
// Stage 1280 x 720 CSS px at deviceScaleFactor 1.5 x F (1920 x 1080 at F = 1), 30 fps, H.264 yuv420p, silent.
// Frames are JPEG q95 in <out dir>/frames, kept so a range can be rendered again.
// A frame inside a FILM.blur interval is the mean of N sub-frames spread over 80% of the frame time.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const scale = parseFloat(opt('--scale', '1'));
const out = path.resolve(opt('--out', path.join(here, 'out', 'preview', 'onyx-open-silent.mp4')));
const frames = path.join(path.dirname(out), scale === 1 ? 'frames' : `frames-s${scale}`), subDir = path.join(frames, 'sub');
fs.mkdirSync(frames, { recursive: true });
const fname = n => path.join(frames, `f${String(n).padStart(5, '0')}.jpg`);
const url = pathToFileURL(path.join(here, 'open.html')).href;
const DSF = 1.5 * scale;

async function openPage() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: DSF });
  page.on('pageerror', e => console.error('pageerror:', e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto(url);
  await page.evaluate(() => window.ready);
  const cdp = await page.context().newCDPSession(page);
  const shot = async (t, file) => {
    await page.evaluate(x => window.seek(x), t);
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 95, clip: { x: 0, y: 0, width: 1280, height: 720, scale: DSF } });
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
  };
  return { browser, page, shot };
}

const first = await openPage();
const FILM = await first.page.evaluate(() => window.FILM);
const FPS = FILM.fps, LEN = FILM.len, TOTAL = Math.round(LEN * FPS);
fs.writeFileSync(path.join(path.dirname(out), 'cues.json'), JSON.stringify({ len: LEN, fps: FPS, cues: FILM.cues, sfx: FILM.sfx, blur: FILM.blur }, null, 1));

if (!argv.includes('--encode')) {
  const SUB = parseInt(opt('--sub', '8'), 10), JOBS = parseInt(opt('--jobs', '3'), 10);
  const from = parseFloat(opt('--from', '0')), to = Math.min(LEN, parseFloat(opt('--to', String(LEN))));
  const f0 = Math.round(from * FPS), f1 = Math.min(TOTAL, Math.round(to * FPS));
  // sub-frames for frame n: the largest count of the blur intervals holding it ([from, to, n], n defaults to --sub)
  const subsOf = n => FILM.blur.reduce((m, [a, b, k]) => (n / FPS >= a - 1e-6 && n / FPS <= b + 1e-6 ? Math.max(m, k || SUB) : m), 0);
  const work = [], next = {};
  for (let n = f0; n < f1; n++) {
    const k = subsOf(n);
    work.push(k > 1 ? { n, k, b: (next[k] = (next[k] ?? -1) + 1) } : { n, k: 1, b: -1 });
  }
  fs.rmSync(subDir, { recursive: true, force: true });
  for (const k of Object.keys(next)) fs.mkdirSync(path.join(subDir, `n${k}`), { recursive: true });
  const pages = [first];
  while (pages.length < JOBS) pages.push(await openPage());
  const t0 = Date.now();
  let done = 0, shots = 0;
  await Promise.all(pages.map(async (p, j) => {
    for (let i = j; i < work.length; i += JOBS) {
      const { n, k: K, b } = work[i];
      if (b < 0) { await p.shot(n / FPS, fname(n)); shots++; }
      else for (let k = 0; k < K; k++) {
        await p.shot((n + ((k + 0.5) / K - 0.5) * 0.8) / FPS, path.join(subDir, `n${K}`, `s${String(b * K + k).padStart(6, '0')}.jpg`)); shots++;
      }
      if (++done % 90 === 0) console.log(`frame ${done}/${work.length} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
    }
  }));
  const secs = (Date.now() - t0) / 1000;
  const nb = work.filter(w => w.b >= 0);
  for (const k of Object.keys(next).map(Number)) {
    // every k-th output of a k-frame moving average is exactly the mean of one frame's k sub-frames
    const dir = path.join(subDir, `n${k}`), mine = nb.filter(w => w.k === k);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 's%06d.jpg'),
      '-vf', `tmix=frames=${k},select='not(mod(n+1\\,${k}))'`, '-fps_mode', 'passthrough', '-q:v', '1', path.join(dir, 'avg%05d.jpg')]);
    mine.forEach((w, i) => fs.renameSync(path.join(dir, `avg${String(i + 1).padStart(5, '0')}.jpg`), fname(w.n)));
  }
  fs.rmSync(subDir, { recursive: true, force: true });
  const per = Object.keys(next).map(k => `${nb.filter(w => w.k === +k).length} x ${k}`).join(', ');
  console.log(`rendered ${work.length} frames (blurred: ${per || 'none'}; ${shots} screenshots) in ${secs.toFixed(0)}s, ${JOBS} jobs`);
  for (const p of pages.slice(1)) await p.browser.close();
}
await first.browser.close();

const missing = [];
for (let n = 0; n < TOTAL; n++) if (!fs.existsSync(fname(n))) missing.push(n);
if (missing.length) console.log(`not encoded: ${missing.length} frames missing (first ${missing[0]})`);
else {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(frames, 'f%05d.jpg'), '-frames:v', String(TOTAL),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-r', String(FPS), '-movflags', '+faststart', out], { stdio: 'inherit' });
  console.log(`encoded ${TOTAL} frames, ${LEN}s -> ${out} (${(fs.statSync(out).size / 1e6).toFixed(1)} MB)`);
}
