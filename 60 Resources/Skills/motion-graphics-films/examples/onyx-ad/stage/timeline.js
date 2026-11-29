// Onyx ad: every time in the film, in seconds. film.js reads only these numbers, so a re-time happens here.
// Stage 720 x 1280 CSS px (captured at 1.5x = 1080 x 1920), 30 fps. No voice: Onyx speaks in typed lines,
// and every line is one he really says on gigiberidze.com (src/components/assistant/script/lines/).
window.TL = {
  len: 21.4,
  fps: 30,
  creep: 0.014,                                   // camera push per second whenever nothing else moves it
  typing: { char: 0.024, comma: 0.10, stop: 0.18 }, // the site types at 28 / 160 / 320 ms (script/typing.ts), a little faster here

  // Scenes: which layer is on. Cuts happen while the lids are shut or on a match cut.
  scenes: [
    { id: 'wake', t0: 0, t1: 4.40, layer: 'world' },
    { id: 'moods', t0: 4.40, t1: 6.98, layer: 'world' },
    { id: 'site', t0: 6.98, t1: 12.90, layer: 'site' },
    { id: 'poke', t0: 12.90, t1: 18.40, layer: 'world' },
    { id: 'end', t0: 18.40, t1: 21.4, layer: 'world' },
  ],
  // Blinks of the whole frame: the lids close (d 0.10), stay shut until `open`, then part (0.17)
  lids: [{ t: 4.30, open: 4.42 }, { t: 12.80, open: 12.92 }],

  // Big words, top-left (x 56). t: mask reveal (0.36 s outExpo, next line +0.05). out: exit;
  // when out equals the next phrase's t, the next phrase rolls this one up.
  type: [
    { t: 1.78, out: 2.56, y: 190, size: 132, lines: ['Meet <em>Onyx.</em>'] },
    { t: 4.48, out: 5.56, y: 190, size: 132, lines: ['Two eyes.'] },
    { t: 5.56, out: 6.66, y: 190, size: 132, lines: ['Every <em>mood.</em>'] },
    { t: 13.00, out: 13.80, y: 190, size: 132, lines: ['Poke <em>him.</em>'] },
  ],

  // Onyx alone (world space). s: size in px. Moods are the site's own (globals.css data-mood).
  onyx: {
    x: 360, y: 720, s: 300,
    moods: [
      [0, 'sleepy'], [0.30, 'wow', 0.20], [1.24, 'calm', 0.20], [1.80, 'happy', 0.22], [3.96, 'wink', 0.16], [4.22, 'happy', 0.18],
      // the montage: hard cuts on the beat
      [4.40, 'calm', 0], [4.68, 'curious', 0], [4.96, 'thinking', 0], [5.24, 'wow', 0], [5.52, 'wink', 0],
      [5.80, 'sorry', 0], [6.08, 'sleepy', 0], [6.36, 'love', 0], [6.64, 'happy', 0],
      // poke
      [12.90, 'calm', 0], [13.26, 'happy', 0.10], [13.86, 'curious', 0.18], [15.06, 'happy', 0.12], [16.46, 'sleepy', 0.24],
      // end
      [18.44, 'happy', 0.22], [20.70, 'wink', 0.16], [21.02, 'happy', 0.18],
    ],
    gaze: [[0, 0, 0.25, 0], [0.62, -1, 0.05, 0.16], [0.95, 1, -0.1, 0.16], [1.24, 0, 0, 0.14], [12.90, 0, 0, 0], [13.10, 0.7, 0.45, 0.2], [13.86, 0, 0, 0.2],
      [18.44, 0, 0, 0.2], [19.40, -0.8, -0.6, 0.3], [20.0, 0, 0, 0.3]],
    blinks: [1.30, 2.62, 13.96, 19.20],
    anims: [[1.86, 'hop'], [13.92, 'pop']],
    light: [[0, 0.12], [0.30, 1, 0.45]],          // his glow: [time, level, fade]
    labelOn: [4.40, 6.98],                        // mood="..." under him during the montage
    // poke: finger taps (time, world point on his body), the count shown behind him
    pokes: [[13.36, 418, 790], [13.50, 422, 786], [13.64, 416, 794],
      [15.10, 420, 788], [15.21, 412, 796], [15.32, 424, 784], [15.43, 416, 792], [15.54, 420, 788], [15.65, 414, 796], [15.76, 420, 790]],
    fingerIn: 13.08, fingerOut: 15.92,
    shiver: [15.08, 0.78],
    spin: [15.88, 0.60],
    dizzy: [16.48, 1.9],                          // wobble after the spin
    // end: he rolls into the corner and becomes the round corner button
    roll: { t: 18.40, d: 0.62, to: { x: 624, y: 1184, s: 128 } },
  },

  // The speech card. who: 'world' (centred above Onyx) or 'site' (above the docked button, as on the site).
  // show: pops in; at: typing starts; hide: leaves. chip: shown once typed.
  says: [
    { who: 'world', show: 2.55, at: 2.66, hide: 4.30, text: "That's me. The small black one. With the eyes." },
    { who: 'site', show: 7.52, at: 7.62, hide: 10.10, text: "The second book wakes Gigi's phone when Claude gets stuck. That one's Rouse.", chip: 'Show me Rouse' },
    { who: 'site', show: 11.00, at: 11.08, hide: 12.80, text: 'Rouse wakes the human. I just blink at them \u{1F604}' },
    { who: 'world', show: 13.80, at: 13.88, hide: 15.08, text: 'Boop received. Boop returned \u{1F440}' },
    { who: 'world', show: 16.50, at: 16.58, hide: 18.40, text: "I'm dizzy. Ten is a lot for something this round." },
    { who: 'dock', show: 19.45, at: 19.53, hide: 99, text: 'Bye for now. The corner stays open.' },
  ],

  // The site (real screens of gigiberidze.com at 360 x 640, 2x). Scroll in site px.
  site: {
    shots: [5228, 5281, 5334, 5387, 5440, 5493, 5546, 5599, 5652, 5705, 5758, 5811, 5864, 5917, 5970, 6023, 6076, 6129, 6182, 6235, 6287],
    from: 5228, to: 6287, scroll: [10.10, 0.46],
    dock: { x: 624, y: 1184, s: 128 },           // his corner button, 64 px at 16 px from the corner, in stage px
    moods: [[6.98, 'happy'], [7.56, 'proud', 0.2], [9.70, 'curious', 0.2], [10.56, 'wow', 0.14], [12.12, 'wink', 0.14], [12.50, 'happy', 0.2]],
    blinks: [8.80, 11.60],
    anims: [[10.58, 'pop'], [7.58, 'nod']],
    gaze: [[6.98, 0, 0, 0], [7.58, -0.6, -0.7, 0.25], [9.70, -0.8, -0.2, 0.2], [10.56, -0.9, -0.8, 0.2], [12.10, -0.4, -0.5, 0.2]],
    tap: 10.00, fingerIn: 9.78, chipPress: 10.00,
    ring: { t: 10.56, d: 0.60, pulse: 11.12, rect: [48, 128, 624, 1104], r: 36 },
  },

  pill: [2.55, 99],                               // "real lines · gigiberidze.com"

  // End card
  end: { word: 18.96, facts: 19.18, cta: 19.34, ring: 19.10 },

  // Camera, world: pose = world point at the frame centre and zoom (r in degrees). Keys run in order.
  cam: [
    { t: 0, d: 0, to: { x: 360, y: 708, z: 3.2, r: 0 } },
    { t: 1.40, d: 0.08, e: 'outCubic', to: { x: 360, y: 708, z: 3.42 } },
    { t: 1.48, d: 0.50, e: 'inOutQuint', to: { x: 360, y: 690, z: 1.0 } },
    { t: 2.58, d: 0.80, e: 'inOutCubic', to: { x: 360, y: 585, z: 1.16 } },
    { t: 4.40, d: 0, to: { x: 360, y: 690, z: 1.50, r: -1.2 } },
    { t: 4.68, d: 0, to: { x: 360, y: 694, z: 1.56, r: 1.0 } },
    { t: 4.96, d: 0, to: { x: 360, y: 690, z: 1.50, r: -1.0 } },
    { t: 5.24, d: 0, to: { x: 360, y: 694, z: 1.58, r: 1.2 } },
    { t: 5.52, d: 0, to: { x: 360, y: 690, z: 1.50, r: -1.2 } },
    { t: 5.80, d: 0, to: { x: 360, y: 694, z: 1.56, r: 1.0 } },
    { t: 6.08, d: 0, to: { x: 360, y: 690, z: 1.50, r: -1.0 } },
    { t: 6.36, d: 0, to: { x: 360, y: 694, z: 1.58, r: 1.2 } },
    { t: 6.64, d: 0, to: { x: 360, y: 685, z: 1.50, r: 0 } },
    { t: 12.90, d: 0, to: { x: 360, y: 700, z: 1.42, r: 0 } },
    { t: 13.84, d: 0.50, e: 'inOutCubic', to: { x: 360, y: 640, z: 1.30 } },
    { t: 15.06, d: 0.30, e: 'inOutCubic', to: { x: 360, y: 700, z: 1.46 } },
    { t: 16.50, d: 0.60, e: 'inOutCubic', to: { x: 360, y: 610, z: 1.24 } },
    { t: 18.40, d: 0.62, e: 'inOutQuint', to: { x: 360, y: 640, z: 1.0 } },
  ],
  // Camera, site (same form). Starts as a match cut: his corner button framed where the montage left him.
  siteCam: [
    { t: 6.98, d: 0, to: { x: 624, y: 1171.2, z: 3.516, r: 0 } },
    { t: 7.00, d: 0.56, e: 'inOutQuint', to: { x: 360, y: 640, z: 1.0 } },
    { t: 7.62, d: 0.70, e: 'inOutCubic', to: { x: 378, y: 880, z: 1.10 } },
    { t: 9.60, d: 0.40, e: 'inOutCubic', to: { x: 300, y: 980, z: 1.42 } },
    { t: 10.10, d: 0.36, e: 'inOutQuint', to: { x: 360, y: 640, z: 1.0 } },
    { t: 11.00, d: 1.70, e: 'inOutCubic', to: { x: 360, y: 660, z: 1.05 } },  // slow push while he talks about Rouse
  ],

  // Frames inside these intervals are the mean of n sub-frames (motion blur): [from, to, n]
  blur: [[1.46, 2.00, 24], [4.28, 4.62, 16], [6.98, 7.58, 20], [10.06, 10.60, 20], [12.78, 13.12, 16], [15.88, 16.50, 16], [18.40, 19.04, 20]],

  // Music grid (snd/music.py): 107.14 bpm, beat 0.56 s, so the montage cuts (every 0.28 s from 4.40) sit on 8ths.
  // Bars start at -0.08 + 2.24 n. Card pops, typing ticks and the emoji pop are added from `says` by film.js.
  // Sound effects (made in code by snd/sfx.py): time, name, gain, d = duration, p = pitch in semitones
  sfx: [
    // wake
    { t: 0.26, name: 'swish', gain: 0.55, d: 0.16 }, { t: 0.30, name: 'sub', gain: 0.9 },
    { t: 0.62, name: 'tap', gain: 0.35 }, { t: 0.95, name: 'tap', gain: 0.35 },
    { t: 1.30, name: 'swish', gain: 0.25, d: 0.12 },
    { t: 1.42, name: 'whooshBig', gain: 0.9, d: 0.62 },
    { t: 1.80, name: 'slam', gain: 0.6 },
    { t: 1.86, name: 'boop', gain: 0.5, p: 5 },
    { t: 2.56, name: 'whoosh', gain: 0.3, d: 0.8 },
    { t: 3.96, name: 'glint', gain: 0.7 },
    // blink cut into the montage
    { t: 4.30, name: 'swish', gain: 0.6, d: 0.12 }, { t: 4.40, name: 'sub', gain: 0.6 },
    { t: 4.48, name: 'slam', gain: 0.5 }, { t: 5.56, name: 'slam', gain: 0.45 },
    { t: 4.68, name: 'tap', gain: 0.4 }, { t: 4.96, name: 'tap', gain: 0.4 }, { t: 5.24, name: 'tap', gain: 0.4 }, { t: 5.52, name: 'glint', gain: 0.5 },
    { t: 5.80, name: 'tap', gain: 0.4 }, { t: 6.08, name: 'tap', gain: 0.4 }, { t: 6.36, name: 'tap', gain: 0.4 }, { t: 6.64, name: 'tap', gain: 0.4 },
    // match cut into the site, his card, the tap, the scroll, the ring
    { t: 6.90, name: 'whooshBig', gain: 0.85, d: 0.7 },
    { t: 7.62, name: 'whoosh', gain: 0.25, d: 0.7 },
    { t: 9.58, name: 'whoosh', gain: 0.4, d: 0.45 },
    { t: 9.80, name: 'swish', gain: 0.25, d: 0.18 },
    { t: 10.00, name: 'tap', gain: 1.0 }, { t: 10.02, name: 'pop', gain: 0.6, p: 4 },
    { t: 10.06, name: 'whooshBig', gain: 0.8, d: 0.56 },
    { t: 10.56, name: 'ding', gain: 0.6 }, { t: 10.56, name: 'swish', gain: 0.35, d: 0.6 },
    { t: 12.12, name: 'glint', gain: 0.7 },
    // blink cut into the poke
    { t: 12.80, name: 'swish', gain: 0.6, d: 0.12 }, { t: 12.92, name: 'sub', gain: 0.6 },
    { t: 13.00, name: 'slam', gain: 0.55 },
    { t: 13.08, name: 'swish', gain: 0.25, d: 0.18 },
    { t: 13.36, name: 'boop', gain: 0.9, p: 0 }, { t: 13.50, name: 'boop', gain: 0.9, p: 3 }, { t: 13.64, name: 'boop', gain: 0.95, p: 7 },
    { t: 15.10, name: 'boop', gain: 0.6, p: 2 }, { t: 15.21, name: 'boop', gain: 0.62, p: 4 }, { t: 15.32, name: 'boop', gain: 0.64, p: 5 },
    { t: 15.43, name: 'boop', gain: 0.66, p: 7 }, { t: 15.54, name: 'boop', gain: 0.68, p: 9 }, { t: 15.65, name: 'boop', gain: 0.7, p: 11 }, { t: 15.76, name: 'boop', gain: 0.75, p: 12 },
    { t: 15.08, name: 'riser', gain: 0.45, d: 0.80 },
    { t: 15.86, name: 'whooshBig', gain: 0.9, d: 0.62 },
    { t: 16.46, name: 'wobble', gain: 0.5, d: 1.0 },
    // roll into the corner, end card
    { t: 18.36, name: 'whooshBig', gain: 0.8, d: 0.66 },
    { t: 18.96, name: 'slam', gain: 0.85 }, { t: 18.96, name: 'sub', gain: 0.7 },
    { t: 19.10, name: 'swish', gain: 0.35, d: 0.5 },
    { t: 19.18, name: 'tap', gain: 0.3 }, { t: 19.34, name: 'tap', gain: 0.3 },
    { t: 20.70, name: 'glint', gain: 0.7 },
  ],
};
