"""Trilha original + efeitos sincronizados às palavras da narração (tudo sintetizado, sem samples de terceiros).
Uso: python trilha.py narracao.wav saida.wav [com-musica]
Por padrão sai só voz + efeitos (sem música).
"""
import sys, wave, subprocess, numpy as np

SR = 48000
DUR = 40.5
N = int(SR * DUR)
rng = np.random.default_rng(7)

def env(n, a, d):
    x = np.arange(n) / SR
    return np.minimum(1, x / max(a, 1e-4)) * np.exp(-x / d)

def lp(x, fc):  # passa-baixa de 1 polo
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x):
        s = (1 - a) * v + a * s; y[i] = s
    return y

def lp_fast(x, fc):
    # aproximação vetorizada: média móvel em cascata
    k = max(1, int(SR / (fc * 2.2)))
    c = np.ones(k) / k
    return np.convolve(np.convolve(x, c, 'same'), c, 'same')

def hp_fast(x, fc):
    return x - lp_fast(x, fc)

def add(buf, sig, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i + len(sig) <= 0: return
    s = sig[: N - i] if i >= 0 else sig[-i: N - i]
    i = max(i, 0)
    buf[0, i:i + len(s)] += s * g * np.sqrt((1 - pan) / 2) * 1.4142
    buf[1, i:i + len(s)] += s * g * np.sqrt((1 + pan) / 2) * 1.4142

def nota(m): return 440 * 2 ** ((m - 69) / 12)

def saw(f, n, det=0.0):
    t = np.arange(n) / SR
    return sum(2 * ((t * f * (1 + d) + ph) % 1) - 1 for d, ph in [(-det, 0.1), (0, 0.5), (det, 0.8)]) / 3

# ---------------- instrumentos ----------------
def kick():
    n = int(.45 * SR); t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7.5) + 0.25 * np.sin(ph * 2) * np.exp(-t * 30)

def clap():
    n = int(.3 * SR); x = rng.standard_normal(n)
    x = hp_fast(lp_fast(x, 4000), 900)
    e = np.zeros(n)
    for k, o in enumerate([0, .011, .022]):
        i = int(o * SR); e[i:] += np.exp(-np.arange(n - i) / SR * (60 if k < 2 else 16))
    return x * e * 0.9

def hat(open_=False):
    n = int((.18 if open_ else .05) * SR); x = hp_fast(rng.standard_normal(n), 7000)
    return x * np.exp(-np.arange(n) / SR * (22 if open_ else 90)) * 0.5

def pluck(f, dur=.22):
    n = int(dur * SR); t = np.arange(n) / SR
    x = saw(f, n, .004) * np.exp(-t * 14)
    return lp_fast(x, 3500) * 0.6

def baixo(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + .35 * saw(f, n, .002)
    return lp_fast(x, 600) * np.minimum(1, t / .005) * np.exp(-t * 5)

def pad(fs, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(saw(f, n, .006) for f in fs) / len(fs)
    x = lp_fast(x, 1400)
    a = np.minimum(1, t / .25) * np.minimum(1, (dur - t) / .3)
    return x * a

def whoosh(dur=.45, up=False):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    # varredura de filtro: média de 3 bandas com envelope
    k = t / dur
    lo, hi = lp_fast(x, 600), lp_fast(x, 3500)
    mixk = k if up else (1 - k)
    y = lo * (1 - mixk) + hi * mixk
    e = np.sin(np.pi * np.clip(k, 0, 1)) ** 1.6
    return hp_fast(y, 150) * e * 0.9

def popo(f=900, dur=.09):
    n = int(dur * SR); t = np.arange(n) / SR
    fr = f * (1 + 1.2 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 38)

def tique():
    n = int(.025 * SR); t = np.arange(n) / SR
    return hp_fast(rng.standard_normal(n), 3000) * np.exp(-t * 220) * .5 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 300) * .3

def sino(f=1318.5, dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * d) for m, a, d in [(1, 1, 3), (2.01, .4, 5), (3.02, .2, 8), (4.1, .1, 11)])
    return x * np.minimum(1, t / .003) * .5

