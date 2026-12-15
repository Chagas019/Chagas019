"""Trilha original + sound design + mixagem da narração (sincronizados com timeline.json).
uso: python3 audio.py <pasta_vozes> <saida.wav>
"""
import json, sys, os
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, 'timeline_v2.json')))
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
    pts = [(0,.25),(3.1,.45),(11,.5),(19.3,.3),(21.5,.5),(31.6,.6),(44.8,.55),(52.4,.5),(56,.45),(67,.4),(72,0)]
    xs, ys = zip(*pts); return np.interp(tt, xs, ys)

# ---------- pad (camada contínua) ----------
pad = np.zeros(N)
for bar in range(int(DUR/(4*BEAT))+1):
    t0 = bar*4*BEAT; n = int(4*BEAT*SR*1.25)
    ch = CH[bar % 4] if t0 < 64 else [41,45,48,53,57]   # resolve em Fá maior no final
    x = sum(saw(note(m), n, 0.004) for m in ch) / len(ch)
    x = lp(x, 700) * env_adsr(n, 0.6, 0.2, 0.9, 0.9)
    add(pad, x, t0)
pad = reverb(pad, 3.0, 0.45, 2)
padenv = section_level(t_all)
addst(pad*padenv, 0, 0.22, -0.2); addst(np.roll(pad,int(0.013*SR))*padenv, 0, 0.22, 0.2)

# ---------- sub drone de abertura ----------
n = int(9*SR); tt = np.arange(n)/SR
drone = np.sin(2*np.pi*36.7*tt) * env_adsr(n, 3, 0, 1, 2) * 0.5
addst(drone, 0, 0.5)

# ---------- batida mínima (kick + sub) ----------
def kick():
    n = int(0.6*SR); tt = np.arange(n)/SR
    f = 42 + 120*np.exp(-tt*30); ph = 2*np.pi*np.cumsum(f)/SR
    return np.tanh(1.6*np.sin(ph)*np.exp(-tt*5)) + 0.2*rng.standard_normal(n)*np.exp(-tt*150)
def hat():
    n = int(0.05*SR); return hp(rng.standard_normal(n), 9000)*np.exp(-np.arange(n)/SR*90)
def snap():
    n = int(0.2*SR); x = bp(rng.standard_normal(n), 1200, 5000)*np.exp(-np.arange(n)/SR*25)
    return reverb(x, 1.4, 0.4, 5)
K, Hh, Sn = kick(), hat(), snap()
for a_, b_, every in TL['beat']:
    t = a_; i = 0
    while t < b_ - 1e-6:
        if i % every == 0: addst(K, t, 0.5)
        if every <= 2: addst(Hh, t + BEAT/2, 0.05, 0.3)
        if every == 1 and i % 2 == 1: addst(Sn, t, 0.12)
        t += BEAT; i += 1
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

# ---------- sound design v2 ----------
def whoosh(len_s=0.45, lo=400, hi=6000):
    n = int(len_s*SR); tt = np.arange(n)/SR; e = np.sin(np.pi*tt/len_s)**2
    return bp(rng.standard_normal(n), lo, hi)*e
def glitch_burst(dur=0.32, seed=0):
    r = np.random.default_rng(seed); n = int(dur*SR); out = np.zeros(n); i = 0
    while i < n:
        m = int(r.uniform(0.004, 0.03)*SR); kind = r.random()
        if kind < 0.4: seg = r.standard_normal(m)*r.uniform(0.3,1)
        elif kind < 0.75: seg = np.sign(np.sin(2*np.pi*r.uniform(200,3000)*np.arange(m)/SR))*0.5
        else: seg = np.zeros(m)
        out[i:i+m] = seg[:len(out[i:i+m])]; i += m
    return hp(out, 300)*np.linspace(1, 0.3, n)
for i, t0 in enumerate(TL['glitches']):
    addst(glitch_burst(0.32, i), t0 - 0.02, 0.16, (-1)**i*0.3); addst(whoosh(0.3, 800, 7000), t0 - 0.25, 0.08)
s0, s1 = TL['scramble']; addst(glitch_burst(s1 - s0, 99), s0, 0.2)
for i, t0 in enumerate(TL['lines']): addst(whoosh(0.4, 500, 4000), t0 - 0.18, 0.09, (-1)**i*0.35)
for t0 in TL['glass']:
    w = whoosh(1.1, 200, 2500); addst(reverb(w, 1.5, 0.3, 8), t0 - 0.2, 0.2)
    n = int(1.2*SR); tt = np.arange(n)/SR  # brilho cristalino
    addst(reverb(sum(np.sin(2*np.pi*f*tt)*np.exp(-tt*4) for f in (2637, 3520, 4186))*0.3, 2.0, 0.5, 9), t0 + 0.7, 0.03)
for a_, b_ in TL['swirls']:
    n = int((b_-a_)*SR); tt = np.arange(n)/SR; p = tt/tt[-1]
    g = rng.standard_normal(n)*(rng.random(n) < 0.02)*3  # granular
    x = bp(g + 0.3*rng.standard_normal(n), 2000, 9000)*np.sin(np.pi*p)
    addst(reverb(x, 2.5, 0.5, 10), a_, 0.18, -0.5); addst(reverb(x[::-1], 2.5, 0.5, 11), a_, 0.12, 0.5)
music = np.stack([L, R], 1)
for a_, b_ in TL['silence']:
    i0, i1 = int(a_*SR), int(b_*SR); music[i0:i1] *= 0.05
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
