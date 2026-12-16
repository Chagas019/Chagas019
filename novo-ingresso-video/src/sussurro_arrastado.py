"""Efeito 'arrastado' no sussurro: reverb invertido entrando, final esticado ('ingressooo'),
leve queda de tom, eco pingue-pongue e cauda longa.
uso: python3 sussurro_arrastado.py sussurro.wav saida.wav"""
import sys, numpy as np, soundfile as sf, librosa
from scipy import signal
x, sr = sf.read(sys.argv[1]); x = x.mean(1) if x.ndim > 1 else x
nz = np.where(np.abs(x) > 0.02)[0]; x = x[max(nz[0]-200, 0):nz[-1]+int(0.05*sr)]
# arrasta o fim: últimos ~45% esticados 2.6x com queda suave de tom
c = int(len(x)*0.55); a, b = x[:c], x[c:]
b = librosa.effects.time_stretch(b, rate=1/2.6)
b = librosa.effects.pitch_shift(b, sr=sr, n_steps=-1.5)
f = int(0.04*sr); env = np.linspace(1, 0, len(b))**1.4
y = np.concatenate([a, a[-f:]*0])[:len(a)]; y[-f:] *= np.linspace(1, 0.6, f)
b[:f] *= np.linspace(0.6, 1, f); y = np.concatenate([y, b*env])
y /= np.abs(y).max()
rng = np.random.default_rng(11)
def ir(sec, k): L = int(sec*sr); return rng.standard_normal(L)*np.exp(-np.linspace(0, k, L))
# reverb invertido antes da fala (o "puxão" de entrada)
pre = signal.fftconvolve(y[::-1], ir(1.6, 5))[::-1]; pre /= np.abs(pre).max()
P = len(pre) - len(y)                       # quanto o pré-reverb antecede a voz
N = P + len(y) + int(2.5*sr); L = np.zeros(N); R = np.zeros(N)
L[:len(pre)] += pre*0.35; R[:len(pre)] += pre*0.35
L[P:P+len(y)] += y; R[P:P+len(y)] += y
# eco pingue-pongue
for k, (d, g) in enumerate([(0.28, 0.32), (0.56, 0.2), (0.84, 0.12), (1.12, 0.07)]):
    i = P+int(d*sr); t = L if k % 2 == 0 else R; t[i:i+len(y)] += y[:N-i]*g
# cauda longa
for ch in (L, R):
    w = signal.fftconvolve(ch, ir(2.4, 6))[:N]; ch += w/np.abs(w).max()*0.22
out = np.stack([L, R], 1); out /= np.abs(out).max()/0.95
sf.write(sys.argv[2], out.astype(np.float32), sr); print('ok', round(len(out)/sr, 2), 'voz começa em', round(P/sr, 2))
