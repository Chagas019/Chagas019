"""Remonta o áudio do vídeo SaaS (20,9s) em 72s sincronizado com a v2 (linguagem NEXO) e mixa a narração.
uso: python3 musica_saas.py audio_ref_cut.wav <pasta_vozes|-> saida.wav
Blocos do áudio (s): A 0–1.9 base+clique | Z 1.9–5.0 varreduras (hit ~3.0) | R 5.0–8.8 subida até o pico
 Cl 8.8–9.7 clique/setas | T 9.7–13.85 cliques de digitação | Wd 13.85–14.85 whoosh
 S 14.85–18.6 swell com corte seco no fim | E 18.6–20.9 cauda final
"""
import sys, os, json
import numpy as np, soundfile as sf
from scipy import signal

ref, SR = sf.read(sys.argv[1]); ref = ref if ref.ndim == 2 else np.stack([ref, ref], 1)
N = int(72*SR); out = np.zeros((N, 2))
def seg(a, b): return ref[int(a*SR):int(b*SR)].copy()
def place(a, b, t0, fi=0.015, fo=0.015, gain=1.0):
    x = seg(a, b); i = int(t0*SR); n = min(len(x), N-i)
    if n <= 0: return
    x = x[:n]; k = int(fi*SR); x[:k] *= np.linspace(0, 1, k)[:, None]; k = int(fo*SR); x[-k:] *= np.linspace(1, 0, k)[:, None]
    out[i:i+n] += gain*x
def bed(t0, t1):  # base ambiente em loop (trecho sem eventos)
    t = t0
    while t < t1 - 0.05:
        d = min(0.65, t1 - t); place(0.05, 0.05+d, t, 0.05, 0.05); t += d - 0.05

# ---- 0–6.2 abertura (logo + vidro): hit do zoom (~3.0) cai no logo (3.15) ----
place(0.0, 5.0, 0.15)
bed(5.15, 7.3)
# ---- escada 1: subida até o pico, que explode nas palavras (11.1) ----
place(5.0, 8.8, 7.3, fo=0.005)
# ---- palavras com glitch: cliques de digitação ----
place(9.7, 13.85, 11.1)
place(9.7, 13.5, 15.25)
place(13.85, 14.85, 19.3)            # whoosh no "TECNOLOGIA."
place(14.85, 15.55, 20.3)
# ---- esfera 1: varreduras -> subida -> swell com corte seco no flash (31.6) ----
place(1.9, 5.0, 21.5)
place(5.0, 8.25, 24.6)
place(14.85, 18.6, 31.6-3.75, fo=0.004)
# ---- escadas 2 e 3 (31.6–44.6): o início do áudio de novo, 13s exatos ----
place(0.0, 13.0, 31.6)
# ---- números: digitação + swell ----
place(9.7, 13.85, 44.8)
place(14.85, 18.3, 48.95)
# ---- esfera 2: swell com corte seco no flash (56.0) ----
place(15.0, 18.6, 52.4, fo=0.004)
# ---- logo final + frase: cauda, base, varreduras, subida até o corte preto (67.0) ----
place(18.6, 20.9, 56.0)
place(0.0, 5.0, 58.3)
place(5.0, 8.7, 63.3, fo=0.01)
# ---- cartela final ----
place(8.8, 9.7, 67.25)
place(18.6, 20.9, 68.15)
out[int(71.2*SR):] *= np.linspace(1, 0, N-int(71.2*SR))[:, None]
music = out/(np.abs(out).max()+1e-9)*0.9

vdir = sys.argv[2]
if vdir != '-':
    TL = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'timeline_v2.json')))
    def hp(x, fc): b, a = signal.butter(2, fc/(SR/2), 'high'); return signal.lfilter(b, a, x)
    def bp(x, lo, hi): b, a = signal.butter(2, [lo/(SR/2), hi/(SR/2)], 'band'); return signal.lfilter(b, a, x)
    voice = np.zeros(N)
    for key, t0 in TL['voice']:
        x, vsr = sf.read(os.path.join(vdir, key+'.wav')); x = x.mean(1) if x.ndim > 1 else x
        x = signal.resample_poly(x, SR, vsr); x = hp(x, 75); x = x + 0.25*bp(x, 2500, 6000) + 0.15*bp(x, 120, 300)
        e = np.sqrt(signal.lfilter([0.005], [1, -0.995], x**2)+1e-9); x = x*np.where(e > 0.08, (0.08/e)**(2/3), 1)
        x = x/(np.abs(x).max()+1e-9)*0.9; i = int(t0*SR); voice[i:i+len(x)] += x[:N-i]
    env = signal.lfilter([0.0005], [1, -0.9995], np.abs(voice)); env /= env.max()+1e-9
    mix = music*(1-0.65*np.clip(env*4, 0, 1))[:, None]*0.5 + np.stack([voice, voice], 1)*0.9
else:
    mix = music
mix /= np.abs(mix).max()/0.95
sf.write(sys.argv[3], mix.astype(np.float32), SR, subtype='FLOAT'); print('ok', sys.argv[3])
