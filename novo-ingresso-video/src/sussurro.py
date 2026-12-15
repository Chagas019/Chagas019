"""Gera "Novo Ingresso" sussurrado: TTS (Kokoro pt-br) -> troca a vibração da voz por ruído (LPC) -> ar + reverb.
uso: python3 sussurro.py kokoro.onnx voices.npz voz saida.wav"""
import sys, numpy as np, soundfile as sf
from scipy import signal
from kokoro_onnx import Kokoro
import librosa

a, sr = Kokoro(sys.argv[1], sys.argv[2]).create("Novo Ingresso.", voice=sys.argv[3], speed=0.82, lang='pt-br')
a = a/np.abs(a).max()
# sussurro: para cada janela, filtro LPC da voz excitado com ruído branco (sem tom)
n, hop, order = 1024, 256, 24
win = np.hanning(n); out = np.zeros(len(a)+n); rng = np.random.default_rng(7)
for i in range(0, len(a)-n, hop):
    fr = a[i:i+n]*win; e = np.sqrt(np.mean(fr**2))
    if e < 1e-4: continue
    A = librosa.lpc(fr+1e-9*rng.standard_normal(n), order=order)
    res = signal.lfilter(A, [1], fr); g = np.sqrt(np.mean(res**2))
    out[i:i+n] += signal.lfilter([1], A, rng.standard_normal(n)*g)*win
w = out[:len(a)]
b, aa = signal.butter(2, [300/(sr/2), 9000/(sr/2)], 'band'); w = signal.lfilter(b, aa, w)
w = w/np.abs(w).max()
# sala curta e íntima
ir = rng.standard_normal(int(0.9*sr))*np.exp(-np.linspace(0, 9, int(0.9*sr)))
L = len(w)+int(0.9*sr); rev = np.pad(signal.fftconvolve(w, ir), (0, 1))[:L]; rev /= np.abs(rev).max()
y = np.pad(w, (0, L-len(w)))*0.85 + rev*0.18
y = np.stack([y, y], 1)/np.abs(y).max()*0.9
sf.write(sys.argv[4], y.astype(np.float32), sr); print('ok', len(y)/sr)
