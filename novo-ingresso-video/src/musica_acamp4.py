"""Trilha 'acampamento' (versão com fotos): violão dedilhado (Karplus-Strong), fogueira, grilos, acentos nos cortes e sussurro final.
uso: python3 musica_acamp.py sussurro_arrastado.wav saida.wav"""
import sys, numpy as np, soundfile as sf
from scipy import signal
SR = 48000; DUR = 31.0; N = int(DUR*SR); rng = np.random.default_rng(4)
L = np.zeros(N); Rr = np.zeros(N)
def hz(m): return 440*2**((m-69)/12)
def pluck(m, dur=2.6, bright=0.5, g=0.996):
    f = hz(m); d = int(round(SR/f)); n = int(dur*SR)
    x = np.zeros(n); burst = rng.uniform(-1, 1, d)
    b, a = signal.butter(1, (2000+6000*bright)/(SR/2)); x[:d] = signal.lfilter(b, a, burst)
    aa = np.zeros(d+2); aa[0] = 1; aa[d] = -g/2; aa[d+1] = -g/2
    y = signal.lfilter([1], aa, x)
    y *= np.minimum(1, np.linspace(1, 0, n)*3)          # solta a corda no fim
    b, a = signal.butter(2, [70/(SR/2), 7000/(SR/2)], 'band'); return signal.lfilter(b, a, y)
def put(x, t, gain=1.0, pan=0.0):
    i = int(t*SR); n = min(len(x), N-i)
    if n <= 0: return
    L[i:i+n] += x[:n]*gain*(1-pan)*0.7071*1.2; Rr[i:i+n] += x[:n]*gain*(1+pan)*0.7071*1.2
CH = {'G': [43, 50, 55, 59, 67], 'D': [50, 57, 62, 66, 69], 'Em': [40, 47, 52, 55, 59], 'C': [48, 52, 55, 60, 64]}
PROG = ['G', 'D', 'Em', 'C']
BPM = 84; E8 = 60/BPM/2; BAR = E8*8
def pattern(ch, t0, vel=1.0, sparse=False):
    n = CH[ch]; seq = [0, 2, 4, 2, 1, 3, 4, 3]
    for k, idx in enumerate(seq):
        if sparse and k % 2: continue
        bass = idx <= 1
        put(pluck(n[idx], 2.8 if bass else 1.8, 0.35 if bass else 0.55), t0+k*E8+rng.normal(0, 0.006),
            vel*(0.9 if bass else 0.55), pan=-0.25 if bass else 0.3)
def strum(ch, t0, vel=1.0, ring=3.5):
    for k, m in enumerate(CH[ch]+[CH[ch][2]+12]): put(pluck(m, ring, 0.6), t0+k*0.014, vel*0.45, pan=(k-3)*0.12)
# ---- violão ----
t = 0.4; bar = 0
while t < 26.4:
    ch = PROG[bar % 4]; sparse = 5.6 <= t < 10.9
    pattern(ch, t, 0.75 if sparse else 1.0, sparse); t += BAR; bar += 1
def thump(t0, gain=1.0):
    n = int(0.5*SR); tt = np.arange(n)/SR; f = 110*np.exp(-tt*18)+45
    x = np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*9); put(x, t0, gain*0.9)
def click(t0, gain=0.5, f=2600, pan=0.2):   # clique de mouse / tecla
    n = int(0.03*SR); tt = np.arange(n)/SR; x = (np.sin(2*np.pi*f*tt)*0.6+rng.normal(0, 1, n)*0.5)*np.exp(-tt*260)
    put(x, t0, gain, pan)
def whoosh(t0, d=0.5, gain=0.5):
    n = int(d*SR); x = rng.normal(0, 1, n); env = np.sin(np.pi*np.linspace(0, 1, n))**2
    b, a = signal.butter(2, [500/(SR/2), 4000/(SR/2)], 'band'); put(signal.lfilter(b, a, x)*env, t0-d*0.6, gain*0.5)
