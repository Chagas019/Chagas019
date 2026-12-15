"""Trilha original + sound design + mixagem da narração (sincronizados com timeline.json).
uso: python3 audio.py <pasta_vozes> <saida.wav>
"""
import json, sys, os
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, 'timeline.json')))
DUR = TL['duration']; N = int(DUR * SR)
BEAT = 60 / TL['bpm']
rng = np.random.default_rng(11)
t_all = np.arange(N) / SR

def env_adsr(n, a, d, s, r):
    a, d, r = int(a*SR), int(d*SR), int(r*SR); e = np.full(n, s, float)
    e[:a] = np.linspace(0, 1, a) if a else 1
    e[a:a+d] = np.linspace(1, s, len(e[a:a+d]))
    if r: e[-r:] *= np.linspace(1, 0, len(e[-r:]))
    return e

def lp(x, fc, order=2):
    b, a = signal.butter(order, min(fc, SR/2-100)/(SR/2), 'low'); return signal.lfilter(b, a, x)
def hp(x, fc, order=2):
    b, a = signal.butter(order, fc/(SR/2), 'high'); return signal.lfilter(b, a, x)
def bp(x, lo, hi):
    b, a = signal.butter(2, [lo/(SR/2), hi/(SR/2)], 'band'); return signal.lfilter(b, a, x)

def add(buf, x, t0, gain=1.0):
    i = int(t0*SR); j = min(N, i+len(x))
    if i >= N or j <= 0: return
    buf[max(i,0):j] += gain * x[max(0,-i):j-i]

def saw(f, n, detune=0.0):
    t = np.arange(n)/SR; out = 0
    for d in (-detune, 0, detune):
        ph = (t*f*(1+d)) % 1; out = out + (2*ph-1)
    return out/3

def note(m): return 440*2**((m-69)/12)

def reverb(x, secs=2.5, mix=0.3, seed=1):
    r = np.random.default_rng(seed); n = int(secs*SR)
    ir = r.standard_normal(n) * np.exp(-np.arange(n)/(SR*secs/6.0))
    ir = lp(ir, 6000); ir /= np.sqrt((ir**2).sum())
    wet = signal.fftconvolve(x, ir)[:len(x)]
    return (1-mix)*x + mix*wet

L = np.zeros(N); R = np.zeros(N)
def addst(x, t0, g=1.0, pan=0.0):
    add(L, x, t0, g*np.sqrt(0.5*(1-pan))*1.41); add(R, x, t0, g*np.sqrt(0.5*(1+pan))*1.41)

# ---------- harmonia: Dm  Bb  F  C (1 acorde por compasso de 2s) ----------
CH = [[50,53,57,62],[46,50,53,58],[41,45,48,53],[48,52,55,60]]
BASS = [38, 34, 41, 36]
def chord_at(tt): return int(tt // (4*BEAT)) % 4

def section_level(tt):
    """intensidade da música por trecho (0..1)."""
    pts = [(0,.35),(8.6,.5),(11,.6),(19.7,.35),(21.5,.55),(31.5,.9),(44.6,.7),(45,.85),(56,.6),(66,.55),(72,0)]
    xs, ys = zip(*pts); return np.interp(tt, xs, ys)

# ---------- pad (camada contínua) ----------
pad = np.zeros(N)
for bar in range(int(DUR/(4*BEAT))+1):
    t0 = bar*4*BEAT; n = int(4*BEAT*SR*1.25)
    ch = CH[bar % 4] if t0 < 64 else [41,45,48,53,57]   # resolve em Fá maior no final
    x = sum(saw(note(m), n, 0.004) for m in ch) / len(ch)
    x = lp(x, 1400) * env_adsr(n, 0.6, 0.2, 0.9, 0.9)
    add(pad, x, t0)
pad = reverb(pad, 3.0, 0.45, 2)
padenv = section_level(t_all)
addst(pad*padenv, 0, 0.22, -0.2); addst(np.roll(pad,int(0.013*SR))*padenv, 0, 0.22, 0.2)

# ---------- sub drone de abertura ----------
n = int(9*SR); tt = np.arange(n)/SR
drone = np.sin(2*np.pi*36.7*tt) * env_adsr(n, 3, 0, 1, 2) * 0.5
addst(drone, 0, 0.5)

# ---------- baixo pulsante (colcheias) ----------
def bass_section(a, b, g):
    t = a
    while t < b - 1e-6:
        m = BASS[chord_at(t)]; n = int(BEAT/2*SR*0.95); tt = np.arange(n)/SR
        x = (saw(note(m), n, 0.003)*0.6 + np.sin(2*np.pi*note(m-12)*tt)*0.7)
        x = (lp(x, 1400)*np.exp(-tt*10) + lp(x, 450)*(1-np.exp(-tt*10))) * env_adsr(n, 0.004, 0.1, 0.6, 0.05)
        addst(x, t, g); t += BEAT/2
bass_section(11, 19.6, 0.32); bass_section(21.5, 31.4, 0.2); bass_section(31.5, 44.5, 0.36); bass_section(45, 56, 0.3)

# ---------- bateria ----------
def kick():
    n = int(0.45*SR); tt = np.arange(n)/SR
    f = 45 + 110*np.exp(-tt*28); ph = 2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-tt*7) + 0.15*rng.standard_normal(n)*np.exp(-tt*120)
