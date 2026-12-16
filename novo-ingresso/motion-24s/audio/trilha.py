"""Trilha original + efeitos sincronizados com o motion (tudo sintetizado aqui, sem samples de terceiros).
Uso: python trilha.py <pasta_com_k0..k3.wav> <saida.wav> [sem-musica]
"""
import sys, wave, subprocess, numpy as np

SR = 48000
DUR = 33.0
N = int(SR * DUR)
rng = np.random.default_rng(7)

# mesmo mapeamento de tempo do index.html (tempo da referência -> tempo do vídeo)
ANC = [(0, 0), (6.56, 8.6), (12.5, 17.4), (17.04, 23.6), (21.02, 28.8), (24, 33)]
def W(t):  # referência -> vídeo
    for (a0, b0), (a1, b1) in zip(ANC, ANC[1:]):
        if t <= a1:
            return b0 + (b1 - b0) * (t - a0) / (a1 - a0)
    return DUR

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

# ---------------- música ----------------
BPM = 123; BEAT = 60 / BPM; BAR = 4 * BEAT
mus = np.zeros((2, N))
# progressão: Fá – Dó – Sol – Lám (alegre, "corporativo")
CH = [(53, [65, 69, 72, 77]), (48, [64, 67, 72, 76]), (55, [62, 67, 71, 74]), (57, [64, 69, 72, 76])]
t0 = W(0.9)  # bateria entra com as pílulas
fim_bat = W(20.7)
quebra = (W(13.85), W(15.2))
for b in range(int(DUR / BAR) + 2):
    tb = b * BAR
    raiz, acorde = CH[b % 4]
    add(mus, pad([nota(m) for m in acorde], BAR + .3), tb, .22, -.2)
    add(mus, pad([nota(m + 12) for m in acorde[:2]], BAR + .3), tb, .07, .4)
    for k in range(8):
        tt = tb + k * BEAT / 2
        if tt < t0 - .01 or tt > fim_bat + .3: continue
        add(mus, baixo(nota(raiz - 12), BEAT / 2 * .9), tt, .55)
    for k in range(16):  # arpejo
        tt = tb + k * BEAT / 4
        if tt < W(0.3): continue
        m = acorde[[0, 1, 2, 3, 2, 1, 3, 2][k % 8]] + 12
        add(mus, pluck(nota(m)), tt, .10 if tt < fim_bat else .07, (-.5 if k % 2 else .5))
    for k in range(4):
        tt = tb + k * BEAT
        if tt < t0 - .01 or tt > fim_bat: continue
        if quebra[0] <= tt < quebra[1]: continue
        add(mus, kick(), tt, .95)
        if k in (1, 3): add(mus, clap(), tt, .45, .1)
        add(mus, hat(), tt + BEAT / 2, .35, .3)
        add(mus, hat(), tt + BEAT / 4 * 3, .18, -.3)
        if k == 3 and b % 2 == 1: add(mus, hat(True), tt + BEAT / 2, .25, .2)
# sidechain simples: abaixa pad/arpejo a cada batida
sc = np.ones(N)
for b in np.arange(t0, fim_bat, BEAT):
    i = int(b * SR); n = int(.22 * SR)
    sc[i:i + n] = np.minimum(sc[i:i + n], .45 + .55 * (np.arange(n) / n) ** .7)
mus *= sc
# filtro na quebra ("tudo isso")
a, bq = int(quebra[0] * SR), int(quebra[1] * SR)
for ch in range(2):
    mus[ch, a:bq] = lp_fast(mus[ch, a:bq], 700) * 1.4
# final: fade
fade = np.ones(N); fs = int(W(23.0) * SR); fade[fs:] = np.linspace(1, 0, N - fs) ** 1.5
mus *= fade

# ---------------- efeitos (tempos da referência) ----------------
fx = np.zeros((2, N))
for tr, d, up, p in [(.6, .35, True, 0), (4.8, .45, False, 0), (6.95, .4, False, -.6), (9.36, .45, True, .5), (10.66, .4, False, -.5),
                     (12.15, .5, True, 0), (13.6, .35, False, 0), (14.95, .45, True, .3), (15.2, .4, False, 0), (16.55, .3, False, 0),
                     (17.6, .35, False, 0), (17.8, .5, True, .6), (20.4, .4, False, 0)]:
    add(fx, whoosh(d, up), W(tr), .55, p)