def brilho(dur=.6):
    n = int(dur * SR); out = np.zeros(n)
    for i, f in enumerate([2093, 2637, 3136, 3951, 4186]):
        s = sino(f, dur - i * .06) * .25; o = int(i * .06 * SR); out[o:o + len(s)] += s
    return out

def riser(dur=.6):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 200 + 1400 * (t / dur) ** 2
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 + hp_fast(rng.standard_normal(n), 2000) * .4
    return x * (t / dur) ** 2

def impacto():
    n = int(1.4 * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t * 18)) / SR) * np.exp(-t * 3)
    nz = lp_fast(rng.standard_normal(n), 1800) * np.exp(-t * 9)
    return sub * .9 + nz * .5

# ---------------- música (leve, estilo keynote) ----------------
BPM = 116; BEAT = 60 / BPM; BAR = 4 * BEAT
mus = np.zeros((2, N))
# progressão Ré – Lá – Si m – Sol (luminosa)
CH = [(50, [62, 66, 69, 74]), (45, [61, 64, 69, 73]), (47, [62, 66, 71, 74]), (43, [62, 67, 71, 74])]
ENTRA = 3.42       # bateria entra no "Então você chegou"
PRETO = (4.62, 5.6) # pausa no corte para o preto ("lugar certo")
QUEBRA = (15.6, 17.4)  # "ainda mais... tranquila": só pad
FIM = 30.5
for b in range(int(DUR / BAR) + 2):
    tb = b * BAR
    raiz, acorde = CH[b % 4]
    add(mus, pad([nota(m) for m in acorde], BAR + .3), tb, .2, -.2)
    for k in range(16):
        tt = tb + k * BEAT / 4
        if tt > FIM: continue
        if k % 2 and tt < ENTRA: continue
        m = acorde[[0, 2, 3, 1, 2, 3, 1, 2][k % 8]] + 12
        add(mus, pluck(nota(m), .18), tt, .09, (-.5 if k % 2 else .5))
    for k in range(4):
        tt = tb + k * BEAT
        if tt < ENTRA - .01 or tt > FIM - .2: continue
        if PRETO[0] <= tt < PRETO[1] or QUEBRA[0] <= tt < QUEBRA[1]: continue
        add(mus, kick(), tt, .7)
        add(mus, baixo(nota(raiz - 12), BEAT * .9), tt, .4)
        if k in (1, 3): add(mus, clap(), tt, .3, .1)
        add(mus, hat(), tt + BEAT / 2, .25, .3)
sc = np.ones(N)
for b in np.arange(ENTRA, FIM, BEAT):
    i = int(b * SR); n = int(.2 * SR)
    sc[i:i + n] = np.minimum(sc[i:i + n], .5 + .5 * (np.arange(n) / n) ** .7)
mus *= sc
for a0, b0 in [PRETO, QUEBRA]:
    a, bq = int(a0 * SR), int(b0 * SR)
    for ch in range(2): mus[ch, a:bq] = lp_fast(mus[ch, a:bq], 600) * 1.3
fade = np.ones(N); fs = int(28.3 * SR); fade[fs:] = np.linspace(1, 0, N - fs) ** 1.5
mus *= fade

# ---------------- efeitos (marcas das palavras) ----------------
fx = np.zeros((2, N))
import json, os
WARP = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'warp.json')))
def O(t):  # tempo da animação base -> tempo do vídeo
    for (a0, b0), (a1, b1) in zip(WARP, WARP[1:]):
        if t <= b1 and b1 > b0: return a0 + (a1 - a0) * (t - b0) / (b1 - b0)
    return WARP[-1][0]
def addf(sig, t, g=1.0, pan=0.0):
    if 23.5 < t < 26.0: return  # trecho do direct removido
    add(fx, sig, O(t), g, pan)
