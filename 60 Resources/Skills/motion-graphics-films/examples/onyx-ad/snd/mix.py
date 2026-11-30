# Music + effects -> premaster (music ducked 3.5 dB while Onyx types), then two-pass loudnorm to -16 LUFS / -1.5 dBTP.
# usage: python3 mix.py cues.json music.wav sfx.wav out.wav [--music-db -3] [--sfx-db 0]
import sys, json, wave, subprocess, re, argparse
import numpy as np
SR = 48000
a = argparse.ArgumentParser(); [a.add_argument(k) for k in ('cues', 'music', 'sfx', 'out')]
a.add_argument('--music-db', type=float, default=-3); a.add_argument('--lufs', type=float, default=-16); a.add_argument('--sfx-db', type=float, default=0); A = a.parse_args()
def rd(p):
    with wave.open(p) as w: return np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2) / 32768
C = json.load(open(A.cues)); n = int(round(C['len'] * SR))
m, s = rd(A.music)[:n], rd(A.sfx)[:n]
m = np.pad(m, ((0, n - len(m)), (0, 0))); s = np.pad(s, ((0, n - len(s)), (0, 0)))
duck = np.zeros(n)
for e in C['sfx']:
    if e['name'] != 'type': continue
    a0, a1 = int(e['t'] * SR), int((e['t'] + e['d']) * SR); duck[max(0, a0 - 4800):min(n, a1 + 4800)] = 1
k = np.hanning(9601); k /= k.sum(); duck = np.convolve(duck, k, 'same')
g = 10 ** ((A.music_db - 3.5 * duck) / 20)
x = m * g[:, None] + s * 10 ** (A.sfx_db / 20)
def write(p, y):
    with wave.open(p, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.round(np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())
def loud(p):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True)
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)[-1]); tp = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r.stderr)[-1]); return I, tp
def limit(y, ceil_db):  # look-ahead limiter: gain per 2.5 ms block, smoothed over 10 ms on both sides, never above the ceiling
    c = 10 ** (ceil_db / 20); B = 120; n = len(y); m = -(-n // B)
    env = np.pad(np.abs(y).max(1), (0, m * B - n)).reshape(m, B).max(1)
    g = np.minimum(1, c / np.maximum(env, 1e-12))
    for _ in range(4): g = np.minimum(g, np.minimum(np.r_[g[1:], 1], np.r_[1, g[:-1]]))
    rel = np.copy(g)
    for i in range(1, m): rel[i] = min(g[i], rel[i - 1] + (1 - rel[i - 1]) * 0.02)   # slow release, about 125 ms
    g = np.interp(np.arange(n), np.arange(m) * B + B / 2, rel)
    return np.clip(y * g[:, None], -c, c)
tmp = A.out.replace('.wav', '-pre.wav'); write(tmp, x / max(1, np.abs(x).max())); I0, tp0 = loud(tmp)
y = x * 10 ** ((A.lufs - I0) / 20)
for it in range(3):
    z = limit(y, -2.6); write(A.out, z); I, tp = loud(A.out)
    print(f'pass {it + 1}: {I:.2f} LUFS, true peak {tp:.2f} dBFS')
    if abs(I - A.lufs) < 0.15 and tp <= -1.5: break
    y = y * 10 ** ((A.lufs - I) / 20)
print(f'premaster {I0:.2f} LUFS / TP {tp0:.2f}  ->  {I:.2f} LUFS / TP {tp:.2f}')