add(fx, popo(700, .14), W(0.02), .5)
for i in range(5):
    t0p = 1.0 + i * .62
    add(fx, popo(620 + i * 60), W(t0p), .35, .3)
    for j in range(len('pagamentos')):
        add(fx, tique(), W(t0p + .12 + j * .04), .10, .2)
for i in range(5): add(fx, tique(), W(4.97 + i * .04), .2, (-1) ** i * .4)
add(fx, popo(500, .18), W(5.12), .6); add(fx, sino(1046.5, 1.0), W(5.15), .18)
for i in range(13): add(fx, tique(), W(7.55 + i * .03), .08)
for k in range(7): add(fx, popo(800 + k * 40, .07), W(7.95 + k * .1), .22, (k % 3 - 1) * .4)
add(fx, brilho(.7), W(10.1), .35, .3)
for i in range(4): add(fx, popo(520 + i * 80, .12), W(10.98 + i * .3), .45, -.3 + i * .2)
for i in range(5): add(fx, tique(), W(12.45 + i * .1), .18)
add(fx, riser(.45), W(13.7), .3)
add(fx, popo(450, .16), W(14.1), .5)
for i in range(8): add(fx, popo(900 + i * 70, .06), W(13.86 + i * .04), .12, (i % 2) * .6 - .3)
for i in range(40): add(fx, tique(), W(15.78 + i * .012), .05)
add(fx, popo(600, .12), W(16.92), .5)
for i in range(4): add(fx, popo(700 + i * 110, .08), W(17.86 + i * .08), .4, -.5 + i * .33)
add(fx, riser(.55), W(18.4), .4)
add(fx, impacto(), W(18.95), .5); add(fx, popo(400, .2), W(18.95), .5)
add(fx, sino(1567.98, 1.8), W(19.85), .45); add(fx, sino(2093, 1.4), W(19.9), .2)
add(fx, popo(650, .12), W(20.8), .45)
for i in range(len('Mande VÍDEO no direct')): add(fx, tique(), W(21.08 + i * .038), .12)
add(fx, impacto(), W(22.08), .55); add(fx, sino(1046.5, 2.2), W(22.1), .25); add(fx, sino(1567.98, 2.0), W(22.12), .15)
add(fx, brilho(.9), W(23.0), .35)

# ---------------- voz ----------------
voz = np.zeros(N)
def ler(f):
    a = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(a, np.float32).astype(np.float64)
pasta = sys.argv[1]
INICIOS = [0.35, 8.9, 19.2, 23.9]
for k, ti in enumerate(INICIOS):
    v = ler(f'{pasta}/k{k}.wav'); i = int(ti * SR); v = v[: N - i]
    voz[i:i + len(v)] += v
# presença e compressão leve
voz = voz + 0.35 * hp_fast(voz, 3000)
pk = np.max(np.abs(voz)) or 1; voz = voz / pk
voz = np.tanh(voz * 1.8) / np.tanh(1.8)
# reverb curto (eco difuso)
rv = np.zeros(N)
for d, g in [(.031, .25), (.047, .2), (.071, .15), (.097, .1), (.13, .07)]:
    i = int(d * SR); rv[i:] += voz[:-i] * g
voz = voz + lp_fast(rv, 4000) * .6
# ducking da música quando há voz
envv = lp_fast(np.abs(voz), 8)
duck = 1 - .55 * np.clip(envv / (envv.max() * .25), 0, 1)

SEM_MUSICA = len(sys.argv) > 3 and sys.argv[3] == 'sem-musica'
mix = (0 if SEM_MUSICA else 1) * mus * duck * .55 + fx * .7 + np.vstack([voz, voz]) * .85
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix /= np.max(np.abs(mix)) / .95
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix.T * 32767).astype(np.int16).tobytes())
print('ok', sys.argv[2])