for t, d, up, p in [(1.42, .35, True, 0), (3.2, .3, False, 0), (5.45, .3, False, 0), (7.5, .35, False, 0), (8.36, .35, False, .5),
                    (9.0, .35, False, .5), (9.6, .35, False, .5), (10.5, .3, False, 0), (11.6, .4, True, 0), (13.2, .3, False, 0),
                    (14.86, .3, False, 0), (17.25, .3, False, 0), (20.88, .3, False, 0), (23.4, .3, False, 0), (24.6, .35, True, .3),
                    (25.86, .3, False, 0), (27.72, .4, True, 0)]:
    addf(whoosh(d, up), t, .45, p)
for w in [.0, .16, .74, .88]: addf(tique(), w, .14)
addf(popo(700, .14), 1.6, .45)
addf(popo(900, .1), 2.64, .45); addf(sino(1318.5, 1.0), 2.66, .14)
for i in range(6): addf(popo(800 + i * 60, .07), 2.2 + i * .06, .18, (i % 3 - 1) * .5)
for w in [3.46, 3.78, 4.12, 4.46]: addf(tique(), w, .12)
addf(impacto(), 4.62, .45)
addf(tique(), 5.7, .12); addf(tique(), 5.94, .12)
addf(riser(.5), 5.85, .3); addf(brilho(.8), 6.36, .35, .2)
for t in [8.0, 8.7, 9.4]: addf(popo(620, .1), t, .35)
for i in range(5): addf(tique(), 11.6 + i * .08, .14, (i % 2) * .6 - .3)
addf(popo(560, .14), 12.3, .4)
for i in range(5): addf(tique(), 13.32 + i * .06, .1)
addf(popo(450, .16), 14.45, .5); addf(sino(1567.98, 1.2), 14.5, .2)
addf(riser(.6), 16.05, .3); addf(impacto(), 16.64, .4); addf(popo(500, .16), 17.0, .35)
for t in [18.32, 19.34, 19.99, 20.71]: addf(popo(1000, .08), t, .4)
for t, f in [(21.1, 660), (21.98, 740), (22.62, 880)]: addf(popo(f, .12), t, .45)
addf(popo(600, .12), 23.56, .4); addf(tique(), 24.26, .35); addf(popo(1200, .06), 24.28, .3)
addf(tique(), 26.14, .12); addf(tique(), 26.66, .12); addf(tique(), 26.92, .12); addf(tique(), 27.18, .12)
addf(impacto(), 27.92, .5); addf(sino(1174.66, 2.0), 27.95, .25); addf(brilho(.9), 28.55, .35)

# ---------------- voz ----------------
def ler(f):
    a = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(a, np.float32).astype(np.float64)
v = ler(sys.argv[1]); voz = np.zeros(N); voz[:min(N, len(v))] = v[:N]
voz = voz + 0.18 * lp_fast(voz, 250) + 0.12 * hp_fast(voz, 3500)
voz /= (np.max(np.abs(voz)) or 1)
voz = np.tanh(voz * 1.15) / np.tanh(1.15)
rv = np.zeros(N)
for d, g in [(.019, .16), (.029, .13), (.043, .1), (.061, .08), (.083, .06), (.11, .04), (.15, .025)]:
    i = int(d * SR); rv[i:] += voz[:-i] * g
voz = voz + lp_fast(rv, 3500) * .5
voz /= np.max(np.abs(voz))
envv = lp_fast(np.abs(voz), 8)
duck = 1 - .6 * np.clip(envv / (envv.max() * .25), 0, 1)
SEM = not (len(sys.argv) > 3 and sys.argv[3] == 'com-musica')
SO_VOZ = len(sys.argv) > 3 and sys.argv[3] == 'so-voz'
mix = (0 if SEM else 1) * mus * duck * .5 + (0 if SO_VOZ else 1) * fx * .55 + np.vstack([voz, voz]) * .9
if len(sys.argv) > 3 and sys.argv[3] == 'so-fx': mix = fx * .55 + 1e-9
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix /= np.max(np.abs(mix)) / .95
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix.T * 32767).astype(np.int16).tobytes())
print('ok', sys.argv[2])
