// Onyx ad stage. window.seek(t) draws the film at time t as a pure function of t:
// no CSS animation or transition, no timers, no Date, no Math.random. All times come from timeline.js (window.TL).
// Onyx's shapes, his speech card and the show ring are copied from gigiberidze.com (globals.css, panel.css, show.css).
(() => {
'use strict';
const TL = window.TL;
const DPR = window.devicePixelRatio || 1;

// ---------- maths ----------
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const mix = (a, b, p) => a + (b - a) * p;
const E = {
  lin: x => x,
  outExpo: x => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  outQuint: x => 1 - Math.pow(1 - x, 5),
  outQuart: x => 1 - Math.pow(1 - x, 4),
  outCubic: x => 1 - Math.pow(1 - x, 3),
  inQuint: x => x ** 5, inQuart: x => x ** 4, inCubic: x => x ** 3, inQuad: x => x * x,
  inOutQuint: x => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2),
  inOutCubic: x => (x < 0.5 ? 4 * x ** 3 : 1 - Math.pow(-2 * x + 2, 3) / 2),
  inOutSine: x => -(Math.cos(Math.PI * x) - 1) / 2,
  outBack: x => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
};
const P = (t, at, d, e = 'lin') => (d <= 0 ? (t >= at ? 1 : 0) : E[e](clamp((t - at) / d)));
const bump = (t, at, d) => (t <= at || t >= at + d ? 0 : Math.sin(Math.PI * (t - at) / d));
function rng(seed) { // mulberry32: seeded, so every run draws the same grain
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
const f3 = x => (Math.round(x * 1000) / 1000);
const TAU = Math.PI * 2;

// ---------- DOM helpers ----------
const stage = document.getElementById('stage');
function el(tag, cls, parent, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
}
const svgNS = 'http://www.w3.org/2000/svg';
const show = (e, on) => { const v = on ? '' : 'none'; if (e.style.display !== v) e.style.display = v; };
const setT = (e, v) => { if (e.textContent !== v) e.textContent = v; };

// =====================================================================
// Onyx: moods are the site's (globals.css .onyx[data-mood]), as numbers so they can blend
// eye: w, h (x his size), arch (happy lids), ca/cb (clip of the top edge, %, left/right), love (lower lid curve)
// body: ty (x size), rot (deg), sc, scy, mx/my (eyes, x size), glow, think (eyes drift)
// =====================================================================
const EYE = { w: 0.13, h: 0.27, arch: 0, ca: 0, cb: 0, love: 0 };
const BODY = { ty: 0, rot: 0, sc: 1, scy: 1, mx: 0, my: 0, glow: 1, think: 0 };
const mood = (l, r, b) => ({ L: { ...EYE, ...l }, R: { ...EYE, ...(r || l) }, B: { ...BODY, ...b } });
const MOODS = {
  calm: mood({}),
  listening: mood({ h: 0.33 }, null, { sc: 1.04 }),
  thinking: mood({ h: 0.19 }, null, { think: 1 }),
  happy: mood({ w: 0.17, h: 0.115, arch: 1 }, null, { ty: -0.04 }),
  curious: mood({ h: 0.19 }, { h: 0.34 }, { rot: -8 }),
  sorry: mood({ h: 0.2, w: 0.15, ca: 50, cb: 0 }, { h: 0.2, w: 0.15, ca: 0, cb: 50 }, { ty: 0.03 }),
  wow: mood({ w: 0.2, h: 0.2 }, null, { sc: 1.06 }),
  sleepy: mood({ w: 0.17, h: 0.035 }),
  love: mood({ w: 0.19, h: 0.25, love: 1 }, null, { sc: 1.06, glow: 1.4 }),
  wink: mood({ w: 0.17, h: 0.115, arch: 1 }, { h: 0.29 }, { rot: -5 }),
  proud: mood({ w: 0.15, h: 0.22, ca: 50, cb: 50 }, null, { ty: -0.04, scy: 1.02, my: -0.05 }),
};
const mixObj = (a, b, p) => { const o = {}; for (const k in a) o[k] = mix(a[k], b[k], p); return o; };
function moodAt(keys, t) {
  let cur = MOODS[keys[0][1]], prev = cur, at = keys[0][0], d = 0, name = keys[0][1];
  for (const k of keys) { if (k[0] > t) break; prev = cur; cur = MOODS[k[1]]; at = k[0]; d = k[2] ?? 0.2; name = k[1]; }
  const p = d > 0 ? E.outQuint(clamp((t - at) / d)) : 1;
  return { L: mixObj(prev.L, cur.L, p), R: mixObj(prev.R, cur.R, p), B: mixObj(prev.B, cur.B, p), name };
}
function gazeAt(keys, t) {
  let g = { x: keys[0][1], y: keys[0][2] };
  for (const [at, x, y, d] of keys) {
    if (at > t) break;
    const p = d > 0 ? E.outCubic(clamp((t - at) / d)) : 1;
    g = { x: mix(g.x, x, p), y: mix(g.y, y, p) };
  }
  return g;
}
function blinkAt(list, t) { // the site's blink: eyes to 8% height for 130 ms
  let b = 1;
  for (const at of list) {
    if (t < at || t > at + 0.17) continue;
    const u = t - at;
    b = u < 0.06 ? mix(1, 0.08, E.inQuad(u / 0.06)) : u < 0.09 ? 0.08 : mix(0.08, 1, E.outCubic((u - 0.09) / 0.08));
  }
  return b;
}
// Body movements: the site's keyframes (globals.css @keyframes onyx-*), as [fraction, ty, sx, sy, rot, sc]
const ANIM = {
  hop: { d: 0.48, k: [[0, 0, 1, 1], [0.15, 0, 1.06, 0.92], [0.45, -0.24, 0.96, 1.05], [0.78, 0, 1.05, 0.95], [1, 0, 1, 1]] },
  bounce: { d: 0.64, k: [[0, 0, 1, 1], [0.25, -0.18, 0.97, 1.04], [0.48, 0, 1.05, 0.95], [0.7, -0.09, 1, 1], [0.88, 0, 1.03, 0.97], [1, 0, 1, 1]] },
  nod: { d: 0.56, k: [[0, 0, 1, 1], [0.25, 0.05, 1, 1], [0.5, 0, 1, 1], [0.75, 0.05, 1, 1], [1, 0, 1, 1]] },
  pop: { d: 0.38, k: [[0, 0, 1, 1], [0.4, 0, 1.16, 1.16], [0.72, 0, 0.96, 0.96], [1, 0, 1, 1]] },
};
function animAt(list, t) {
  const o = { ty: 0, sx: 1, sy: 1 };
  for (const [at, name] of list) {
    const A = ANIM[name];
    if (t < at || t > at + A.d) continue;
    const u = E.outCubic(clamp((t - at) / A.d)) * 0.35 + clamp((t - at) / A.d) * 0.65;
    let i = 0;
    while (i < A.k.length - 2 && A.k[i + 1][0] < u) i++;
    const a = A.k[i], b = A.k[i + 1], p = E.inOutSine(clamp((u - a[0]) / (b[0] - a[0])));
    o.ty += mix(a[1], b[1], p); o.sx *= mix(a[2], b[2], p); o.sy *= mix(a[3], b[3], p);
  }
  return o;
}
// talking: the eyes squash a little while his line types (globals.css onyx-talk, 0.34 s alternate)
const talkAt = (on, t) => (on ? 0.5 - 0.5 * Math.cos(TAU * t / 0.68) : 0);

function makeOnyx(parent, withFloor) {
  const root = el('div', 'ox', parent);
  const floor = withFloor ? el('div', 'ox-floor', root) : null;
  const body = el('div', 'ox-body', root);
  const eyes = el('div', 'ox-eyes', body);
  const l = el('i', 'ox-eye', eyes), r = el('i', 'ox-eye', eyes);
  return { root, floor, body, eyes, l, r };
}
// o: { x, y, s, round, light, m (moodAt), gaze, blink, anim {ty,sx,sy}, extra {tx,ty,rot,sx,sy}, talk, t }
function drawOnyx(O, o) {
  const { s, m } = o;
  const B = m.B;
  const ex = o.extra || { tx: 0, ty: 0, rot: 0, sx: 1, sy: 1 };
  const an = o.anim || { ty: 0, sx: 1, sy: 1 };
  O.root.style.transform = `translate(${f3(o.x)}px,${f3(o.y)}px)`;
  if (O.floor) {
    const fw = s * 2.4, fh = s * 0.62;
    Object.assign(O.floor.style, { width: f3(fw) + 'px', height: f3(fh) + 'px', opacity: f3(o.light * 0.75),
      transform: `translate(${f3(-fw / 2)}px,${f3(s * 0.40)}px)` });
  }
  const rad = mix(38, 50, o.round || 0);
  const glowA = 0.6 * o.light * B.glow;
  Object.assign(O.body.style, {
    width: f3(s) + 'px', height: f3(s) + 'px', borderRadius: f3(rad) + '%',
    boxShadow: `inset 0 0 0 ${f3(Math.max(1, s / 300))}px rgba(238,242,249,.11), 0 ${f3(s * 0.14)}px ${f3(s * 0.4)}px ${f3(-s * 0.16)}px rgba(157,185,232,${f3(glowA)})`,
    transform: `translate(${f3(-s / 2 + ex.tx)}px,${f3(-s / 2 + (B.ty + an.ty) * s + ex.ty)}px) rotate(${f3(B.rot + ex.rot)}deg) scale(${f3(B.sc * an.sx * ex.sx)},${f3(B.sc * B.scy * an.sy * ex.sy)})`,
  });
  const th = B.think;
  const thx = th * 0.06 * Math.sin(TAU * o.t / 2.2), thy = th * -0.07;
  const tk = o.talk || 0;
  const gx = (o.gaze.x * 0.07 + B.mx + thx) * s, gy = (o.gaze.y * 0.06 + B.my + thy + tk * 0.04 * 0.27) * s;
  Object.assign(O.eyes.style, {
    gap: f3(s * 0.15) + 'px',
    filter: `drop-shadow(0 0 ${f3(s * 0.06 * (B.glow > 1.2 ? 1.6 : 1))}px rgba(238,242,249,${B.glow > 1.2 ? 0.7 : 0.5}))`,
    transform: `translate(${f3(gx)}px,${f3(gy)}px) scale(${f3(1 + 0.06 * tk)},${f3((1 - 0.14 * tk) * o.blink)})`,
  });
  drawEye(O.l, m.L, s);
  drawEye(O.r, m.R, s);
}
function drawEye(e, q, s) {
  const W = q.w * s, H = q.h * s, r0 = Math.min(W, H) / 2, a = q.arch;
  const tx = mix(r0, W / 2, a), ty = mix(r0, H, a), bx = mix(r0, 0, a), by = mix(r0, 0, a);
  e.style.width = f3(W) + 'px';
  e.style.height = f3(H) + 'px';
  e.style.borderRadius = `${f3(tx)}px ${f3(tx)}px ${f3(bx)}px ${f3(bx)}px / ${f3(ty)}px ${f3(ty)}px ${f3(by)}px ${f3(by)}px`;
  e.style.clipPath = q.ca > 0.1 || q.cb > 0.1 ? `polygon(0 ${f3(q.ca)}%, 100% ${f3(q.cb)}%, 100% 100%, 0 100%)` : 'none';
  if (q.love > 0.01) {
    const m = `radial-gradient(ellipse 74% 52% at 50% ${f3(mix(260, 104, q.love))}%, transparent 95%, #000 100%)`;
    e.style.webkitMaskImage = m; e.style.maskImage = m;
  } else if (e.style.maskImage !== 'none') { e.style.webkitMaskImage = 'none'; e.style.maskImage = 'none'; }
}

// =====================================================================
// Speech card: the site's .onyx-say, typed in with the site's rhythm (script/typing.ts)
// =====================================================================
const EMOJI = /\p{Extended_Pictographic}/u;
const SEG = new Intl.Segmenter('en', { granularity: 'grapheme' });
function typeParts(text) {
  const g = Array.from(SEG.segment(text.trimEnd()), x => x.segment);
  const last = g[g.length - 1];
  return last && EMOJI.test(last) ? { body: g.slice(0, -1), emoji: last } : { body: g, emoji: '' };
}
function schedule(body, at) {
  const T = TL.typing, times = [];
  let x = at;
  body.forEach((c, i) => {
    times.push(x);
    const next = body[i + 1], end = next === undefined || next === ' ';
    x += T.char + (end && /[.!?…]/.test(c) ? T.stop : end && /[,;:]/.test(c) ? T.comma : 0);
  });
  return { times, done: times[times.length - 1] + T.char };
}
function makeSay(parent, cfg) {
  const { body, emoji } = typeParts(cfg.text);
  const d = el('div', 'say', parent);
  el('p', 'say-name', d, 'Onyx<span>Gigi’s AI</span>');
  const p = el('p', 'say-text', d);
  const typed = el('span', '', p), caret = el('span', 'say-caret', p), rest = el('span', 'say-rest', p);
  const em = emoji ? el('span', 'say-emoji', p, emoji) : null;
  rest.textContent = body.join('');
  let chips = null, chip = null;
  if (cfg.chip) { chips = el('div', 'say-chips', d); chip = el('span', 'say-chip', chips, cfg.chip); }
  const sch = schedule(body, cfg.at);
  return { cfg, d, typed, caret, rest, em, chips, chip, body, emoji, sch, k: cfg.who === 'world' ? 2.1 : 2, w: 0, h: 0, tipX: 0, tipY: 0 };
}
function measureSay(S) {
  S.w = S.d.offsetWidth; S.h = S.d.offsetHeight;
  const tail = S.cfg.who === 'world' ? S.w / 2 - 8 : 24;
  S.d.style.setProperty('--tail', tail + 'px');
  S.tipX = S.w - tail - 8; S.tipY = S.h + 12;
  S.d.style.transformOrigin = `${S.tipX}px ${S.tipY}px`;
}
const sayTyping = (S, t) => t >= S.cfg.at && t < S.sch.done;
function sayChipCenter(S) { // in the card's parent space, at rest
  const c = S.chip;
  const lx = c.offsetLeft + S.chips.offsetLeft + c.offsetWidth / 2, ly = c.offsetTop + S.chips.offsetTop + c.offsetHeight / 2; // chip offsets are inside .say-chips (it has a transform)
  return { lx, ly };
}
function drawSay(S, t, ax, ay) {
  const c = S.cfg;
  const on = t >= c.show && t < c.hide + 0.17;
  show(S.d, on);
  if (!on) return;
  const pin = P(t, c.show, 0.46, 'outBack'), oin = P(t, c.show, 0.2, 'outCubic');
  const pout = P(t, c.hide, 0.16, 'inCubic');
  const sc = mix(0.55, 1, pin) * mix(1, 0.92, pout);
  const dy = mix(12, 0, P(t, c.show, 0.46, 'outCubic')) + 4 * pout;
  S.d.style.opacity = f3(oin * (1 - pout));
  S.d.style.transform = `translate(${f3(ax - S.tipX)}px,${f3(ay - S.tipY + dy * S.k)}px) scale(${f3(S.k * sc)})`;
  // letters
  let n = 0;
  for (const x of S.sch.times) if (t >= x) n++;
  const txt = S.body.slice(0, n).join('');
  setT(S.typed, txt); setT(S.rest, S.body.slice(n).join(''));
  const typing = n < S.body.length;
  S.caret.classList.toggle('off', !typing && t >= S.sch.done);
  show(S.caret, t < S.sch.done);
  if (S.em) {
    const ep = P(t, S.sch.done, 0.5, 'outBack');
    S.em.style.visibility = t >= S.sch.done ? 'visible' : 'hidden';
    S.em.style.transform = `scale(${f3(ep)}) rotate(${f3(-30 * (1 - Math.min(1, P(t, S.sch.done, 0.5, 'outCubic'))))}deg)`;
  }
  if (S.chips) {
    const cp = P(t, S.sch.done + 0.06, 0.3, 'outCubic');
    S.chips.style.opacity = f3(cp);
    S.chips.style.transform = `translateY(${f3((1 - cp) * 6)}px)`;
    const tap = TL.site.chipPress;
    S.chip.style.transform = `scale(${f3(tapScale(t, tap))})`;
  }
}
function tapScale(t, tap) {
  if (t < tap - 0.06) return 1;
  if (t < tap + 0.02) return mix(1, 0.94, P(t, tap - 0.06, 0.06, 'outCubic'));
  if (t < tap + 0.10) return mix(0.94, 1.03, P(t, tap + 0.02, 0.08, 'outCubic'));
  return mix(1.03, 1, P(t, tap + 0.10, 0.14, 'inOutCubic'));
}

// =====================================================================
// The show ring (show/show.css): a grey line that draws itself, the page dimmed around it, one pulse
// =====================================================================
function makeRing(parent, circle) {
  const d = el('div', 'ring', parent);
  const dim = el('div', 'ring-dim', d);
  const svg = document.createElementNS(svgNS, 'svg');
  const shape = document.createElementNS(svgNS, circle ? 'circle' : 'rect');
  shape.setAttribute('pathLength', '100');
  shape.style.strokeDasharray = '100 110';
  svg.appendChild(shape); d.appendChild(svg);
  const pulse = el('div', 'ring-pulse', d);
  return { d, dim, svg, shape, pulse, circle };
}
function drawRing(R, t, at, d, pulseAt, x, y, w, h, r, out) {
  const on = t >= at - 0.01 && (out == null || t < out + 0.3);
  show(R.d, on);
  if (!on) return;
  Object.assign(R.d.style, { left: f3(x) + 'px', top: f3(y) + 'px', width: f3(w) + 'px', height: f3(h) + 'px', borderRadius: R.circle ? '50%' : f3(r) + 'px' });
  const fade = out == null ? 1 : 1 - P(t, out, 0.3, 'inCubic');
  R.dim.style.opacity = f3(P(t, at, 0.28, 'outCubic') * fade);
  if (R.circle) { R.shape.setAttribute('cx', f3(w / 2)); R.shape.setAttribute('cy', f3(h / 2)); R.shape.setAttribute('r', f3(w / 2)); R.shape.style.transform = `rotate(-90deg)`; R.shape.style.transformOrigin = '50% 50%'; }
  else { R.shape.setAttribute('width', f3(w)); R.shape.setAttribute('height', f3(h)); R.shape.setAttribute('rx', f3(r)); }
  R.shape.style.strokeDashoffset = f3(100 * (1 - P(t, at, d, 'inOutCubic')));
  R.svg.style.opacity = f3(fade);
  const pu = P(t, pulseAt, 0.7, 'outQuint');
  R.pulse.style.opacity = f3(t >= pulseAt ? 0.6 * (1 - pu) * fade : 0);
  R.pulse.style.outlineOffset = f3(14 * pu * 2) + 'px';
}

// =====================================================================
// Layers
// =====================================================================
const bg = el('div', 'layer', stage); bg.id = 'bg';
const p1 = el('div', 'patch', bg); p1.id = 'p1';
const p2 = el('div', 'patch', bg); p2.id = 'p2';

// --- the site: real screens, his corner button, his card, the ring ---
const site = el('div', 'layer', stage); site.id = 'site';
const siteCam = el('div', '', site); siteCam.id = 'siteCam';
const shots = TL.site.shots.map(y => { const i = el('img', 'shot', siteCam); i.src = `assets/site/y${y}.jpg`; i.style.display = 'none'; return i; });
const siteRing = makeRing(siteCam, false);
const lightC = document.createElementNS(svgNS, 'svg'); lightC.setAttribute('class', 'layer'); lightC.style.mixBlendMode = 'screen'; siteCam.appendChild(lightC);
const cone = document.createElementNS(svgNS, 'polygon'); cone.setAttribute('fill', 'rgba(197,213,240,.16)'); cone.style.filter = 'blur(7px)'; lightC.appendChild(cone);
const oxB = makeOnyx(siteCam, false);

// --- the world: Onyx alone on the dark ---
const world = el('div', '', stage); world.id = 'world';
const numeral = el('div', '', world); numeral.id = 'numeral';
const endRing = makeRing(world, true);
const oxA = makeOnyx(world, true);
const moodTag = el('div', '', world); moodTag.id = 'moodTag';

// --- cards (made after the layers so they sit on top of their layer) ---
const says = TL.says.map(c => makeSay(c.who === 'site' ? siteCam : world, c));

// --- screen space: words, end card, finger, pill, lids, grain ---
const words = el('div', 'layer', stage); words.id = 'words';
const phrases = TL.type.map(ph => {
  const d = el('div', 'ph', words);
  d.style.top = ph.y + 'px';
  const spans = ph.lines.map(l => { const ln = el('span', 'ln', d); const s = el('span', '', ln, l); s.style.fontSize = ph.size + 'px'; return s; });
  return { ph, d, spans };
});
const endL = el('div', 'layer', stage); endL.id = 'end';
const endWordBox = el('div', '', endL); endWordBox.style.cssText = 'position:absolute;left:0;top:300px;width:720px;overflow:hidden;height:250px';
const endWord = el('div', 'word', endWordBox, 'Onyx<em>.</em>');
const endFacts = el('div', 'facts', endL, 'Gigi’s AI · <b>747</b> lines · EN + KA'); endFacts.style.top = '568px';
const endCta = el('div', 'cta', endL, '<small>Say hi on</small><strong>gigiberidze.com</strong>'); endCta.style.top = '650px';
const finger = el('div', '', stage); finger.id = 'finger';
const ripple = el('div', '', stage); ripple.id = 'ripple';
const pill = el('div', '', stage, 'Real lines · gigiberidze.com'); pill.id = 'pill';
const lidT = el('div', 'lid', stage); lidT.id = 'lidT';
const lidB = el('div', 'lid', stage); lidB.id = 'lidB';
const seam = el('div', '', stage); seam.id = 'seam';
const grainC = el('canvas', 'layer', stage); grainC.id = 'grain';
grainC.width = Math.round(720 * DPR); grainC.height = Math.round(1280 * DPR);
const gctx = grainC.getContext('2d');
const GS = 256;
const gpats = [0, 1, 2, 3].map(k => {
  const c = document.createElement('canvas'); c.width = GS; c.height = GS;
  const x = c.getContext('2d'), im = x.createImageData(GS, GS), r = rng(101 + k);
  for (let i = 0; i < GS * GS; i++) { const v = (r() * 255) | 0; im.data[i * 4] = v; im.data[i * 4 + 1] = v; im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0);
  return gctx.createPattern(c, 'repeat');
});
function drawGrain(t) {
  const f = Math.max(0, Math.floor(t * TL.fps / 2 + 1e-6));
  const r = rng(f * 7919 + 13), pat = gpats[f % 4];
  pat.setTransform(new DOMMatrix([1, 0, 0, 1, Math.floor(r() * GS), Math.floor(r() * GS)]));
  gctx.setTransform(1, 0, 0, 1, 0, 0);
  gctx.fillStyle = pat; gctx.fillRect(0, 0, grainC.width, grainC.height);
}

// =====================================================================
// Camera
// =====================================================================
function camAt(keys, t) {
  let pose = { x: keys[0].to.x, y: keys[0].to.y, z: keys[0].to.z, r: keys[0].to.r || 0 };
  let tEnd = keys[0].t;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (t < k.t) break;
    pose = { ...pose, z: pose.z * Math.exp(TL.creep * Math.max(0, k.t - tEnd)) };
    const to = { x: k.to.x ?? pose.x, y: k.to.y ?? pose.y, z: k.to.z ?? pose.z, r: k.to.r ?? pose.r };
    const p = k.d > 0 ? E[k.e || 'inOutCubic'](clamp((t - k.t) / k.d)) : 1;
    if (p < 1) return { x: mix(pose.x, to.x, p), y: mix(pose.y, to.y, p), z: Math.exp(mix(Math.log(pose.z), Math.log(to.z), p)), r: mix(pose.r, to.r, p) };
    pose = to; tEnd = k.t + (k.d || 0);
  }
  return { ...pose, z: pose.z * Math.exp(TL.creep * Math.max(0, t - tEnd)) };
}
const camCSS = c => `translate(360px,640px) rotate(${f3(c.r)}deg) scale(${f3(c.z * 10000) / 10000}) translate(${f3(-c.x)}px,${f3(-c.y)}px)`;
function toScreen(px, py, c) {
  const a = c.r * Math.PI / 180, dx = (px - c.x) * c.z, dy = (py - c.y) * c.z;
  return { x: 360 + dx * Math.cos(a) - dy * Math.sin(a), y: 640 + dx * Math.sin(a) + dy * Math.cos(a) };
}

// =====================================================================
// Scenes
// =====================================================================
const sceneAt = t => TL.scenes.find(s => t >= s.t0 && t < s.t1) || TL.scenes[TL.scenes.length - 1];
function lightAt(t) {
  let v = TL.onyx.light[0][1];
  for (const [at, lv, d] of TL.onyx.light) if (t >= at) v = mix(v, lv, P(t, at, d || 0, 'outCubic'));
  return v;
}
function pokeCount(t) { let n = 0; for (const p of TL.onyx.pokes) if (t >= p[0]) n++; return n; }
function pokeSquash(t) { // squash and spring back after each poke
  let sx = 1, sy = 1;
  for (const [at] of TL.onyx.pokes) {
    if (t < at || t > at + 0.4) continue;
    const u = t - at, k = Math.exp(-u * 12) * Math.cos(u * 34);
    sx *= 1 + 0.07 * k; sy *= 1 - 0.09 * k;
  }
  return { sx, sy };
}

function drawWorld(t, cam, scene) {
  const O = TL.onyx;
  world.style.transform = camCSS(cam);
  // where he is: centre stage, or rolling into the corner at the end
  const R = O.roll, rp = P(t, R.t, R.d, 'inOutQuint');
  const x = mix(O.x, R.to.x, rp), y = mix(O.y, R.to.y, rp) - 150 * Math.sin(Math.PI * rp);
  const s = Math.exp(mix(Math.log(O.s), Math.log(R.to.s), rp));
  const m = moodAt(O.moods, t);
  // body extras: pokes, shiver, spin, dizzy wobble, roll
  const sq = pokeSquash(t);
  const ex = { tx: 0, ty: 0, rot: 0, sx: sq.sx, sy: sq.sy };
  const [shT, shD] = O.shiver;
  if (t > shT && t < shT + shD) ex.tx = 0.025 * s * Math.sin(TAU * (t - shT) * 11) * (1 - P(t, shT + shD - 0.1, 0.1));
  const [spT, spD] = O.spin;
  if (t > spT) { const sp = P(t, spT, spD, 'inOutCubic'); ex.rot += 360 * sp; const mid = bump(t, spT, spD); ex.sx *= 1 - 0.08 * mid; ex.sy *= 1 - 0.08 * mid; }
  const [dzT, dzD] = O.dizzy;
  let gz = gazeAt(O.gaze, t);
  if (t > dzT && t < R.t + 0.2) {
    const u = t - dzT, k = Math.exp(-u * 1.3);
    ex.rot += 9 * k * Math.sin(u * TAU * 1.6);
    gz = { x: gz.x + 0.7 * k * Math.cos(u * TAU * 1.3), y: gz.y + 0.55 * k * Math.sin(u * TAU * 1.3) };
  }
  ex.rot += 360 * rp;
  const talk = says.some(S => S.cfg.who !== 'site' && sayTyping(S, t));
  drawOnyx(oxA, { x, y, s, round: rp, light: lightAt(t), m, gaze: gz, blink: blinkAt(O.blinks, t), anim: animAt(O.anims, t), extra: ex, talk: talkAt(talk, t), t });
  // floor light leaves as he rolls into the corner
  if (oxA.floor) oxA.floor.style.opacity = f3(lightAt(t) * 0.75 * (1 - rp));
  // mood label during the montage
  const [l0, l1] = O.labelOn;
  const lab = t >= l0 && t < l1;
  show(moodTag, lab);
  if (lab) {
    const html = `mood="<b>${m.name}</b>"`;
    if (moodTag.innerHTML !== html) moodTag.innerHTML = html;
    moodTag.style.transform = `translate(${f3(360 - moodTag.offsetWidth / 2)}px,${f3(O.y + O.s / 2 + 64)}px)`;
  }
  // the count behind him
  const n = pokeCount(t);
  const nOn = n > 0 && t < R.t + 0.4;
  show(numeral, nOn);
  if (nOn) {
    setT(numeral, String(n));
    const last = O.pokes[n - 1][0];
    const pop = 1 + 0.1 * (1 - P(t, last, 0.2, 'outCubic'));
    numeral.style.opacity = f3(P(t, O.pokes[0][0], 0.15) * (1 - P(t, R.t, 0.3, 'inCubic')));
    numeral.style.transform = `translate(${f3(360 - numeral.offsetWidth / 2)}px,${f3(330)}px) scale(${f3(pop)})`;
    numeral.style.transformOrigin = '50% 55%';
  }
  // the end ring around the corner button
  const E2 = TL.end;
  drawRing(endRing, t, E2.ring, 0.55, E2.ring + 0.5, R.to.x - 82, R.to.y - 82, 164, 164, 82, null);
  if (t >= E2.ring) endRing.dim.style.opacity = '0';
  // cards in the world
  for (const S of says) {
    if (S.cfg.who === 'site') continue;
    if (S.cfg.who === 'world') drawSay(S, t, x, y - s / 2 - 14);
    else drawSay(S, t, R.to.x, R.to.y - R.to.s / 2 - 8);
  }
}

function siteScroll(t) {
  const S = TL.site;
  return mix(S.from, S.to, P(t, S.scroll[0], S.scroll[1], 'outQuint'));
}
function drawSite(t, cam) {
  const S = TL.site;
  siteCam.style.transform = camCSS(cam);
  const sy = siteScroll(t);
  let i = 0;
  while (i < S.shots.length - 1 && S.shots[i + 1] <= sy + 1e-6) i++;
  const off = (sy - S.shots[i]) * 2, step = i < S.shots.length - 1 ? (S.shots[i + 1] - S.shots[i]) * 2 : 0;
  shots.forEach((img, k) => {
    const on = k === i || (k === i + 1 && off > 0.5);
    show(img, on);
    if (!on) return;
    img.style.transform = `translateY(${f3(k === i ? -off : step - off)}px)`;
    img.style.zIndex = k === i ? '-1' : '-2';
  });
  // his corner button
  const D = S.dock;
  const m = moodAt(S.moods, t);
  const talk = says.some(Sy => Sy.cfg.who === 'site' && sayTyping(Sy, t));
  drawOnyx(oxB, { x: D.x, y: D.y, s: D.s, round: 1, light: 1, m, gaze: gazeAt(S.gaze, t), blink: blinkAt(S.blinks, t), anim: animAt(S.anims, t), talk: talkAt(talk, t), t });
  // ring around the Rouse book, and his light from the button to it
  const G = S.ring, [rx, ry, rw, rh] = G.rect;
  drawRing(siteRing, t, G.t, G.d, G.pulse, rx, ry, rw, rh, G.r, null);
  const lp = P(t, G.t + 0.1, 0.4, 'outCubic');
  show(lightC, t > G.t + 0.1);
  if (t > G.t + 0.1) {
    cone.setAttribute('points', `${D.x - 10},${D.y - 20} ${D.x + 10},${D.y - 20} ${rx + rw * 0.92},${ry + rh * 0.62} ${rx + rw * 0.35},${ry + rh * 0.62}`);
    lightC.style.opacity = f3(lp);
  }
  for (const Sy of says) if (Sy.cfg.who === 'site') drawSay(Sy, t, D.x, D.y - D.s / 2 - 8);
}

function drawType(t) {
  phrases.forEach(({ ph, d, spans }, k) => {
    const next = TL.type[k + 1];
    const roll = !!next && Math.abs(ph.out - next.t) < 0.01;
    const end = roll ? ph.out + 0.36 + 0.05 * spans.length : ph.out + 0.18 + 0.03 * spans.length;
    const on = t >= ph.t - 0.01 && t <= end;
    show(d, on);
    if (!on) return;
    spans.forEach((s, i) => {
      const a = P(t, ph.t + i * 0.05, 0.36, 'outExpo');
      const o = roll ? P(t, ph.out + i * 0.05, 0.36, 'outExpo') : P(t, ph.out + i * 0.03, 0.18, 'inCubic');
      s.style.transform = `translateY(${f3((1 - a) * 112 - o * 112)}%)`;
    });
  });
}

function drawEnd(t) {
  const E2 = TL.end;
  const on = t >= E2.word - 0.01;
  show(endL, on);
  if (!on) return;
  endWord.style.transform = `translateY(${f3((1 - P(t, E2.word, 0.42, 'outExpo')) * 110)}%)`;
  const fp = P(t, E2.facts, 0.36, 'outExpo'), cp = P(t, E2.cta, 0.4, 'outExpo');
  endFacts.style.transform = `translateY(${f3((1 - fp) * 30)}px)`; endFacts.style.opacity = f3(fp);
  endCta.style.transform = `translateY(${f3((1 - cp) * 40)}px)`; endCta.style.opacity = f3(cp);
}

function fingerPose(t, scene, wcam, scam) {
  const S = TL.site;
  if (scene.id === 'site' && t >= S.fingerIn && t <= S.tap + 0.32) {
    const Sy = says.find(x => x.cfg.chip);
    const c = sayChipCenter(Sy);
    // the chip's centre in siteCam space: the card's transform at rest (scale k about the tip)
    const D = S.dock, ax = D.x, ay = D.y - D.s / 2 - 8;
    const px = ax + (c.lx - Sy.tipX) * Sy.k, py = ay + (c.ly - Sy.tipY) * Sy.k;
    const p = toScreen(px, py, scam);
    const appear = P(t, S.fingerIn, 0.14, 'outCubic'), rel = P(t, S.tap + 0.08, 0.22, 'outCubic');
    const slide = 1 - P(t, S.fingerIn, 0.2, 'outCubic');
    return { x: p.x + 14 + 90 * slide, y: p.y + 10 + 120 * slide, s: mix(0.6, 1, appear) * tapScale(t, S.tap) * mix(1, 1.2, rel), a: appear * (1 - rel), rip: S.tap, rx: p.x, ry: p.y };
  }
  const O = TL.onyx;
  if (scene.id === 'poke' && t >= O.fingerIn && t <= O.fingerOut + 0.25) {
    // the poke nearest in time moves the finger in and out
    let target = O.pokes[0], jab = 0;
    for (const pk of O.pokes) {
      const dt = t - pk[0];
      if (dt > -0.1) target = pk;
      if (dt > -0.07 && dt < 0.12) jab = Math.max(jab, dt < 0 ? E.outCubic(1 + dt / 0.07) : 1 - E.inOutCubic(dt / 0.12));
    }
    const p = toScreen(target[1], target[2], wcam);
    const appear = P(t, O.fingerIn, 0.16, 'outCubic'), gone = P(t, O.fingerOut, 0.22, 'outCubic');
    const slide = 1 - P(t, O.fingerIn, 0.24, 'outCubic');
    const back = 1 - jab;
    let rip = -1;
    for (const pk of O.pokes) if (t >= pk[0]) rip = pk[0];
    return { x: p.x + 38 * back + 120 * slide + 60 * gone, y: p.y + 52 * back + 160 * slide + 80 * gone, s: mix(1, 0.92, jab), a: appear * (1 - gone), rip, rx: p.x, ry: p.y };
  }
  return null;
}

function drawUI(t, scene, wcam, scam) {
  drawType(t);
  drawEnd(t);
  // pill
  const pi = P(t, TL.pill[0], 0.4, 'outExpo');
  show(pill, pi > 0);
  pill.style.transform = `translateY(${f3((1 - pi) * -70)}px)`;
  // finger and ripple
  const fp = fingerPose(t, scene, wcam, scam);
  show(finger, !!fp);
  let rOn = false;
  if (fp) {
    finger.style.transform = `translate(${f3(fp.x)}px,${f3(fp.y)}px) scale(${f3(fp.s)})`;
    finger.style.opacity = f3(fp.a);
    if (fp.rip >= 0 && t >= fp.rip && t < fp.rip + 0.34) {
      rOn = true;
      const u = P(t, fp.rip, 0.34, 'outCubic'), R = mix(24, 70, u);
      Object.assign(ripple.style, { width: f3(2 * R) + 'px', height: f3(2 * R) + 'px', transform: `translate(${f3(fp.rx - R)}px,${f3(fp.ry - R)}px)`, opacity: f3(0.8 * (1 - u)) });
    }
  }
  show(ripple, rOn);
  // lids: the frame blinks
  let c = 0;
  for (const L of TL.lids) {
    if (t < L.t || t > L.open + 0.2) continue;
    c = t < L.open ? P(t, L.t, 0.10, 'inCubic') : 1 - P(t, L.open, 0.17, 'outCubic');
  }
  show(lidT, c > 0.001); show(lidB, c > 0.001);
  lidT.style.transform = `translateY(${f3(mix(-770, 0, c))}px)`;
  lidB.style.transform = `translateY(${f3(mix(1290, 580, c))}px)`;
  const sOn = c > 0.55;
  show(seam, sOn);
  if (sOn) seam.style.opacity = f3(clamp((c - 0.55) / 0.3) * 0.9);
}

function drawBg(t, cam) {
  const lv = lightAt(t);
  p1.style.transform = `translate(${f3(520 - 550 + 60 * Math.sin(t * 0.31) - (cam.x - 360) * 0.3)}px,${f3(420 - 550 + 50 * Math.cos(t * 0.27) - (cam.y - 640) * 0.3)}px)`;
  p1.style.opacity = f3(0.25 + 0.75 * lv);
  p2.style.transform = `translate(${f3(170 - 450 + 40 * Math.cos(t * 0.23))}px,${f3(1060 - 450 + 30 * Math.sin(t * 0.29))}px)`;
}

// =====================================================================
// seek
// =====================================================================
function seek(t) {
  const scene = sceneAt(t);
  const wcam = camAt(TL.cam, t), scam = camAt(TL.siteCam, Math.max(t, TL.siteCam[0].t));
  const siteOn = scene.layer === 'site';
  show(site, siteOn);
  show(world, !siteOn);
  show(bg, !siteOn);
  if (siteOn) drawSite(t, scam);
  else { drawBg(t, wcam); drawWorld(t, wcam, scene); }
  drawUI(t, scene, wcam, scam);
  drawGrain(t);
  window.__t = t;
}

// sound cues: the timeline's own list plus, for every card, its pop, its typing and its emoji
const cardSfx = says.flatMap(S => [
  { t: S.cfg.show, name: 'pop', gain: 1.3 },
  { t: S.cfg.at, name: 'type', gain: 2.4, d: +(S.sch.done - S.cfg.at).toFixed(3) },
  ...(S.emoji ? [{ t: S.sch.done + 0.02, name: 'pop', gain: 1.0, p: 7 }] : []),
  ...(S.chip ? [{ t: S.sch.done + 0.06, name: 'pop', gain: 0.9, p: 3 }] : []),
]).filter(e => e.t < TL.len);
window.FILM = {
  len: TL.len, fps: TL.fps, cues: [], blur: TL.blur, sfx: [...TL.sfx, ...cardSfx].sort((a, b) => a.t - b.t),
  acts: TL.scenes.map(s => ({ id: s.id, t0: s.t0, t1: s.t1 })),
};
window.seek = seek;
window.ready = (async () => {
  const fams = [['800 40px Bricolage', 'Meet Onyx'], ['700 40px Bricolage', 'g'], ['500 17px Manrope', 'a'], ['600 17px Manrope', 'a'], ['700 17px Manrope', 'a'], ['800 17px Manrope', 'a'],
    ['500 20px JBMono', 'mood'], ['700 20px JBMono', 'mood'], ['20px FilmEmoji', '\u{1F604}\u{1F440}']];
  await Promise.all(fams.map(([f, s]) => document.fonts.load(f, s)));
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => (i.complete && i.naturalWidth ? Promise.resolve() : i.decode()).catch(() => {})));
  for (const S of says) {
    show(S.d, true); S.d.style.transform = 'none'; measureSay(S);
    if (S.cfg.who === 'world') S.k = 2.0 / camAt(TL.cam, S.cfg.show + 0.6).z;
  }
  // big words never wider than the frame (620 px)
  for (const { ph, spans } of phrases) for (const sp of spans) {
    const w = sp.scrollWidth;
    if (w > 620) sp.style.fontSize = Math.floor(ph.size * 620 / w) + 'px';
  }
  seek(0);
  return true;
})();
})();
