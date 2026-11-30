// Onyx ad, 16:9 opening. window.seek(t) draws the scene at time t as a pure function of t.
// All times live in timeline.js. No CSS animation, no timers, no Math.random.
(() => {
const TL = window.TL;
const DPR = window.devicePixelRatio || 1;

// ---------- maths ----------
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const mix = (a, b, p) => a + (b - a) * p;
const E = {
  lin: x => x,
  outExpo: x => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  outQuint: x => 1 - Math.pow(1 - x, 5),
  outCubic: x => 1 - Math.pow(1 - x, 3),
  inCubic: x => x ** 3, inQuad: x => x * x,
  inOutQuint: x => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2),
  inOutCubic: x => (x < 0.5 ? 4 * x ** 3 : 1 - Math.pow(-2 * x + 2, 3) / 2),
  inOutSine: x => -(Math.cos(Math.PI * x) - 1) / 2,
  outBack: x => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
};
const P = (t, at, d, e = 'lin') => (d <= 0 ? (t >= at ? 1 : 0) : E[e](clamp((t - at) / d)));
const bump = (t, at, d) => (t <= at || t >= at + d ? 0 : Math.sin(Math.PI * (t - at) / d));
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
const f3 = x => (Math.round(x * 1000) / 1000);
const TAU = Math.PI * 2;
// a value that eases from key to key: keys [time, value, ease time]
function keyed(keys, t, e = 'outCubic') {
  let v = keys[0][1];
  for (const [at, x, d] of keys) { if (t < at) break; v = mix(v, x, P(t, at, d || 0, e)); }
  return v;
}

// ---------- DOM ----------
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
// Onyx: moods are the site's (globals.css .onyx[data-mood]) as numbers, plus two waking states
// =====================================================================
const EYE = { w: 0.13, h: 0.27, arch: 0, ca: 0, cb: 0 };
const BODY = { ty: 0, rot: 0, sc: 1, scy: 1, mx: 0, my: 0, glow: 1 };
const mood = (l, r, b) => ({ L: { ...EYE, ...l }, R: { ...EYE, ...(r || l) }, B: { ...BODY, ...b } });
const MOODS = {
  asleep: mood({ w: 0.15, h: 0.018 }, null, { glow: 0.25 }),
  half: mood({ w: 0.16, h: 0.07 }, null, { glow: 0.6 }),
  calm: mood({}),
  happy: mood({ w: 0.17, h: 0.115, arch: 1 }, null, { ty: -0.04 }),
  curious: mood({ h: 0.19 }, { h: 0.34 }, { rot: -8 }),
  wow: mood({ w: 0.2, h: 0.2 }, null, { sc: 1.06 }),
  proud: mood({ w: 0.15, h: 0.22, ca: 50, cb: 50 }, null, { ty: -0.04, scy: 1.02, my: -0.05 }),
  wink: mood({ w: 0.17, h: 0.115, arch: 1 }, { h: 0.29 }, { rot: -5 }),
};
const mixObj = (a, b, p) => { const o = {}; for (const k in a) o[k] = mix(a[k], b[k], p); return o; };
function moodAt(keys, t) {
  let cur = MOODS[keys[0][1]], prev = cur, at = keys[0][0], d = 0;
  for (const k of keys) { if (k[0] > t) break; prev = cur; cur = MOODS[k[1]]; at = k[0]; d = k[2] ?? 0.2; }
  const p = d > 0 ? E.outQuint(clamp((t - at) / d)) : 1;
  return { L: mixObj(prev.L, cur.L, p), R: mixObj(prev.R, cur.R, p), B: mixObj(prev.B, cur.B, p) };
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
function blinkAt(list, t) { // [at] = the site's blink (eyes to 8% for 130 ms); [at, close, hold, open] = a slow one
  let b = 1;
  for (const B of list) {
    const [at, c = 0.06, h = 0.03, o = 0.08] = B;
    if (t < at || t > at + c + h + o) continue;
    const u = t - at;
    b = u < c ? mix(1, 0.07, E.inQuad(u / c)) : u < c + h ? 0.07 : mix(0.07, 1, E.outCubic((u - c - h) / o));
  }
  return b;
}
// body moves: the site's keyframes as [fraction, ty, sx, sy]; hopS is a quicker hop for excitement
const ANIM = {
  hopS: { d: 0.34, k: [[0, 0, 1, 1], [0.15, 0, 1.07, 0.9], [0.45, -0.28, 0.95, 1.07], [0.78, 0, 1.06, 0.93], [1, 0, 1, 1]] },
  nod: { d: 0.5, k: [[0, 0, 1, 1], [0.25, 0.05, 1, 1], [0.5, 0, 1, 1], [0.75, 0.04, 1, 1], [1, 0, 1, 1]] },
  pop: { d: 0.38, k: [[0, 0, 1, 1], [0.3, 0, 1.22, 0.8], [0.62, 0, 0.92, 1.1], [1, 0, 1, 1]] },
};
function animAt(list, t) {
  const o = { ty: 0, sx: 1, sy: 1 };
  for (const [at, name] of list) {
    const A = ANIM[name];
    if (t < at || t > at + A.d) continue;
    const u = clamp((t - at) / A.d);
    let i = 0;
    while (i < A.k.length - 2 && A.k[i + 1][0] < u) i++;
    const a = A.k[i], b = A.k[i + 1], p = E.inOutSine(clamp((u - a[0]) / (b[0] - a[0])));
    o.ty += mix(a[1], b[1], p); o.sx *= mix(a[2], b[2], p); o.sy *= mix(a[3], b[3], p);
  }
  return o;
}
const talkAt = (on, t) => (on ? 0.5 - 0.5 * Math.cos(TAU * t / 0.68) : 0);

function makeOnyx(parent) {
  const root = el('div', 'ox', parent);
  const floor = el('div', 'ox-floor', root);
  const body = el('div', 'ox-body', root);
  const sheen = el('div', 'ox-sheen', body);
  const eyes = el('div', 'ox-eyes', body);
  const l = el('i', 'ox-eye', eyes), r = el('i', 'ox-eye', eyes);
  return { root, floor, body, sheen, eyes, l, r };
}
// o: { x, y, s, round, light, side, sheen, floor, m, gaze, blink, anim, extra {tx,ty,rot,sx,sy}, talk, t }
function drawOnyx(O, o) {
  const { s, m } = o, B = m.B;
  const ex = o.extra, an = o.anim;
  O.root.style.transform = `translate(${f3(o.x)}px,${f3(o.y)}px)`;
  const fw = s * 2.4, fh = s * 0.62;
  show(O.floor, o.floor > 0.002);
  Object.assign(O.floor.style, { width: f3(fw) + 'px', height: f3(fh) + 'px', opacity: f3(o.floor),
    transform: `translate(${f3(-fw / 2)}px,${f3(s * 0.40)}px)` });
  const rad = mix(38, 50, o.round || 0);
  const glowA = 0.6 * o.light * B.glow;
  const side = o.side > 0.002 ? `, inset ${f3(s * 0.07)}px 0 ${f3(s * 0.16)}px ${f3(-s * 0.05)}px rgba(205,218,240,${f3(0.42 * o.side)})` : '';
  Object.assign(O.body.style, {
    width: f3(s) + 'px', height: f3(s) + 'px', borderRadius: f3(rad) + '%',
    boxShadow: `inset 0 0 0 ${f3(Math.max(0.6, s / 300))}px rgba(238,242,249,${f3(0.11 * Math.min(1, o.rim))}), 0 ${f3(s * 0.14)}px ${f3(s * 0.4)}px ${f3(-s * 0.16)}px rgba(157,185,232,${f3(glowA)})${side}`,
    transform: `translate(${f3(-s / 2 + ex.tx)}px,${f3(-s / 2 + (B.ty + an.ty) * s + ex.ty)}px) rotate(${f3(B.rot + ex.rot)}deg) scale(${f3(B.sc * an.sx * ex.sx)},${f3(B.sc * B.scy * an.sy * ex.sy)})`,
  });
  show(O.sheen, o.sheen != null);
  if (o.sheen != null) O.sheen.style.backgroundPosition = `${f3(100 - 100 * o.sheen)}% 0`;
  const tk = o.talk || 0;
  const gx = (o.gaze.x * 0.07 + B.mx) * s, gy = (o.gaze.y * 0.06 + B.my + tk * 0.011) * s;
  Object.assign(O.eyes.style, {
    gap: f3(s * 0.15) + 'px',
    filter: `drop-shadow(0 0 ${f3(Math.max(0.5, s * 0.06 * (B.glow > 1.2 ? 1.6 : 1)))}px rgba(238,242,249,${B.glow > 1.2 ? 0.7 : 0.5}))`,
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
}

// =====================================================================
// His card: the site's .onyx-say, typed with the site's rhythm (script/typing.ts)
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

// =====================================================================
// The hand: a glass outline in his grey light. Left hand: fingers wrap the right edge, the thumb crosses the screen.
// Phone-local px (phone 196 x 406); the svg is offset by (-140, -120).
// =====================================================================
const THUMB = { bx: -12, by: 358, L: 150 };
function handSvg(part) {
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'hand'); svg.setAttribute('viewBox', '-140 -120 520 900');
  const L = THUMB.L;
  svg.innerHTML = part === 'back'
    ? '<path d="M 10 300 C -18 302, -40 330, -42 372 C -44 428, -34 478, -14 522 C 0 556, 6 650, 0 800 L 126 800 C 124 690, 132 590, 162 520 C 186 470, 204 436, 208 396 L 208 170 L 10 170 Z"/>'
    : `<g>
        <rect x="182" y="178" width="38" height="34" rx="17"/><rect x="184" y="220" width="42" height="36" rx="18"/>
        <rect x="183" y="264" width="39" height="34" rx="17"/><rect x="182" y="306" width="32" height="28" rx="14"/>
      </g>
      <g class="thumb">
        <path class="fillonly" d="M -4 -27 L ${L - 20} -19 A 19 19 0 0 1 ${L - 20} 19 L -4 27 Z"/>
        <path class="lineonly" d="M 6 -26.5 L ${L - 20} -19 A 19 19 0 0 1 ${L - 20} 19 L 10 26.3"/>
        <rect class="nail" x="${L - 32}" y="-12" width="26" height="24" rx="10"/>
        <path class="crease" d="M ${L * 0.52} -18 q -7 18 0 36"/>
      </g>`;
  return svg;
}

// =====================================================================
// Layers
// =====================================================================
const bg = el('div', 'layer', stage); bg.id = 'bg';
const p1 = el('div', 'patch', bg); p1.id = 'p1';
const p2 = el('div', 'patch', bg); p2.id = 'p2';
const world = el('div', '', stage); world.id = 'world';
const spill = el('div', '', world); spill.id = 'spill';
// phone: back hand + glass phone with the real site, then (above Onyx and his card) fingers and thumb
const PHn = TL.phone;
const phoneBack = el('div', 'phoneG', world);
phoneBack.appendChild(handSvg('back'));
const phoneEl = el('div', 'phone', phoneBack);
const screen = el('div', 'screen', phoneEl);
const SC = 180 / 390;                              // site px -> screen px
const shotImgs = PHn.shots.map(y => { const i = el('img', '', screen); i.src = `assets/site/y${y}.jpg`; i.style.display = 'none'; return i; });
el('div', 'glass', screen); el('div', 'notch', phoneEl);
const pulse = el('div', 'pulse', world);
const card = el('div', 'card', world);
const ox = makeOnyx(world);
const phoneFront = el('div', 'phoneG', world);
const front = handSvg('front'); phoneFront.appendChild(front);
const thumbG = front.querySelector('.thumb');

// card insides
const SAY = TL.say;
const parts = typeParts(SAY.text);
const sch = schedule(parts.body, SAY.at);
const cardBg = el('div', 'card-bg', card);
el('div', 'card-tail', cardBg);
const draw = document.createElementNS(svgNS, 'svg'); draw.setAttribute('class', 'card-draw'); card.appendChild(draw);
const drawRect = document.createElementNS(svgNS, 'rect'); drawRect.setAttribute('pathLength', '100'); drawRect.setAttribute('rx', '20'); draw.appendChild(drawRect);
const cardPulse = el('div', 'card-pulse', card);
const cin = el('div', 'card-in', card);
const nameEl = el('p', 'say-name', cin, 'Onyx<span>Gigi’s AI</span>');
const txtEl = el('p', 'say-text', cin);
const typed = el('span', '', txtEl), caret = el('span', 'say-caret', txtEl), rest = el('span', 'say-rest', txtEl);
const emEl = parts.emoji ? el('span', 'say-emoji', txtEl, parts.emoji) : null;
rest.textContent = parts.body.join('');
let CW = 0, CH = 0;                                 // card size in card px, measured once

const pill = el('div', '', stage, 'Real site · real line'); pill.id = 'pill';
const lidT = el('div', 'lid', stage); lidT.id = 'lidT';
const lidB = el('div', 'lid', stage); lidB.id = 'lidB';
const seam = el('div', '', stage); seam.id = 'seam';
const grainC = el('canvas', 'layer', stage); grainC.id = 'grain';
grainC.width = Math.round(1280 * DPR); grainC.height = Math.round(720 * DPR);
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
const camCSS = c => `translate(640px,360px) rotate(${f3(c.r)}deg) scale(${f3(c.z * 10000) / 10000}) translate(${f3(-c.x)}px,${f3(-c.y)}px)`;

// =====================================================================
// The phone: where it is, and where its screen points are in the world
// =====================================================================
function phonePose(t) {
  const [it, id] = PHn.in;
  const a = P(t, it, id, 'outQuint');
  let dip = 0;
  for (const d of PHn.dips) if (t > d) dip += 7 * Math.exp(-(t - d) * 9) * Math.sin((t - d) * 30) * (t - d < 0.6 ? 1 : 0);
  return {
    x: PHn.x + 2.5 * Math.sin(t * 1.3), y: PHn.y + 3 * Math.sin(t * 0.9 + 0.6) + 90 * (1 - a) + dip,
    r: PHn.r + 0.6 * Math.sin(t * 0.7) - 8 * (1 - a), k: PHn.k, op: 0.82 * a,
  };
}
function phoneMatrix(ph) {
  return new DOMMatrix().translate(ph.x + 98, ph.y + 203).rotate(ph.r).scale(ph.k).translate(-98, -203);
}
const sitePt = (M, sx, sy) => M.transformPoint(new DOMPoint(8 + sx * SC, 8 + sy * SC));

function drawPhone(t, ph, M) {
  const css = `matrix(${[M.a, M.b, M.c, M.d, M.e, M.f].map(f3).join(',')})`;
  for (const g of [phoneBack, phoneFront]) {
    show(g, ph.op > 0.002);
    g.style.transformOrigin = '0 0';
    g.style.transform = css;
    g.style.opacity = f3(ph.op);
  }
  // the real site, scrolled: shot i on top, shot i+1 shows below it
  const sy = keyed(PHn.scroll, t, 'outQuint');
  const S = PHn.shots;
  let i = 0;
  while (i < S.length - 1 && S[i + 1] <= sy + 1e-6) i++;
  const off = (sy - S[i]) * SC, step = i < S.length - 1 ? (S[i + 1] - S[i]) * SC : 0;
  shotImgs.forEach((img, k) => {
    const on = k === i || (k === i + 1 && off > 0.3);
    show(img, on);
    if (!on) return;
    img.style.transform = `translateY(${f3(k === i ? -off : step - off)}px)`;
    img.style.zIndex = k === i ? '2' : '1';
  });
  const ang = keyed(PHn.thumb, t, 'outCubic');
  thumbG.setAttribute('transform', `translate(${THUMB.bx},${THUMB.by}) rotate(${f3(ang)})`);
}

// =====================================================================
// seek
// =====================================================================
function seek(t) {
  const cam = camAt(TL.cam, t);
  world.style.transform = camCSS(cam);
  const O = TL.onyx, T = TL.throw, J = TL.jump, PH = PHn;
  const sp = keyed(TL.spill, t);

  // background patches: slow drift, parallax at 0.3x
  p1.style.transform = `translate(${f3(700 - 650 + 60 * Math.sin(t * 0.31) - (cam.x - 640) * 0.3)}px,${f3(300 - 650 + 40 * Math.cos(t * 0.27) - (cam.y - 360) * 0.3)}px)`;
  p1.style.opacity = f3(clamp(keyed(O.light, t) * 0.8, 0, 1));
  p2.style.transform = `translate(${f3(200 - 500 + 40 * Math.cos(t * 0.23))}px,${f3(620 - 500 + 30 * Math.sin(t * 0.29))}px)`;

  // phone and its light
  const ph = phonePose(t), M = phoneMatrix(ph);
  drawPhone(t, ph, M);
  const sc = M.transformPoint(new DOMPoint(98, 203));
  show(spill, sp > 0.002);
  spill.style.transform = `translate(${f3(sc.x - 500)}px,${f3(sc.y - 500)}px)`;
  spill.style.opacity = f3(clamp(sp, 0, 1.4) / 1.4);

  // ---------- Onyx ----------
  const dock = sitePt(M, PH.dock.x, PH.dock.y);
  const sDock = PH.dock.s * SC * PH.k;
  const jp = P(t, J.go, J.land - J.go, 'inOutCubic');
  const home = { x: O.x, y: O.y };
  // jump arc: a quadratic curve over the top
  const cx = mix(home.x, dock.x, 0.5), cy = Math.min(home.y, dock.y) - J.arc;
  const q = jp;
  let x = (1 - q) ** 2 * home.x + 2 * (1 - q) * q * cx + q * q * dock.x;
  let y = (1 - q) ** 2 * home.y + 2 * (1 - q) * q * cy + q * q * dock.y;
  const s = Math.exp(mix(Math.log(O.s), Math.log(sDock), P(t, J.go, J.land - J.go, 'inCubic')));   // he stays big on the way up, shrinks as he dives in
  const m = moodAt(O.moods, t);
  const ex = { tx: 0, ty: 0, rot: 0, sx: 1, sy: 1 };
  // throw: wind up (lean back, squash), snap toward the phone, spring back
  if (t > T.wind && t < T.snap + 0.7) {
    const w = P(t, T.wind, T.snap - T.wind, 'outCubic');
    const sn = P(t, T.snap, 0.1, 'outCubic');
    const u = Math.max(0, t - T.snap - 0.1), spring = t > T.snap + 0.1 ? Math.exp(-u * 7) * Math.cos(u * 18) : 1;
    const rot = t < T.snap ? 10 * w : t < T.snap + 0.1 ? mix(10, -16, sn) : -16 * spring;
    ex.rot += rot;
    ex.sx *= t < T.snap ? mix(1, 1.1, w) : t < T.snap + 0.1 ? mix(1.1, 0.92, sn) : 1 - 0.08 * spring;
    ex.sy *= t < T.snap ? mix(1, 0.86, w) : t < T.snap + 0.1 ? mix(0.86, 1.12, sn) : 1 + 0.12 * spring;
    ex.tx += (t < T.snap ? 8 * w : t < T.snap + 0.1 ? mix(8, -14, sn) : -14 * spring) * O.s / 190;
  }
  // jump: crouch, leap with one spin, stretch on take-off
  if (t > J.crouch && t < J.go) {
    const c = P(t, J.crouch, J.go - J.crouch, 'outCubic');
    ex.sx *= mix(1, 1.14, c); ex.sy *= mix(1, 0.8, c); ex.ty += 0.08 * s * c;
  }
  if (t >= J.go) {
    ex.rot += (ph.r - 360) * jp;                    // one spin, and he ends tilted with the screen
    const st = t < J.land ? 1 - P(t, J.go, 0.2, 'outCubic') : 0;
    ex.sx *= mix(1, 0.88, st); ex.sy *= mix(1, 1.16, st);
  }
  const typing = t >= SAY.at && t < sch.done;
  const floorA = keyed(O.light, t) * 0.62 * (1 - P(t, J.go, 0.25, 'outCubic'));
  const sideA = sp * (1 - P(t, J.go, 0.3));
  const sheenP = P(t, O.sheen[0], O.sheen[1], 'inOutSine');
  drawOnyx(ox, {
    x, y, s, round: P(t, J.go + 0.2, 0.3, 'outCubic'), light: keyed(O.light, t), side: sideA, floor: floorA, rim: P(t, 0.4, 1.2),
    sheen: t < O.sheen[0] + O.sheen[1] ? sheenP : null,
    m, gaze: gazeAt(O.gaze, t), blink: blinkAt(O.blinks, t), anim: animAt(O.anims, t), extra: ex, talk: talkAt(typing, t), t,
  });
  // ring pulse where he lands
  const pl = P(t, J.land, 0.6, 'outQuint');
  show(pulse, t > J.land && t < J.land + 0.6);
  if (t > J.land) {
    const R = sDock * mix(0.6, 2.2, pl);
    Object.assign(pulse.style, { width: f3(2 * R) + 'px', height: f3(2 * R) + 'px', transform: `translate(${f3(dock.x - R)}px,${f3(dock.y - R)}px)`, opacity: f3(0.8 * (1 - pl)), borderWidth: f3(Math.max(0.8, sDock * 0.06)) + 'px' });
  }

  // ---------- his card ----------
  const on = t >= SAY.show;
  show(card, on);
  if (on) drawCard(t, M, { x: home.x, y: home.y, s: O.s, ex, m });

  // ---------- screen space ----------
  const pi = P(t, TL.pill[0], 0.4, 'outExpo');
  show(pill, pi > 0);
  pill.style.transform = `translateY(${f3((1 - pi) * -60)}px)`;
  let c = 0;
  for (const L of TL.lids) {
    if (t < L.t || t > L.open + 0.2) continue;
    c = t < L.open ? P(t, L.t, 0.10, 'inCubic') : 1 - P(t, L.open, 0.17, 'outCubic');
  }
  show(lidT, c > 0.001); show(lidB, c > 0.001);
  lidT.style.transform = `translateY(${f3(mix(-430, -60, c))}px)`;
  lidB.style.transform = `translateY(${f3(mix(730, 360, c))}px)`;
  show(seam, c > 0.55 && c < 0.999);
  if (c > 0.55) seam.style.opacity = f3(clamp((c - 0.55) / 0.3) * 0.9 * (1 - P(t, TL.lids[0].t + 0.1, 0.12)));
  drawGrain(t);
  window.__t = t;
}

// The card: builds above him (outline draws, then it fills), types, flies into the phone with the throw,
// and lands as the site's own card above his corner button (tail on the right, as on the site).
function drawCard(t, M, h) {
  const T = TL.throw, k0 = SAY.k;
  // anchored by its centre; above him the tail is centred under the card
  const tipY0 = h.y - h.s / 2 - 16;
  const c0 = { x: h.x + h.ex.tx * 0.4, y: tipY0 - 9 * k0 - (CH / 2) * k0 };
  const pin = P(t, SAY.show, 0.42, 'outBack');
  // landed pose: tail tip 32 px left of the card's right edge, at the site's card tip
  const tip = sitePt(M, TL.phone.cardTip.x, TL.phone.cardTip.y);
  const kL = SC * TL.phone.k;
  const rL = TL.phone.r;
  const ang = rL * Math.PI / 180;
  const dx = (CW / 2 - (CW - 32)) * kL, dy = (CH / 2 - (CH + 9)) * kL;   // centre relative to the tip, in card px scaled
  const r0 = Math.atan2(M.b, M.a);
  const cL = { x: tip.x + dx * Math.cos(r0) - dy * Math.sin(r0), y: tip.y + dx * Math.sin(r0) + dy * Math.cos(r0) };
  const fp = P(t, T.fly, T.land - T.fly, 'inOutCubic');
  let cx, cy, k, rot;
  if (t < T.fly) {
    // a small lift with the wind-up
    const w = bump(t, T.wind, T.fly - T.wind + 0.06);
    cx = c0.x + 6 * w; cy = c0.y - 10 * w + 14 * (1 - P(t, SAY.show, 0.42, 'outCubic'));
    k = k0 * mix(0.45, 1, pin) * (1 + 0.03 * w); rot = 3 * w;
  } else {
    const ax = mix(c0.x, cL.x, 0.5), ay = Math.min(c0.y, cL.y) - T.arc;
    cx = (1 - fp) ** 2 * c0.x + 2 * (1 - fp) * fp * ax + fp * fp * cL.x;
    cy = (1 - fp) ** 2 * c0.y + 2 * (1 - fp) * fp * ay + fp * fp * cL.y;
    k = Math.exp(mix(Math.log(k0), Math.log(kL), P(t, T.fly, T.land - T.fly, 'inOutCubic')));
    rot = mix(0, r0 * 180 / Math.PI, fp) - 22 * Math.sin(Math.PI * fp);
    const land = bump(t, T.land, 0.24);
    k *= 1 + 0.14 * land;
  }
  card.style.setProperty('--tail', t < T.fly + 0.12 ? (CW / 2 - 8) + 'px' : '24px');
  card.style.transform = `translate(${f3(cx)}px,${f3(cy)}px) rotate(${f3(rot)}deg) scale(${f3(k)}) translate(${f3(-CW / 2)}px,${f3(-CH / 2)}px)`;
  // building: the outline draws, then the card fills and its name appears
  const dp = P(t, SAY.show, 0.3, 'inOutCubic');
  drawRect.style.strokeDashoffset = f3(100 * (1 - dp));
  draw.style.opacity = f3(1 - P(t, SAY.show + 0.3, 0.2));
  cardBg.style.opacity = f3(P(t, SAY.show + 0.12, 0.22, 'outCubic'));
  nameEl.style.opacity = f3(P(t, SAY.show + 0.2, 0.18, 'outCubic'));
  // letters
  let n = 0;
  for (const x of sch.times) if (t >= x) n++;
  setT(typed, parts.body.slice(0, n).join('')); setT(rest, parts.body.slice(n).join(''));
  show(caret, t >= SAY.at - 0.1 && t < sch.done);
  caret.classList.toggle('off', t < SAY.at && Math.floor(t / 0.25) % 2 === 1);
  if (emEl) {
    const ep = P(t, sch.done, 0.5, 'outBack');
    emEl.style.visibility = t >= sch.done ? 'visible' : 'hidden';
    emEl.style.transform = `scale(${f3(ep)}) rotate(${f3(-30 * (1 - P(t, sch.done, 0.5, 'outCubic')))}deg)`;
  }
  // a pulse when it lands on their screen
  const lp = P(t, T.land, 0.7, 'outQuint');
  show(cardPulse, t > T.land && t < T.land + 0.7);
  if (t > T.land) { cardPulse.style.opacity = f3(0.8 * (1 - lp)); cardPulse.style.outlineOffset = f3(4 + 40 * lp) + 'px'; }
}

// sound cues: the timeline's own list plus the card's pop, typing and emoji pop
const cardSfx = [
  { t: SAY.show, name: 'pop', gain: 1.2 },
  { t: SAY.at, name: 'type', gain: 2.4, d: +(sch.done - SAY.at).toFixed(3) },
  ...(parts.emoji ? [{ t: sch.done + 0.02, name: 'pop', gain: 1.0, p: 7 }] : []),
];
window.FILM = { len: TL.len, fps: TL.fps, cues: [], blur: TL.blur, sfx: [...TL.sfx, ...cardSfx].sort((a, b) => a.t - b.t), typedDone: sch.done };
window.seek = seek;
window.ready = (async () => {
  const fams = [['800 40px Bricolage', 'g'], ['500 17px Manrope', 'a'], ['600 17px Manrope', 'a'], ['700 17px Manrope', 'a'],
    ['700 15px JBMono', 'R'], ['20px FilmEmoji', '\u{1F447}']];
  await Promise.all(fams.map(([f, s]) => document.fonts.load(f, s)));
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => (i.complete && i.naturalWidth ? Promise.resolve() : i.decode()).catch(() => {})));
  // measure the full card once (every letter laid out, hidden ones keep their space)
  show(card, true); card.style.transform = 'none';
  CW = card.offsetWidth; CH = card.offsetHeight;
  draw.setAttribute('width', CW); draw.setAttribute('height', CH);
  drawRect.setAttribute('x', 0.5); drawRect.setAttribute('y', 0.5); drawRect.setAttribute('width', CW - 1); drawRect.setAttribute('height', CH - 1);
  drawRect.style.strokeDasharray = '100 110';
  seek(0);
  return true;
})();
})();
