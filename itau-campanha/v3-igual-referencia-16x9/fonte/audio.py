import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000; DUR = 20.0; N = int(SR * DUR)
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
for i in range(4): add(stab([62, 66, 69, 74]), i * 0.45, 0.3, -0.2 + 0.13 * i)
add(kick(), 0.0, 0.5); add(whoosh(1.6, True), 0.1, 0.12)
s = 1.75
while s < 12.7:
    bar = int((s - 1.75) // 2) % 4; root, ch = prog[bar]; beat = round((s - 1.75) / B)
    add(kick(), s, 0.75)
    if beat % 2 == 1: add(clap(), s, 0.28, 0.1)
    add(hat(), s + B / 2, 0.1, 0.35); add(hat(0.03), s + B / 4, 0.04, -0.35)
    add(bass(root, 0.22), s, 0.45); add(bass(root + 12 if beat % 4 == 3 else root, 0.2), s + B / 2, 0.3)
    add(stab(ch, 0.18), s + B / 2, 0.18, 0.25 if beat % 2 else -0.25)
    s += B
for k, st in enumerate(np.arange(1.75, 12.7, 2.0)):
    root, ch = prog[k % 4]; add(pad([m - 12 for m in ch], 2.3), st, 0.16)
add(whoosh(0.5, True), 12.4, 0.2)
add(thud(), 13.1, 0.7); add(pad([50, 57, 62, 66, 69], 3.4), 13.1, 0.28)
s = 13.1
while s < 16.4:
    add(hat(), s + B / 2, 0.07, 0.3)
    if round((s - 13.1) / B) % 2 == 0: add(kick(), s, 0.4)
    s += B
for i in range(7): add(tick(), 13.9 + i * 0.2 + (0.35 if i == 6 else 0), 0.12)
add(roll(1.15), 13.15, 0.16, -0.6); add(ding(91, 1.5), 14.3, 0.05, -0.6)
add(whoosh(0.4, False), 16.3, 0.16)
add(pad([43, 55, 62, 67, 71, 74], 3.4), 16.6, 0.32)
add(ding(86, 2.5), 16.7, 0.08); add(ding(93, 2.5), 16.9, 0.05)
add(whoosh(0.6, True), 18.3, 0.12); add(thud(), 18.85, 0.6); add(pop(), 19.0, 0.1)
for c in (1.7, 4.5, 12.75): add(whoosh(0.45), c - 0.2, 0.26)
for c in (1.75, 4.75, 7.6, 10.25): add(whoosh(0.35), c, 0.07, 0.3)
for c in (2.3, 2.5, 5.45, 7.95, 10.55, 11.15): add(pop(), c, 0.14, rng.uniform(-.5, .5))

# reverb curto + master
ir = rng.standard_normal(int(1.2 * SR)) * np.exp(-tt(1.2) * 5); ir = filt(ir, 'low', 5000)
wl = signal.fftconvolve(L, ir)[:N]; wr = signal.fftconvolve(R, ir[::-1].copy())[:N]
m = max(abs(L).max(), abs(R).max())
out = np.stack([L / m + 0.15 * wl / abs(wl).max(), R / m + 0.15 * wr / abs(wr).max()], 1)
fade = np.ones(N); fi = int(1.5 * SR); fade[-fi:] = np.linspace(1, 0, fi) ** 2
out = np.tanh(out * fade[:, None] * 1.4); out = out / abs(out).max() * 0.9
wavfile.write('trilha.wav', SR, (out * 32767).astype(np.int16)); print('ok')
