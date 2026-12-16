"""Limpa e trata a gravação real do sussurro e mixa no final do vídeo SaaS.
uso: python3 sussurro_real.py gravacao.wav trilha.wav t_entrada saida_voz.wav saida_mix.wav
"""
import sys, numpy as np, soundfile as sf, noisereduce as nr
from scipy import signal

y, sr = sf.read(sys.argv[1]); y = y.mean(1) if y.ndim > 1 else y
# 1) ruídos tonais do ambiente (ventilador ~715 Hz e harmônico) + graves
for f0 in (357, 715, 1430):
    b, a = signal.iirnotch(f0, 12, sr); y = signal.filtfilt(b, a, y)
b, a = signal.butter(4, 160/(sr/2), 'high'); y = signal.filtfilt(b, a, y)
# 2) redução de ruído usando o trecho sem fala como perfil
noise = np.concatenate([y[:int(0.72*sr)], y[int(1.55*sr):]])
y = nr.reduce_noise(y=y, sr=sr, y_noise=noise, stationary=True, prop_decrease=0.92, n_fft=2048)
# 3) recorte da fala com fades suaves
a0, a1 = int(0.74*sr), int(1.56*sr); v = y[a0:a1].copy()
fi, fo = int(0.03*sr), int(0.08*sr); v[:fi] *= np.linspace(0, 1, fi); v[-fo:] *= np.linspace(1, 0, fo)**2
# 4) EQ: presença/ar do sussurro, corta embolado
def peak(x, f, g, q):
    A = 10**(g/40); w = 2*np.pi*f/sr; al = np.sin(w)/(2*q)
    b = [1+al*A, -2*np.cos(w), 1-al*A]; a = [1+al/A, -2*np.cos(w), 1-al/A]
    return signal.lfilter(np.array(b)/a[0], np.array(a)/a[0], x)
v = peak(v, 400, -3, 1.0); v = peak(v, 3500, 4, 0.8); v = peak(v, 8000, 3, 0.7)
# 5) compressão leve
e = np.sqrt(signal.lfilter([0.01], [1, -0.99], v**2)+1e-12); th = np.percentile(e, 90)*0.5
v = v*np.where(e > th, (th/e)**0.5, 1); v /= np.abs(v).max()
# 6) reverb curto e íntimo (estéreo)
rng = np.random.default_rng(3); L = int(1.2*sr)
def ir(): return rng.standard_normal(L)*np.exp(-np.linspace(0, 8, L))
dry = np.pad(v, (0, L)); wet = np.stack([signal.fftconvolve(v, ir())[:len(dry)], signal.fftconvolve(v, ir())[:len(dry)]], 1)
wet = np.pad(wet, ((0, len(dry)-len(wet)), (0, 0))); wet /= np.abs(wet).max()
voz = dry[:, None]*0.85 + wet*0.22; voz /= np.abs(voz).max()
sf.write(sys.argv[4], voz.astype(np.float32), sr)

# 7) mix no vídeo: música abaixa enquanto o sussurro fala
m, ms = sf.read(sys.argv[2]); m = m if m.ndim == 2 else np.stack([m, m], 1)
voz = signal.resample_poly(voz, ms, sr, axis=0)
t0 = float(sys.argv[3]); i = int(t0*ms); n = min(len(voz), len(m)-i)
r = np.arange(len(m))/ms; d = 1-0.5*np.clip((r-(t0-0.2))/0.2, 0, 1)*np.clip((t0+1.3-r)/0.4, 0, 1)
m = m*d[:, None]; pk = np.abs(m[int((t0-1.5)*ms):]).max()
m[i:i+n] += voz[:n]*pk*1.1
m /= np.abs(m).max()/0.95
sf.write(sys.argv[5], m.astype(np.float32), ms); print('ok')
