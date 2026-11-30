// Onyx ad, 16:9 opening: every time in seconds. open.js reads only these numbers, so a re-time happens here.
// Stage 1280 x 720 CSS px (captured at 1.5x = 1920 x 1080), 30 fps. No voice: Onyx speaks in typed lines,
// and his line is one he really says on gigiberidze.com (src/components/assistant/script/lines/arrive.ts, arrive-hello-1).
// Plan approved by Gigi on 2026-11-30, plus: he jumps into the phone after the throw.
window.TL = {
  len: 9.8,
  fps: 30,
  creep: 0.016,                                    // camera push per second whenever nothing else moves it
  typing: { char: 0.019, comma: 0.07, stop: 0.12 }, // the site types at 28 / 160 / 320 ms; quicker here so the scene keeps moving

  // World: 1280 x 720. Onyx at home, right of centre. The phone is held on the left.
  onyx: {
    x: 880, y: 420, s: 190,
    moods: [[0, 'asleep'], [2.05, 'half', 0.55], [2.55, 'calm', 0.35], [3.26, 'curious', 0.2], [3.98, 'wow', 0.14],
      [4.62, 'happy', 0.22], [7.62, 'proud', 0.12], [8.30, 'happy', 0.18], [9.10, 'wink', 0.14]],
    // [time, x, y, ease time]: -1 left .. 1 right, -1 up .. 1 down
    gaze: [[0, 0, 0.3, 0], [2.6, 0, 0, 0.3], [3.20, -1, -0.15, 0.22], [4.62, 0.1, -0.85, 0.25], [6.86, -1, -0.4, 0.14],
      [7.62, -1, 0.1, 0.12], [8.34, 0, -1, 0.2], [9.04, 0, 0, 0.22]],
    // blinks: [time] is the site's 130 ms blink; [time, close, hold, open] is a slow one
    blinks: [[2.95, 0.22, 0.12, 0.42], [6.20], [8.86]],
    anims: [[4.02, 'hopS'], [4.36, 'hopS'], [7.53, 'nod'], [8.30, 'pop']],
    light: [[0, 0], [0.70, 0.35, 0.8], [2.10, 1, 0.5], [3.98, 1.45, 0.16], [4.62, 1.05, 0.4]],
    sheen: [-0.4, 1.4],                            // a soft band of light slides across his body while the frame is still black
  },
  // The throw: wind up (lean back, squash), snap, the card flies into the phone and lands.
  throw: { wind: 6.84, snap: 7.06, fly: 7.08, land: 7.50, arc: 230 },
  // The jump: crouch, leap with one spin, land as his corner button on their screen.
  jump: { crouch: 7.62, go: 7.80, land: 8.30, arc: 280 },

  // His card. show: it builds itself (outline draws, then fills); at: typing starts.
  say: { show: 4.62, at: 4.94, k: 1.3, text: "I'm Onyx, Gigi's AI. I run the front desk here. Scroll, or ask me anything \u{1F447}" },

  // The phone, held on the left. Phone-local px: 196 x 406, screen 180 x 390 at (8, 8).
  phone: {
    x: 140, y: 150, k: 0.82, r: -6,
    in: [3.26, 0.5],                               // rises into view from below
    // the real site, scrolled in site px (390 wide). [time, y, ease time]
    scroll: [[0, 0, 0], [3.52, 270, 0.55], [4.28, 560, 0.62], [5.0, 600, 2.4]],
    shots: [0, 40, 80, 120, 160, 200, 240, 280, 320, 360, 400, 440, 480, 520, 560, 600, 640],
    // thumb angle (deg) about its base: drags up on a flick, lifts off when the card lands
    thumb: [[0, -36, 0], [3.46, -52, 0.14], [3.62, -35, 0.3], [4.22, -53, 0.14], [4.38, -35, 0.3], [7.50, 28, 0.4]],
    dips: [7.50, 8.30],                            // the phone dips a little when something lands on it
    // where things land, in screen px of the site (390 wide): his corner button, and the card's tail above it
    dock: { x: 342, y: 796, s: 64 },
    cardTip: { x: 342, y: 756 },
  },
  // Light from the screen, on the dark and on his left side: [time, level, fade]
  spill: [[0, 0], [3.10, 0.55, 0.35], [3.50, 1, 0.3], [3.98, 1.2, 0.2], [4.62, 1, 0.3], [7.50, 1.35, 0.1], [7.62, 1, 0.3], [8.30, 1.4, 0.1], [8.45, 1.05, 0.3]],

  // Camera: {t, d, e, to: {x, y, z, r}} in world px; between keys it creeps.
  cam: [
    { t: 0, d: 0, to: { x: 900, y: 452, z: 20, r: 0 } },
    { t: 0.35, d: 1.60, e: 'inOutQuint', to: { x: 880, y: 428, z: 1.85 } },  // the black pulls back into Onyx
    { t: 2.10, d: 1.00, e: 'inOutCubic', to: { x: 880, y: 424, z: 1.98 } },  // slow push while he wakes
    { t: 3.30, d: 0.62, e: 'inOutQuint', to: { x: 600, y: 350, z: 1.0 } },   // pull back to find the phone
    { t: 3.98, d: 0.40, e: 'inOutCubic', to: { x: 650, y: 356, z: 1.08 } },  // he gets excited
    { t: 4.60, d: 0.80, e: 'inOutCubic', to: { x: 868, y: 312, z: 1.40 } },  // to his card while it types
    { t: 6.80, d: 0.50, e: 'inOutCubic', to: { x: 600, y: 345, z: 1.0 } },   // out for the throw
    { t: 7.62, d: 0.80, e: 'inOutCubic', to: { x: 246, y: 372, z: 1.60 } },  // follow him into the phone
    { t: 8.46, d: 0.62, e: 'inOutCubic', to: { x: 238, y: 452, z: 2.45 } },  // to his card and him, on their screen
  ],
  // Frames inside these intervals are the mean of n sub-frames (motion blur): [from, to, n]
  blur: [[0.90, 1.62, 20], [3.38, 3.82, 16], [3.50, 3.70, 12], [4.26, 4.46, 12], [6.92, 7.56, 20], [7.80, 8.32, 20]],

  pill: [3.62, 99],                                // "real site · real line" pill
  lids: [{ t: 9.52, open: 99 }],                   // the frame blinks shut: hand-off to the next scene

  // Sound effects (snd/sfx.py): time, name, gain, d = duration, p = pitch in semitones.
  // Card pop, typing ticks and the emoji pop are added from `say` by open.js.
  sfx: [
    { t: 0.00, name: 'hum', gain: 0.9, d: 2.2 },
    { t: 0.55, name: 'whooshBig', gain: 0.75, d: 1.3 }, { t: 0.62, name: 'sub', gain: 0.7 },
    { t: 2.06, name: 'swish', gain: 0.28, d: 0.45 },
    { t: 2.95, name: 'swish', gain: 0.32, d: 0.2 }, { t: 3.30, name: 'swish', gain: 0.26, d: 0.3 },
    { t: 3.12, name: 'glint', gain: 0.55 },
    { t: 3.32, name: 'whoosh', gain: 0.5, d: 0.6 },
    { t: 3.46, name: 'tap', gain: 0.22 }, { t: 4.22, name: 'tap', gain: 0.22 },
    { t: 3.98, name: 'boop', gain: 0.6, p: 5 }, { t: 4.04, name: 'boop', gain: 0.55, p: 9 }, { t: 4.38, name: 'boop', gain: 0.6, p: 12 },
    { t: 4.62, name: 'swish', gain: 0.22, d: 0.3 },
    { t: 6.82, name: 'swish', gain: 0.32, d: 0.22 },
    { t: 7.04, name: 'whooshBig', gain: 0.8, d: 0.52 },
    { t: 7.50, name: 'pop', gain: 1.1, p: 4 }, { t: 7.52, name: 'ding', gain: 0.45 },
    { t: 7.64, name: 'boop', gain: 0.45, p: -3 },
    { t: 7.78, name: 'whoosh', gain: 0.7, d: 0.5 },
    { t: 8.30, name: 'boop', gain: 0.85, p: 12 }, { t: 8.31, name: 'pop', gain: 0.8, p: 7 },
    { t: 8.46, name: 'whoosh', gain: 0.35, d: 0.6 },
    { t: 9.10, name: 'glint', gain: 0.6 },
    { t: 9.50, name: 'swish', gain: 0.5, d: 0.12 }, { t: 9.60, name: 'sub', gain: 0.5 },
  ],
};
