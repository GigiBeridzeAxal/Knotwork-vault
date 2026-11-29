# Onyx ad music, made in code (numpy + scipy, deterministic). usage: python3 music.py out.wav
# 107.14 bpm (beat 0.56 s), D dorian, bars start at -0.08 + 2.24 n so the montage cuts (4.40 + 0.28 k) sit on 8ths.
# Cute and sleek: marimba plucks, warm sub bass, soft claps, crisp hats, a pad. Sections follow the picture:
#   intro pad (eyes open) | light groove (card) | full groove, one pluck per mood cut | under the site |
#   stop on the tap, riser, hit on the ring | chorus | stop for the blink | poke groove, plucks on the pokes,
#   roll into the spin | dizzy (the music wobbles) | roll, end hit on "Onyx." | ring out by 21.4 s
import sys, wave
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR, LEN = 48000, 21.4
N = int(round(LEN * SR))
BEAT, BAR, T0 = 0.56, 2.24, -0.08
rng = np.random.default_rng(7)

def at(bar, beat=0.0): return T0 + BAR * bar + BEAT * beat
def tt(d): return np.arange(int(round(d * SR))) / SR
def hz(n): return 440.0 * 2 ** ((n - 69) / 12)          # MIDI note -> Hz
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)

class Bus:
    def __init__(self): self.x = np.zeros((N + SR * 3, 2))
    def add(self, t, y, g=1.0, p=0.0):
        s = int(round(t * SR))
        if s >= N: return
        y = np.asarray(y, float)
        if y.ndim == 1:
            a = (p + 1) * np.pi / 4; y = np.stack([y * np.cos(a), y * np.sin(a)], 1) * np.sqrt(2)
        if s < 0: y = y[-s:]; s = 0
        self.x[s:s + len(y)] += y * g

drums, bass, keys, pad, fx = Bus(), Bus(), Bus(), Bus(), Bus()
kicks = []

# ---------- instruments ----------
def kick(t, g=1.0):
    u = tt(0.45); f = 46 + 95 * np.exp(-u / 0.028)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u / 0.26)
    y += 0.25 * hp(rng.standard_normal(len(u)) * np.exp(-u / 0.004), 1500)
    y[:48] *= np.linspace(0, 1, 48)
    drums.add(t, y, 0.85 * g); kicks.append((t, g))
def clap(t, g=1.0):
    u = tt(0.35); e = np.zeros(len(u))
    for k, o in enumerate((0, 0.011, 0.023)): s = int(o * SR); e[s:] += np.exp(-u[:len(u) - s] / (0.005 if k < 2 else 0.09))
    y = bp(rng.standard_normal(len(u)), 900, 3800) * e
    drums.add(t, y, 0.34 * g, 0.08); verb_send.append((t, y * 0.34 * g * 0.35))
def hat(t, g=1.0, open_=False):
    u = tt(0.25 if open_ else 0.06)
    y = hp(rng.standard_normal(len(u)), 7500, 3) * np.exp(-u / (0.11 if open_ else 0.018))
    drums.add(t, y, 0.16 * g, 0.25)
def shaker(t, g=1.0):
    u = tt(0.08); y = bp(rng.standard_normal(len(u)), 4000, 11000) * np.sin(np.pi * np.minimum(1, u / 0.06)) ** 2
    drums.add(t, y, 0.07 * g, -0.3)
def bassn(t, n, d, g=1.0):
    u = tt(d + 0.05); f = hz(n)
    y = np.sin(2 * np.pi * f * u) + 0.22 * np.sin(4 * np.pi * f * u) + 0.08 * np.sin(6 * np.pi * f * u)
    env = np.minimum(1, u / 0.006) * (0.55 + 0.45 * np.exp(-u / 0.12)) * np.clip((d + 0.05 - u) / 0.05, 0, 1)
    bass.add(t, lp(y * env, 900), 0.5 * g)
def pluck(t, n, g=1.0, p=0.0, d=0.9):  # marimba-like
    u = tt(d); f = hz(n)
    y = np.sin(2 * np.pi * f * u) * np.exp(-u / 0.28) + 0.32 * np.sin(2 * np.pi * f * 3.99 * u) * np.exp(-u / 0.035)
    y += 0.12 * np.sin(2 * np.pi * f * 9.8 * u) * np.exp(-u / 0.009)
    y[:24] *= np.linspace(0, 1, 24)
    keys.add(t, y, 0.26 * g, p); verb_send.append((t, np.stack([y, y], 1) * 0.26 * g * 0.5))
