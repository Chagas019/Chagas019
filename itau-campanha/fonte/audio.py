import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000; DUR = 18.0; N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(7)
L = np.zeros(N); Rch = np.zeros(N)

def add(x, start, gain=1.0, pan=0.0):
    i = int(start * SR); x = x[: max(0, N - i)]
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(x)] += x * gain * l * 1.414; Rch[i:i + len(x)] += x * gain * r * 1.414

def hz(n): return 440.0 * 2 ** ((n - 69) / 12)
def lp(x, fc, order=2): b, a = signal.butter(order, min(fc, SR / 2 - 100) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, fc, order=2): b, a = signal.butter(order, fc / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, lo, hi): b, a = signal.butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def env(n, a, r):
    e = np.ones(n); ai = int(a * SR); ri = int(r * SR)
    if ai: e[:ai] = np.linspace(0, 1, ai) ** 2
    if ri: e[-ri:] *= np.linspace(1, 0, ri) ** 1.5
    return e

# ---- pads (acordes) ----
def pad(notes, dur, cutoff, att=0.8, rel=0.8):
    n = int(dur * SR); tt = np.arange(n) / SR; out = np.zeros(n)
    for m in notes:
        for d in (-0.08, 0, 0.08):
            f = hz(m) * 2 ** (d / 12)
            out += signal.sawtooth(2 * np.pi * f * tt + rng.uniform(0, 6.28)) * 0.33
    out = lp(out, cutoff, 2) / len(notes)
    return out * env(n, att, rel)

chords = [  # (início, duração, notas, cutoff)
    (0.0, 3.4, [38, 45, 50], 500),               # drone Ré
    (2.9, 4.4, [50, 53, 57, 60, 64], 1400),      # Dm9
    (6.9, 3.9, [46, 50, 53, 57, 62], 1800),      # Bbmaj7
    (10.4, 4.3, [43, 50, 53, 58, 62], 2300),     # Gm7 → tensão
    (14.4, 3.6, [41, 48, 53, 57, 60, 67], 2600), # Fadd9 (resolução luminosa)
]
for s, d, notes, c in chords:
    p = pad(notes, d, c, att=1.2 if s == 0 else 0.35, rel=0.9 if s < 14 else 1.4)
    add(p, s, 0.22, -0.25); add(np.roll(p, 900), s, 0.22, 0.25)

# ---- sub + impactos nos cortes ----
def hit(big=1.0):
    n = int(2.2 * SR); tt = np.arange(n) / SR
    f = 32 + 70 * np.exp(-tt * 9)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 1.6)
    noise = lp(rng.standard_normal(n), 3000) * np.exp(-tt * 18) * 0.5
    return (boom + noise) * big
for c, g in [(3.0, 0.8), (7.0, 0.55), (10.5, 0.9), (14.5, 1.0)]:
    add(hit(), c, g)

# ---- risers antes dos cortes ----
def riser(d):
    n = int(d * SR); tt = np.arange(n) / SR
    x = rng.standard_normal(n)
    out = np.zeros(n); seg = 2048
    for i in range(0, n, seg):
        k = i / n; fc = 300 + 9000 * k ** 2
        out[i:i + seg] = bp(x[max(0, i - 4096):i + seg], fc * 0.7, min(fc * 1.3, 20000))[-len(out[i:i + seg]):]
    return out * (tt / d) ** 2.2
for c, d, g in [(3.0, 1.6, 0.25), (7.0, 0.9, 0.16), (10.5, 1.4, 0.25), (14.5, 2.0, 0.3)]:
    add(riser(d), c - d, g, -0.3); add(riser(d), c - d, g, 0.3)

# ---- batida (120 bpm) ----
def kick():
    n = int(0.45 * SR); tt = np.arange(n) / SR
    f = 45 + 110 * np.exp(-tt * 35)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 7)