def hat():
    n = int(0.06*SR); return hp(rng.standard_normal(n), 8000)*np.exp(-np.arange(n)/SR*70)
def clap():
    n = int(0.25*SR); x = bp(rng.standard_normal(n), 900, 3500)*np.exp(-np.arange(n)/SR*18)
    return reverb(x, 1.0, 0.3, 5)
K, Hh, Cl = kick(), hat(), clap()
def drums(a, b, kick_every, hats, claps, g=1.0):
    t = a; i = 0
    while t < b - 1e-6:
        if i % kick_every == 0: addst(K, t, 0.55*g)
        if hats: addst(Hh, t + BEAT/2, 0.07*g, 0.3); addst(Hh, t + BEAT/4, 0.035*g, -0.3); addst(Hh, t+3*BEAT/4, 0.035*g, -0.3)
        if claps and i % 2 == 1: addst(Cl, t, 0.16*g)
        t += BEAT; i += 1
drums(11, 19.6, 1, False, False, 0.8)
drums(21.5, 31.4, 2, True, False, 0.6)
drums(31.5, 44.5, 1, True, True, 1.0)
drums(45, 56, 2, True, False, 0.8)

# ---------- arpejo (plucks) ----------
def pluck(f, n):
    tt = np.arange(n)/SR; x = saw(f, n, 0.002)*0.5 + np.sin(2*np.pi*f*tt)*0.5
    return lp(x, 3000)*np.exp(-tt*9)
arp = np.zeros(N)
def arp_section(a, b, step):
    t = a; k = 0
    while t < b - 1e-6:
        ch = CH[chord_at(t)]; m = ch[[0,2,1,3,2,1][k % 6]] + 12
        add(arp, pluck(note(m), int(0.35*SR)), t); t += step; k += 1
arp_section(21.5, 31.4, BEAT/2); arp_section(31.5, 44.5, BEAT/4); arp_section(45, 56, BEAT/2)
arp = reverb(arp, 1.8, 0.35, 3)
addst(arp, 0, 0.07, 0.35); addst(np.roll(arp, int(BEAT*0.75*SR)), 0, 0.035, -0.35)

# ---------- impactos e risers ----------
def impact():
    n = int(3.5*SR); tt = np.arange(n)/SR
    boom = np.sin(2*np.pi*(38 + 60*np.exp(-tt*10))*tt)*np.exp(-tt*1.6)
    noise = lp(rng.standard_normal(n), 2500)*np.exp(-tt*6)*0.35
    return reverb(boom + noise, 3, 0.35, 7)
IMP = impact()
for h in TL['hits']: addst(IMP, h, 0.42 if h > 1 else 0.3)
for a, b in TL['risers']:
    n = int((b-a)*SR); tt = np.arange(n)/SR; p = tt/tt[-1]
    x = rng.standard_normal(n); out = np.zeros(n); seg = 2048
    for s in range(0, n, seg):   # filtro abrindo
        fc = 300 + 7000*p[s]**2; out[s:s+seg] = bp(x[s:s+seg], fc*0.6, fc*1.3)[:len(out[s:s+seg])]
    tone = np.sin(2*np.pi*np.cumsum(200+600*p**2)/SR)*0.15
    addst((out*0.6 + tone)*p**2, a, 0.32)