def bell(t, n, g=1.0, p=0.0):
    u = tt(2.2); f = hz(n)
    y = sum(a * np.sin(2 * np.pi * f * m * u) * np.exp(-u / tau) for m, a, tau in ((1, 1, 0.9), (2.0, 0.35, 0.5), (2.76, 0.25, 0.3), (5.4, 0.1, 0.12)))
    y[:48] *= np.linspace(0, 1, 48)
    keys.add(t, y, 0.12 * g, p); verb_send.append((t, np.stack([y, y], 1) * 0.12 * g * 0.6))
def chord_pad(t0, t1, notes, g=1.0, cut=(900, 900), att=0.35, rel=0.5):
    d = t1 - t0 + rel; u = tt(d); y = np.zeros(len(u))
    for k, n in enumerate(notes):
        for det in (-0.07, 0.07):
            f = hz(n + det); H = max(1, int(3500 / f))
            ph = 2 * np.pi * f * u + rng.uniform(0, 6.28)
            y += sum(np.sin(h * ph) / h for h in range(1, H + 1)) * 0.5
    y /= len(notes)
    env = np.minimum(1, u / att) * np.clip((d - u) / rel, 0, 1)
    c0, c1 = cut; c = c0 * (c1 / c0) ** np.clip(u / max(t1 - t0, 1e-3), 0, 1)
    # time-varying low-pass: blend two fixed filters
    lo, hi = lp(y, min(c0, c1), 2), lp(y, max(c0, c1), 2)
    w = (np.log(c) - np.log(min(c0, c1))) / max(np.log(max(c0, c1) / min(c0, c1)), 1e-6)
    y = lo * (1 - w) + hi * w
    L = np.roll(y, 0); R = np.roll(y, int(0.011 * SR))
    pad.add(t0, np.stack([L, R], 1) * env[:, None], 0.32 * g)
def riser(t0, d, g=1.0):
    u = tt(d); x = u / d
    y = rng.standard_normal(len(u)); y = hp(y, 600) * x ** 2.4
    y = bp(y, 800, 9000)
    tone = np.sin(2 * np.pi * np.cumsum(220 * 4 ** (x ** 1.6)) / SR) * x ** 3
    fx.add(t0, y * 0.10 * g + tone * 0.05 * g)
def crash(t, g=1.0):
    u = tt(1.8); y = hp(rng.standard_normal(len(u)), 4500, 2) * np.exp(-u / 0.55)
    y[:24] *= np.linspace(0, 1, 24)
    fx.add(t, np.stack([y, np.roll(y, 300)], 1), 0.09 * g); verb_send.append((t, np.stack([y, y], 1) * 0.04 * g))
def swell(t1, d, g=1.0):  # reverse cymbal into t1
    u = tt(d); y = hp(rng.standard_normal(len(u)), 3000) * (u / d) ** 3
    fx.add(t1 - d, np.stack([y, np.roll(y, 200)], 1), 0.07 * g)
def boom(t, g=1.0):
    u = tt(1.2); f = 36 + 30 * np.exp(-u / 0.08)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u / 0.45); y[:96] *= np.linspace(0, 1, 96)
    bass.add(t, y, 0.55 * g)

verb_send = []

# ---------- notes (D dorian) ----------
D2, F2, G2, A2, C3 = 38, 41, 43, 45, 48
A1, G1, Bb1, C2, D1 = 33, 31, 34, 36, 26
Dm9 = [50, 53, 57, 60, 64]          # D3 F3 A3 C4 E4
G13 = [43 + 12, 59, 65, 69, 76 - 12]  # G3 B3 F4 A4 E4
Bbmaj9 = [46, 50, 57, 60, 62 + 2]   # Bb2 D3 A3 C4 E4
Dm69 = [50, 57, 59, 64, 65]         # D3 A3 B3 E4 F4

