"""Remonta a música do vídeo de referência (17s) em 72s, sincronizada com as cenas da v2,
e mixa com a narração (com ducking). uso: python3 musica_ref.py ref.wav <pasta_vozes|-> saida.wav
Seções da faixa original (segundos):
  A  0.60–6.20  construção (logo + vidro)       hit em 2.51
  P  6.20–7.94  pausa (texto em escada)
  B  7.94–10.70 drop, 8 tempos (palavras glitch) — repetível
  S  12.00–13.07 subida (esfera) -> hit 13.07 (flash)
  C  13.07–15.83 pós-flash, 8 tempos (logo final) — repetível
  E  13.07–17.34 final com hit 16.09
"""
import sys, os, json
import numpy as np, soundfile as sf
from scipy import signal

ref, sr = sf.read(sys.argv[1]); ref = ref if ref.ndim == 2 else np.stack([ref, ref], 1)
SR = sr; DUR = 72.0; N = int(DUR*SR)
out = np.zeros((N, 2))
def seg(a, b): return ref[int(a*SR):int(b*SR)].copy()
def lp(x, fc):
    bb, aa = signal.butter(2, fc/(SR/2), 'low'); return signal.lfilter(bb, aa, x, axis=0)
def fade(x, fi=0.012, fo=0.012):
    n = len(x); i = int(fi*SR); o = int(fo*SR)
    if i: x[:i] *= np.linspace(0, 1, i)[:, None]
    if o: x[-o:] *= np.linspace(1, 0, o)[:, None]
    return x
def place(x, t0, t1=None, gain=1.0):
    """coloca x a partir de t0; se t1, repete x (loop no tempo) até t1."""
    i = int(t0*SR); j = int(t1*SR) if t1 else i+len(x); j = min(j, N)
    pos = i
    while pos < j:
        piece = fade(x[:j-pos].copy())
        out[pos:pos+len(piece)] += gain*piece; pos += len(x)

A = seg(0.60, 6.20); P = seg(6.20, 7.94); B = seg(7.94, 10.70)
S = seg(12.00, 13.07); C = seg(13.07, 15.83); E = seg(13.07, 17.34)
Bf = lp(B, 900)*0.7   # versão abafada do drop (fundo da esfera)
Pq = seg(6.45, 7.60)  # trecho mais calmo da pausa, para estender

# ---- montagem sincronizada com a v2 ----
place(A, 3.15-(2.51-0.60))                 # hit 2.51 da faixa = logo aparece (3.15s)
a_end = 3.15-(2.51-0.60)+len(A)/SR
place(P[:int(0.6*SR)], a_end)              # início da pausa
place(Pq, a_end+0.6, 11.1-(7.94-7.60))     # pausa estendida (texto em escada)
place(seg(7.60, 7.94), 11.1-(7.94-7.60))   # respiro antes do drop
place(B, 11.1, 18.9)                       # drop nas palavras com glitch
place(B, 19.3, 21.5)                       # "TECNOLOGIA." re-dispara o drop
place(Bf, 21.5, 31.6-len(S)/SR)            # esfera 1: drop abafado
place(S, 31.6-len(S)/SR)                   # subida -> hit 13.07 no flash (31.6s)
place(C, 31.6, 44.6)                       # funcionalidades (texto em escada)
place(B, 44.8, 52.4)                       # números com glitch: drop
place(Bf, 52.4, 56.0-len(S)/SR)            # esfera 2
place(S, 56.0-len(S)/SR)                   # hit no flash (56.0s)
place(C, 56.0, 67.0)                       # logo final + frase
place(E, 67.25)                            # cartela final (hit 16.09 da faixa perto do fim)
# fim: fade nos últimos 0.6s
out[int(71.4*SR):] *= np.linspace(1, 0, N-int(71.4*SR))[:, None]
music = out / (np.abs(out).max()+1e-9) * 0.9

vdir = sys.argv[2]
if vdir != '-':
    HERE = os.path.dirname(os.path.abspath(__file__))
    TL = json.load(open(os.path.join(HERE, 'timeline_v2.json')))
    voice = np.zeros(N)
    def hp(x, fc):
        bb, aa = signal.butter(2, fc/(SR/2), 'high'); return signal.lfilter(bb, aa, x)
    def bp(x, lo, hi):
        bb, aa = signal.butter(2, [lo/(SR/2), hi/(SR/2)], 'band'); return signal.lfilter(bb, aa, x)
    for key, t0 in TL['voice']:
        x, vsr = sf.read(os.path.join(vdir, key+'.wav')); x = x.mean(1) if x.ndim > 1 else x
        x = signal.resample_poly(x, SR, vsr); x = hp(x, 75); x = x + 0.25*bp(x, 2500, 6000) + 0.15*bp(x, 120, 300)
        e = np.sqrt(signal.lfilter([0.005], [1, -0.995], x**2)+1e-9); x = x*np.where(e > 0.08, (0.08/e)**(2/3), 1)
        x = x/(np.abs(x).max()+1e-9)*0.9; i = int(t0*SR); voice[i:i+len(x)] += x[:N-i]
    env = signal.lfilter([0.0005], [1, -0.9995], np.abs(voice)); env /= env.max()+1e-9
    duck = 1 - 0.65*np.clip(env*4, 0, 1)
    mix = music*duck[:, None]*0.5 + np.stack([voice, voice], 1)*0.9
else:
    mix = music
mix /= np.abs(mix).max()/0.95
sf.write(sys.argv[3], mix.astype(np.float32), SR, subtype='FLOAT'); print('ok', sys.argv[3])
