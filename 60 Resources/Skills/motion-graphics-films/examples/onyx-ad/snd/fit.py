# Fit the generated track (gen.wav, 107.6 bpm, groove stops at 18.38 s) to the film: tempo to 107.14 bpm, start at 0.505 s
# so its stop lands on the end word (18.96), mutes in the two blinks, the dizzy wobble, end at 21.4 s, loudness -17.5 LUFS.
import numpy as np, wave, subprocess, re
SR = 48000; LEN = 21.4; N = int(LEN * SR)
subprocess.run(['sox', 'gen.wav', '-r', '48000', 'gen_s.wav', 'speed', f'{107.142857/107.60:.6f}', 'rate', '-v', '48000'], check=True)
with wave.open('gen_s.wav') as w: m = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2) / 32768
off = int(0.505 * SR); x = np.zeros((N, 2)); k = min(len(m), N - off); x[off:off + k] = m[:k]
def ramp(a, b, g, r=0.012):  # gain g between a and b, r s ramps
    t = np.arange(N) / SR; e = np.clip(np.minimum((t - a) / r + 1, (b - t) / r + 1), 0, 1)
    return 1 - (1 - g) * e
x *= (ramp(4.30, 4.40, 0.0) * ramp(12.80, 13.08, 0.0))[:, None]
s0, s1 = int(16.40 * SR), int(17.84 * SR); n = s1 - s0; u = np.arange(n) / SR
env = np.sin(np.pi * np.arange(n) / n) ** 0.7; dl = 0.0012 * SR * env * np.sin(2 * np.pi * 4.2 * u)
for c in range(2): x[s0:s1, c] = np.interp(np.arange(s0, s1) + dl, np.arange(N), x[:, c])
fo = int(0.25 * SR); x[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo))[:, None] ** 2
def wr(p, y):
    with wave.open(p, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.round(np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())
wr('fit_raw.wav', x / max(1, np.abs(x).max()))
r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', 'fit_raw.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True)
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)[-1]); y = x * 10 ** ((-17.5 - I) / 20)
print(f'music in {I:.1f} LUFS -> -17.5, peak {20*np.log10(np.abs(y).max()):.1f} dBFS'); wr('music_fit.wav', y)