def groove(bar, beats=4, kick_beats=(0, 1, 2, 3), clap_beats=(1, 3), hats='16', g=1.0, hat_g=1.0, start=0.0):
    for b in kick_beats:
        if start <= b < beats: kick(at(bar, b), g)
    for b in clap_beats:
        if start <= b < beats: clap(at(bar, b), g)
    step = 0.25 if hats == '16' else 0.5
    k = 0
    for i in np.arange(start, beats, step):
        acc = 1.0 if abs(i % 1 - 0.5) < 1e-6 else 0.55 if hats == '16' else 0.6
        if i % 1 == 0 and i in kick_beats: acc = 0.4
        hat(at(bar, i), acc * hat_g * g); k += 1
    for i in np.arange(start + 0.25, beats, 0.5): shaker(at(bar, i), g)

def bass_line(bar, root, g=1.0, beats=4, start=0.0, pat=((0, 0.5, 0), (1.5, 0.25, 0), (2, 0.5, 0), (3, 0.25, 12), (3.5, 0.25, 7))):
    for b, d, iv in pat:
        if start <= b < beats: bassn(at(bar, b), root + iv, d * BEAT * 2 * 0.9, g)

# bar 0 (-0.08 .. 2.16): eyes open, pad swell, pickup plucks
chord_pad(0.22, 2.16, Dm9, 0.9, cut=(350, 1500), att=0.8, rel=0.3)
bassn(0.30, D1 + 12, 1.6, 0.7)
swell(2.16, 0.7, 0.8)
pluck(1.88, 69, 0.7, -0.2); pluck(2.02, 72, 0.75, 0.2)

# bar 1 (2.16 .. 4.40): light groove under his first card; stops on the 3.5 so the blink lands in silence
groove(1, beats=3.5, kick_beats=(0, 2, 2.5), clap_beats=(1, 3), hats='8', g=0.75)
bass_line(1, D2, 0.85, beats=3.5)
chord_pad(2.16, 4.12, Dm9, 0.55, cut=(1200, 1200), att=0.05, rel=0.12)
for b, n in ((0, 74), (0.5, 69), (1.5, 72), (2, 76), (3, 74)): pluck(at(1, b), n, 0.7, 0.15)
swell(4.40, 0.28, 1.0)

# bar 2 (4.40 .. 6.64): the mood montage, one pluck on every cut
crash(4.40, 0.9)
groove(2, hats='16', g=1.0)
for i, n in enumerate((55, 67, 55, 67, 55, 67, 57, 69)): bassn(at(2, i * 0.5), n - 12, 0.22, 1.0)
for i, n in enumerate((67, 71, 74, 77, 76, 74, 71, 69)): pluck(at(2, i * 0.5), n, 0.95, -0.25 + 0.07 * i)
chord_pad(4.40, 6.64, G13, 0.55, cut=(1400, 2200), att=0.02, rel=0.1)

# bar 3 (6.64 .. 8.88): last mood lands, match cut into the site, groove goes under it
kick(6.64, 1.0); crash(6.64, 0.6); pluck(6.64, 74, 1.0); bassn(6.64, D2, 0.4, 1.0)
swell(6.98, 0.3, 0.6)
groove(3, kick_beats=(1, 2, 3), clap_beats=(3,), hats='8', g=0.6, start=1)
bass_line(3, D2, 0.7, start=1)
chord_pad(6.98, 8.88, Dm9, 0.6, cut=(500, 1100), att=0.3, rel=0.1)
for b, n in ((1, 69), (2, 72), (3, 76), (3.5, 74)): pluck(at(3, b), n, 0.5, 0.2)

# bar 4 (8.88 .. 11.12): build to the tap (10.00 = beat 2), silence + riser through the scroll, hit on the ring (10.56)
groove(4, beats=2, kick_beats=(0, 1), clap_beats=(1,), hats='16', g=0.65)
for i in range(4): clap(at(4, 1.5 + i * 0.125), 0.35 + 0.12 * i)
bass_line(4, Bbmaj9[0] - 12, 0.75, beats=2)
chord_pad(8.88, 10.00, Bbmaj9, 0.6, cut=(700, 1600), att=0.05, rel=0.05)
pluck(10.00, 79, 0.8, 0.3)
riser(10.06, 0.50, 1.0)
crash(10.56, 1.0); kick(10.56, 1.1); boom(10.56, 0.8); bassn(10.56, D2, 0.5, 1.0)
for k, n in enumerate((62, 69, 74, 76)): bell(10.56 + 0.03 * k, n, 1.0, -0.3 + 0.2 * k)
chord_pad(10.56, 11.12, Dm9, 0.6, cut=(1800, 1800), att=0.01, rel=0.2)

