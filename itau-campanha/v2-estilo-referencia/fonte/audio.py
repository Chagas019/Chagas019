import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000; DUR = 19.0; N = int(SR * DUR)
rng = np.random.default_rng(3)
L = np.zeros(N); R = np.zeros(N)
def add(x, start, g=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N: return
    x = x[:N - i]; l = np.cos((pan + 1) * np.pi / 4) * 1.414; r = np.sin((pan + 1) * np.pi / 4) * 1.414
    L[i:i + len(x)] += x * g * l; R[i:i + len(x)] += x * g * r
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, kind, f, o=2):
    b, a = signal.butter(o, np.array(f) / (SR / 2), kind); return signal.lfilter(b, a, x)
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a, r):
    e = np.ones(n); ai, ri = int(a * SR), int(r * SR)
    if ai: e[:ai] = np.linspace(0, 1, ai)
    if ri: e[-ri:] *= np.linspace(1, 0, ri) ** 2
    return e

def kick():
    t = tt(0.4); f = 48 + 120 * np.exp(-t * 40); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8)
def clap():
    t = tt(0.25); x = filt(rng.standard_normal(len(t)), 'band', [900, 4000])
    e = sum(np.exp(-np.maximum(0, t - d) * 60) * (t >= d) for d in (0, .01, .02)) / 3 * np.exp(-t * 12)
    return x * e
def hat(d=0.05): t = tt(d); return filt(rng.standard_normal(len(t)), 'high', 8000) * np.exp(-t * 70)
def bass(m, d):
    t = tt(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t) + 0.35 * signal.sawtooth(2 * np.pi * f * t)
    return filt(x, 'low', 600) * env(len(t), 0.005, 0.06)
def stab(ms, d=0.22):
    t = tt(d); x = sum(signal.sawtooth(2 * np.pi * hz(m) * t * (1 + dt)) for m in ms for dt in (-0.003, 0.003))
    return filt(x / (2 * len(ms)), 'low', 3200) * np.exp(-t * 9) * env(len(t), 0.004, 0.03)
def pad(ms, d):
    t = tt(d); x = sum(np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(4 * np.pi * hz(m) * t) for m in ms)
    return x / len(ms) * env(len(t), 0.4, 1.2)
def whoosh(d=0.45, up=True):
    t = tt(d); x = rng.standard_normal(len(t)); out = np.zeros_like(x); seg = 1024
    for i in range(0, len(x), seg):
        k = i / len(x); fc = (400 + 7000 * k) if up else (7000 - 6000 * k)
        out[i:i + seg] = filt(x[max(0, i - 2048):i + seg], 'band', [fc * .6, min(fc * 1.5, 20000)])[-len(out[i:i + seg]):]
    return out * np.sin(np.pi * t / d) ** 2
def pop():
    t = tt(0.12); f = 900 * np.exp(-t * 18) + 500; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 35)
def tick(): t = tt(0.03); return filt(rng.standard_normal(len(t)), 'band', [2500, 6000]) * np.exp(-t * 200)
def ding(m=88, d=2.0):
    t = tt(d); return sum(a * np.sin(2 * np.pi * hz(m) * r * t) * np.exp(-t * k) for r, a, k in [(1, 1, 2), (2.76, .4, 4), (5.4, .2, 7)])
def thud():
    t = tt(0.5); f = 40 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + filt(rng.standard_normal(len(t)), 'low', 900) * np.exp(-t * 30) * 0.6
def roll(d):
    t = tt(d); x = filt(rng.standard_normal(len(t)), 'band', [2000, 7000])
    am = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (14 - 8 * t / d) * t)); return x * am * np.exp(-t * 0.6) * 0.5

# progressão D – A – Bm – G (1 compasso = 2 s)
prog = [(50, [62, 66, 69]), (45, [61, 64, 69]), (47, [62, 66, 71]), (43, [62, 67, 71])]
B = 0.5
# introdução (cena 1): stabs + riser
for i in range(5):
    add(stab([62, 66, 69, 74]), i * B, 0.35, -0.2 + 0.1 * i)
add(kick(), 0.0, 0.5)
add(whoosh(2.2, True), 0.1, 0.12)
# groove principal 2.3 → 12.0
s = 2.5
while s < 12.0:
    bar = int((s - 2.5) // 2) % 4; root, ch = prog[bar]; beat = round((s - 2.5) / B)
    add(kick(), s, 0.85)
    if beat % 2 == 1: add(clap(), s, 0.35, 0.1)
    add(hat(), s + B / 2, 0.12, 0.35); add(hat(0.03), s + B / 4, 0.05, -0.35)
    add(bass(root, 0.22), s, 0.5); add(bass(root + 12 if beat % 4 == 3 else root, 0.2), s + B / 2, 0.35)
    add(stab(ch, 0.18), s + B / 2, 0.22, 0.25 if beat % 2 else -0.25)
    s += B
# pads de sustentação
for k, st in enumerate(np.arange(2.5, 12.0, 2.0)):
    root, ch = prog[k % 4]; add(pad([m - 12 for m in ch], 2.3), st, 0.18)
# virada (cena 6) + final
add(whoosh(0.5, True), 11.6, 0.22)
add(thud(), 12.45, 0.9); add(pad([50, 57, 62, 66, 69], 3.0), 12.45, 0.3)
s = 12.45
while s < 15.3:
    add(hat(), s + B / 2, 0.08, 0.3)
    if round((s - 12.45) / B) % 2 == 0: add(kick(), s, 0.45)
    s += B
for i, c in enumerate(np.linspace(13.2, 14.4, 40)):
    add(tick(), c, 0.05, rng.uniform(-.4, .4))
add(roll(1.3), 13.0, 0.18, -0.4); add(ding(91, 1.5), 14.3, 0.06, -0.4)
add(whoosh(0.4, False), 15.2, 0.18)
add(pad([43, 55, 62, 67, 71, 74], 3.6), 15.5, 0.35)  # G maj final
add(ding(86, 2.5), 15.75, 0.09); add(ding(93, 2.5), 15.95, 0.06)
add(whoosh(0.5, False), 16.0, 0.1); add(thud(), 16.55, 0.9)
add(pop(), 16.9, 0.15); add(pop(), 16.7, 0.12, -0.4)
# transições e UI
for c in (2.3, 4.9, 12.05): add(whoosh(0.45), c - 0.2, 0.3)
for c in (2.55, 5.15, 7.45, 9.85): add(whoosh(0.35), c, 0.08, 0.3)
for c in (3.0, 3.2, 5.65, 6.0, 7.9, 8.2, 8.5, 10.25, 10.55, 10.85): add(pop(), c, 0.16, rng.uniform(-.5, .5))

# reverb curto + master
ir = rng.standard_normal(int(1.2 * SR)) * np.exp(-tt(1.2) * 5); ir = filt(ir, 'low', 5000)
wl = signal.fftconvolve(L, ir)[:N]; wr = signal.fftconvolve(R, ir[::-1].copy())[:N]
m = max(abs(L).max(), abs(R).max())
out = np.stack([L / m + 0.15 * wl / abs(wl).max(), R / m + 0.15 * wr / abs(wr).max()], 1)
fade = np.ones(N); fi = int(1.5 * SR); fade[-fi:] = np.linspace(1, 0, fi) ** 2
out = np.tanh(out * fade[:, None] * 1.4); out = out / abs(out).max() * 0.9
wavfile.write('trilha.wav', SR, (out * 32767).astype(np.int16)); print('ok')
