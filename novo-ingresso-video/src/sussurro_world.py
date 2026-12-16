"""Sussurro mais natural: voz feminina Kokoro (pt-br) re-sintetizada no vocoder WORLD
com excitação 100% aspirada (ar, sem vibração das cordas vocais) - como num sussurro real.
uso: python3 sussurro_world.py kokoro.onnx voices.npz voz velocidade "texto" saida.wav"""
import sys, numpy as np, soundfile as sf, pyworld as pw
from scipy import signal
from kokoro_onnx import Kokoro

a, sr = Kokoro(sys.argv[1], sys.argv[2]).create(sys.argv[5], voice=sys.argv[3], speed=float(sys.argv[4]), lang='pt-br')
x = a.astype(np.float64)
f0, t = pw.harvest(x, sr, f0_floor=120, f0_ceil=500, frame_period=5)
sp = pw.cheaptrick(x, f0, t, sr); ap = pw.d4c(x, f0, t, sr)
# sussurro: sem f0, tudo aperiódico; formantes levemente para cima (trato vocal tenso do sussurro)
n = sp.shape[1]; idx = np.clip(np.arange(n)/1.06, 0, n-1)
sp = np.array([np.interp(idx, np.arange(n), s) for s in sp])
w = pw.synthesize(np.zeros_like(f0), sp, np.ones_like(ap), sr, frame_period=5)
# ar/intimidade: tira o grave, realça 2-7 kHz
b, aa = signal.butter(3, 220/(sr/2), 'high'); w = signal.lfilter(b, aa, w)
b, aa = signal.butter(2, [2000/(sr/2), 7000/(sr/2)], 'band'); w = w + 0.6*signal.lfilter(b, aa, w)
w /= np.abs(w).max()
# sala pequena
rng = np.random.default_rng(5); L = int(0.8*sr)
def ir(): return rng.standard_normal(L)*np.exp(-np.linspace(0, 10, L))
dry = np.pad(w, (0, L)); wl = np.pad(signal.fftconvolve(w, ir()), (0, 1)); wr = np.pad(signal.fftconvolve(w, ir()), (0, 1))
wet = np.stack([wl[:len(dry)], wr[:len(dry)]], 1); wet /= np.abs(wet).max()
y = dry[:, None]*0.9 + wet*0.14; y = y/np.abs(y).max()*0.95
sf.write(sys.argv[6], y.astype(np.float32), sr); print('ok', len(y)/sr)