# bar 5 (11.12 .. 13.36): chorus under "Rouse wakes the human"; full stop on 12.80 for the blink
groove(5, beats=3, hats='16', g=0.9)
bass_line(5, D2, 0.95, beats=2)
bass_line(5, G2 - 12, 0.95, beats=3, start=2, pat=((2, 0.5, 0), (2.5, 0.25, 12)))
chord_pad(11.12, 12.24, Dm9, 0.5, cut=(1200, 1200), att=0.02, rel=0.05)
chord_pad(12.24, 12.80, G13, 0.5, cut=(1200, 1200), att=0.02, rel=0.04)
for b, n in ((0, 74), (0.75, 77), (1, 76), (1.75, 74), (2, 72), (2.5, 71), (2.75, 74)): pluck(at(5, b), n, 0.75, 0.1)
swell(13.36, 0.42, 0.9)

# bar 6 (13.36 .. 15.60): the pokes; plucks land on them (13.36, 13.50, 13.64); build from 15.04
kick(13.36, 1.0); crash(13.36, 0.5)
for t, n in ((13.36, 74), (13.50, 77), (13.64, 81)): pluck(t, n, 0.6, 0.3)
groove(6, beats=3, kick_beats=(0, 1, 2), clap_beats=(1,), hats='8', g=0.8, start=0.5)
bass_line(6, D2, 0.9, beats=3, pat=((0, 0.25, 0), (0.75, 0.25, 12), (1.5, 0.25, 0), (2, 0.25, 3), (2.5, 0.25, 5)))
chord_pad(13.36, 15.04, Dm9, 0.4, cut=(900, 900), att=0.02, rel=0.1)
for b, n in ((1.5, 72), (2, 74), (2.5, 69)): pluck(at(6, b), n, 0.45, -0.2)
for i in range(12): hat(15.04 + i * 0.07, 0.5 + 0.04 * i);
for i in range(6): clap(15.04 + i * 0.14, 0.3 + 0.1 * i)
for i in range(6): bassn(15.04 + i * 0.14, D2 + (0, 2, 3, 5, 7, 9)[i], 0.12, 0.8)
riser(15.04, 0.84, 0.9)

# bar 7 (15.60 .. 17.84): spin hit at 15.88, then dizzy: soft pad that wobbles (bus wobble below), sagging plucks
crash(15.88, 0.9); boom(15.88, 1.0); kick(15.88, 1.0)
chord_pad(16.10, 17.84, Bbmaj9, 0.7, cut=(600, 900), att=0.3, rel=0.2)
for k, (t, n) in enumerate(((16.46, 76), (16.74, 74), (17.02, 72), (17.30, 69))): pluck(t, n, 0.5, (-0.4, 0.4)[k % 2])
kick(16.72, 0.5); kick(17.28, 0.45)
bassn(16.46, Bb1 + 12, 1.2, 0.6)
swell(17.84, 0.5, 0.6)

# bar 8 (17.84 .. 20.08): groove back, roll at 18.40 (beat 1) with a pluck run, END HIT at 18.96 (beat 2)
groove(8, beats=1, kick_beats=(0,), clap_beats=(), hats='8', g=0.7)
bass_line(8, G2 - 12, 0.8, beats=1)
chord_pad(17.84, 18.40, G13, 0.45, cut=(900, 1200), att=0.1, rel=0.05)
for i, n in enumerate((62, 65, 69, 72)): pluck(18.40 + i * 0.14, n, 0.6 + 0.1 * i, -0.3 + 0.2 * i)
kick(18.96, 1.2); crash(18.96, 1.1); boom(18.96, 1.0); bassn(18.96, D2, 1.0, 1.0)
for k, n in enumerate((62, 69, 72, 76, 81)): bell(18.96 + 0.025 * k, n, 0.9, -0.4 + 0.2 * k)
chord_pad(18.96, 20.08, Dm9, 0.55, cut=(2000, 1400), att=0.01, rel=0.1)
groove(8, beats=4, kick_beats=(2, 3), clap_beats=(3,), hats='8', g=0.55, start=2.5)
bass_line(8, D2, 0.7, beats=4, start=3, pat=((3, 0.25, 12), (3.5, 0.25, 7)))
for b, n in ((2.5, 74), (3, 76), (3.5, 77)): pluck(at(8, b), n, 0.5, 0.2)