def hat(open_=False):
    n = int((0.22 if open_ else 0.06) * SR); tt = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7000) * np.exp(-tt * (14 if open_ else 60))
b = 3.0
while b < 14.4:
    g = 0.35 if b < 7 else 0.6
    if b < 7 and (b - 3) % 1.0 != 0: g = 0
    if 10.0 <= b < 10.5: g = 0
    if g: add(kick(), b, g)
    if b >= 7 and not (10.0 <= b < 10.5): add(hat(), b + 0.25, 0.09, 0.4)
    if b >= 10.5: add(hat(), b + 0.125, 0.05, -0.4); add(hat(True), b + 0.25, 0.05, 0.4)
    b += 0.5

# ---- arpejo (cenas 3 e 4) ----
def pluck(f, d=0.35):
    n = int(d * SR); tt = np.arange(n) / SR
    x = (signal.sawtooth(2 * np.pi * f * tt, 0.5) * 0.6 + np.sin(2 * np.pi * f * 2 * tt) * 0.3)
    return lp(x, 4000) * np.exp(-tt * 9) * env(n, 0.003, 0.02)
arp3 = [62, 65, 69, 74, 69, 65]; arp4 = [62, 67, 70, 74, 79, 74, 70, 67]
s = 7.0; i = 0
while s < 14.3:
    seq = arp3 if s < 10.5 else arp4
    if not (10.1 <= s < 10.5):
        add(pluck(hz(seq[i % len(seq)])), s, 0.10 if s < 10.5 else 0.12, 0.5 if i % 2 else -0.5)
    s += 0.25 if s < 10.5 else 0.125; i += 1

# ---- whooshes dos textos ----
def whoosh(d=0.7):
    n = int(d * SR); tt = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 800, 6000)
    return x * np.sin(np.pi * tt / d) ** 3
for c in [0.8, 4.0, 7.4, 8.45, 11.1, 15.6]:
    add(whoosh(), c - 0.15, 0.06, rng.uniform(-0.5, 0.5))

# ---- assinatura sonora (logo) ----
def bell(f, d=3.0):
    n = int(d * SR); tt = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * r * tt) * a * np.exp(-tt * k) for r, a, k in [(1, 1, 1.6), (2.0, .5, 2.4), (3.01, .3, 3.5), (4.2, .15, 5)])
    return x * env(n, 0.004, 0.4)
add(bell(hz(81)), 14.55, 0.1, -0.2); add(bell(hz(84)), 14.8, 0.08, 0.2); add(bell(hz(88)), 15.05, 0.07, 0)
add(bell(hz(77), 2.6), 15.9, 0.06, 0.3)  # brilho que acompanha o reflexo no logo

# ---- reverb (convolução) ----
ir_n = int(2.4 * SR); irt = np.arange(ir_n) / SR
irL = rng.standard_normal(ir_n) * np.exp(-irt * 2.6); irR = rng.standard_normal(ir_n) * np.exp(-irt * 2.6)
irL = lp(irL, 6000); irR = lp(irR, 6000)
wetL = signal.fftconvolve(L, irL)[:N]; wetR = signal.fftconvolve(Rch, irR)[:N]
wetL /= np.max(np.abs(wetL)) + 1e-9; wetR /= np.max(np.abs(wetR)) + 1e-9
dryM = max(np.max(np.abs(L)), np.max(np.abs(Rch)))
outL = L / dryM + wetL * 0.28; outR = Rch / dryM + wetR * 0.28
fade = np.ones(N); fi = int(1.2 * SR); fade[-fi:] = np.linspace(1, 0, fi) ** 2
fade[: int(0.05 * SR)] = np.linspace(0, 1, int(0.05 * SR))
out = np.stack([outL, outR], 1) * fade[:, None]
out = np.tanh(out * 1.3)
out /= np.max(np.abs(out)); out *= 0.89
wavfile.write('trilha.wav', SR, (out * 32767).astype(np.int16))
print('ok', out.shape)