# ---------- whooshes / ticks nas palavras ----------
def whoosh(len_s=0.32):
    n = int(len_s*SR); tt = np.arange(n)/SR; e = np.sin(np.pi*tt/len_s)**2
    return bp(rng.standard_normal(n), 600, 5000)*e
def tick():
    n = int(0.08*SR); tt = np.arange(n)/SR
    return (np.sin(2*np.pi*2200*tt)*0.5 + hp(rng.standard_normal(n), 4000)*0.5)*np.exp(-tt*60)
WH, TK = whoosh(), tick()
starts = [w[0] for w in TL['words']] + [f[0] for f in TL['features']] + [s[0] for s in TL['stats']]
for i, s in enumerate(starts):
    addst(WH, s-0.12, 0.13, (-1)**i*0.4); addst(TK, s, 0.12)
# glitch "TECNOLOGIA"
g0, g1 = TL['glitch'][0], TL['glitch'][1]
for k in range(14):
    t = g0 + k*0.035 if k < 10 else g1 - 0.35 + (k-10)*0.06
    n = int(0.03*SR); addst(bp(rng.standard_normal(n), 1500, 9000)*np.hanning(n), t, 0.25, rng.uniform(-.7,.7))
# contagem dos números: tiques acelerando
for t0, t1, *_ in TL['stats']:
    for k in range(18):
        t = t0 + 1.6*(1-(1-k/18)**2); addst(TK, t, 0.05, 0.2)
# sino/brilho no logotipo
def bell(m, len_s=3.0):
    n = int(len_s*SR); tt = np.arange(n)/SR; f = note(m)
    return (np.sin(2*np.pi*f*tt) + 0.4*np.sin(2*np.pi*f*2.76*tt)*np.exp(-tt*3) + 0.2*np.sin(2*np.pi*f*5.4*tt)*np.exp(-tt*6))*np.exp(-tt*1.4)
for t0, notes in [(8.75, [77, 81, 84]), (56.3, [77, 81, 84, 89]), (66.9, [72, 77, 81])]:
    for i, m in enumerate(notes): addst(reverb(bell(m), 3, 0.5, 9), t0 + i*0.11, 0.06, (i-1)*0.3)

music = np.stack([L, R], 1)
# fade final
fade = np.clip((DUR - t_all)/3.0, 0, 1)[:, None]; music *= fade
music *= np.clip(t_all/0.4, 0, 1)[:, None]

# ---------- narração ----------
vdir = sys.argv[1]
voice = np.zeros(N)
def proc_voice(x, sr):
    x = signal.resample_poly(x, SR, sr) if sr != SR else x
    x = hp(x, 75)
    # presença + calor
    x = x + 0.25*bp(x, 2500, 6000) + 0.15*bp(x, 120, 300)
    # compressor simples (RMS)
    e = np.sqrt(signal.lfilter([1-0.995], [1, -0.995], x**2) + 1e-9)
    thr = 0.08; g = np.where(e > thr, (thr/e)**(1-1/3.0), 1.0)
    x = x*g
    return x / (np.abs(x).max()+1e-9) * 0.9
for key, t0 in TL['voice']:
    x, sr = sf.read(os.path.join(vdir, key+'.wav'))
    if x.ndim > 1: x = x.mean(1)
    add(voice, proc_voice(x, sr), t0)
voice_rev = reverb(voice, 1.2, 0.12, 4)
# ducking: envelope da voz abaixa a música
venv = np.abs(voice); venv = signal.lfilter([1-0.9995], [1, -0.9995], venv); venv = venv/ (venv.max()+1e-9)
duck = 1 - 0.6*np.clip(venv*4, 0, 1)
music_clean = music.copy()
music *= duck[:, None]
mix = music*0.42 + np.stack([voice_rev, voice_rev], 1)*0.9
mix /= np.abs(mix).max()/0.95
sf.write(sys.argv[2], mix.astype(np.float32), SR, subtype='FLOAT')
# trilha sem voz (stem)
if len(sys.argv) > 3:
    m = music_clean/ (np.abs(music_clean).max()/0.9); sf.write(sys.argv[3], m.astype(np.float32), SR, subtype='FLOAT')
print('ok', sys.argv[2])