# bar 9 (20.08 ..): last chord rings out under "Bye for now", wink glint at 20.70 (sfx)
kick(20.08, 0.7); bassn(20.08, D2, 1.1, 0.8)
pluck(20.08, 74, 0.7); pluck(20.22, 81, 0.5, 0.3)
chord_pad(20.08, 21.0, Dm69, 0.6, cut=(1400, 700), att=0.02, rel=0.4)
bell(20.08, 74, 0.6, 0.2)

# ---------- mix ----------
# sidechain: bass and pad duck under each kick
duck = np.ones(N + SR * 3)
for t, g in kicks:
    s = int(round(t * SR)); u = tt(0.22)
    d = 1 - 0.55 * min(1.0, g) * np.exp(-u / 0.07)
    e = min(len(duck), s + len(u)); duck[s:e] = np.minimum(duck[s:e], d[:e - s])
bass.x *= duck[:, None]; pad.x *= (0.35 + 0.65 * duck)[:, None]

# reverb: a short bright room, convolved with a decaying stereo noise
send = Bus()
for t, y in verb_send: send.add(t, y)
ir_t = tt(1.4); irL = rng.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.32); irR = rng.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.32)
irL, irR = lp(irL, 6000), lp(irR, 6000); irL[:int(0.012 * SR)] = 0; irR[:int(0.017 * SR)] = 0
irL /= np.sqrt((irL ** 2).sum()); irR /= np.sqrt((irR ** 2).sum())  # unit energy
wet = np.stack([fftconvolve(send.x[:, 0], irL)[:len(send.x)], fftconvolve(send.x[:, 1], irR)[:len(send.x)]], 1)
wet = hp(wet.T, 250).T * 0.4

mixb = drums.x * 0.9 + bass.x * 1.0 + keys.x * 1.4 + pad.x * 1.1 + fx.x * 1.0 + wet
mixb = mixb[:N]

# dizzy: the whole music wobbles 16.40 .. 17.84 (variable delay, about +-0.6 semitone)
s0, s1 = int(16.40 * SR), int(17.84 * SR); n = s1 - s0
u = np.arange(n) / SR; env = np.sin(np.pi * np.arange(n) / n) ** 0.7
dl = 0.0012 * SR * env * np.sin(2 * np.pi * 4.2 * u)
idx = np.arange(s0, s1) + dl
for c in range(2): mixb[s0:s1, c] = np.interp(idx, np.arange(N), mixb[:, c])

# tail: never cut a sound off at the very end
fo = int(0.25 * SR); mixb[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo))[:, None] ** 2
mixb[:int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))[:, None]

pk = np.abs(mixb).max(); mixb *= 10 ** (-3 / 20) / pk
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(np.round(np.clip(mixb, -1, 1) * 32767).astype('<i2').tobytes())
print(f'music {LEN} s, peak normalised to -3 dBFS (was {20*np.log10(pk):.1f})')
if '--stats' in sys.argv:
    def r(x, a, b): seg = x[int(a * SR):int(b * SR)]; return 20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9)
    secs = [(0, 2.16, 'intro'), (2.16, 4.40, 'card'), (4.40, 6.64, 'montage'), (6.98, 8.88, 'site'), (8.88, 10.0, 'build'), (10.56, 11.12, 'ring'),
            (11.12, 12.8, 'chorus'), (13.36, 15.04, 'poke'), (15.04, 15.88, 'roll'), (16.1, 17.84, 'dizzy'), (18.96, 20.08, 'end'), (20.08, 21.4, 'out')]
    g = 10 ** (-3 / 20) / pk
    print('section      drums   bass   keys    pad     fx    wet  (dB RMS, after the final gain)')
    for a, b, nm in secs:
        print(f'{nm:10s}', *[f'{r(B * g, a, b):6.1f}' for B in (drums.x * .9, bass.x, keys.x * 1.4, pad.x * 1.1, fx.x, np.pad(wet, ((0, len(drums.x) - len(wet)), (0, 0))))])