for tc in (5.6, 10.9, 19.0, 23.4, 26.6): whoosh(tc, 0.7, 0.7); thump(tc, 0.75)
thump(1.25, 0.8); strum('G', 1.25, 0.6); thump(2.25, 1.0); strum('Em', 2.25, 0.7)
n = 0
for i, l in enumerate(['Grandes experiências', 'começam muito antes', 'do evento acontecer.']):
    for ch in l:
        if ch != ' ': click(6.0+n*0.045, 0.3, 2300+rng.uniform(-300, 300), rng.uniform(-0.3, 0.3))
        n += 1
click(12.15, 0.7, 1800); click(12.22, 0.4, 2400)
for k in range(6): thump(11.2+k*1.3, 0.55); strum(PROG[k % 4], 11.2+k*1.3, 0.35, ring=1.5)
for tc in (19.2, 20.6, 22.0): thump(tc+0.15, 0.6)
for k in range(13): click(24.3+k*0.1, 0.18, 3000, 0.1)
strum('G', 26.7, 1.1, ring=4.5); thump(26.68, 1.1)
strum('C', 28.6, 0.5, ring=3.5); strum('G', 29.6, 0.35, ring=2)
for k in range(int((19.0-11.2)/E8)):
    tt = 11.2+k*E8; n_ = int(0.06*SR); x = rng.normal(0, 1, n_)*np.exp(-np.arange(n_)/SR*70)
    b_, a_ = signal.butter(2, 5000/(SR/2), 'high'); put(signal.lfilter(b_, a_, x), tt, 0.09 if k % 2 else 0.05, 0.4)
# ---- fogueira (estalos + chiado) e grilos ----
fire = signal.lfilter(*signal.butter(2, [200/(SR/2), 1500/(SR/2)], 'band'), rng.normal(0, 1, N))*0.012
for _ in range(int(DUR*7)):
    i = int(rng.uniform(0, N-2000)); n = int(rng.uniform(80, 600)); fire[i:i+n] += rng.normal(0, 1, n)*np.exp(-np.arange(n)/n*5)*rng.uniform(0.05, 0.25)
cr = np.zeros(N); tt = np.arange(N)/SR
for f0, rate, ph in ((4400, 2.9, 0), (4950, 3.4, 1.3)):
    env = (np.sin(2*np.pi*rate*tt+ph) > 0.6)*(0.5+0.5*np.sin(2*np.pi*38*tt))
    cr += np.sin(2*np.pi*f0*tt)*signal.lfilter([0.02], [1, -0.98], env)*0.6
amb = fire+cr*0.02
amb *= np.clip(1-0.55*((tt > 5.6) & (tt < 26.6)), 0, 1)        # ambiente mais alto na abertura e no fim
L += amb; Rr += np.roll(amb, 900)
# ---- reverb de sala aberta ----
ir = rng.normal(0, 1, int(1.6*SR))*np.exp(-np.linspace(0, 7, int(1.6*SR)))
mus = np.stack([L, Rr], 1)
wet = np.stack([signal.fftconvolve(L, ir)[:N], signal.fftconvolve(Rr, ir[::-1].copy())[:N]], 1)
mus = mus + wet/np.abs(wet).max()*np.abs(mus).max()*0.25
# ---- sussurro arrastado no logotipo (abaixa a música) ----
v, vs = sf.read(sys.argv[1]); v = v if v.ndim == 2 else np.stack([v, v], 1)
v = signal.resample_poly(v, SR, vs, axis=0)
t0 = 26.85-1.6; i = int(t0*SR); n = min(len(v), N-i)
duck = 1-0.45*np.clip((tt-26.7)/0.3, 0, 1)*np.clip((30.0-tt)/0.6, 0, 1)
mus *= duck[:, None]; mus /= np.abs(mus).max()
mus[i:i+n] += v[:n]*0.95
mus[-int(1.0*SR):] *= np.linspace(1, 0, int(1.0*SR))[:, None]
mus /= np.abs(mus).max()/0.95
sf.write(sys.argv[2], mus.astype(np.float32), SR); print('ok', DUR)
