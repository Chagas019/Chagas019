"""Mistura a narração com a música do teaser do Novo Ingresso (material da parceria), estendida até o fim do vídeo.
Uso: python mix_teaser.py teaser.wav voz_processada.wav saida.wav [duracao] [efeitos.wav] [ganho]
A música (98,7 BPM) é estendida repetindo o compasso 3,00–5,47 s com cruzamento curto; o final do teaser (fade) fecha o vídeo.
"""
import sys, wave, numpy as np
SR = 48000; DUR = float(sys.argv[4]) if len(sys.argv) > 4 else 33.0; N = int(SR * DUR)
def ler(f):
    w = wave.open(f); assert w.getframerate() == SR
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).astype(float) / 32768
    return x if x.shape[1] == 2 else np.repeat(x, 2, 1)
mus, voz = ler(sys.argv[1]), ler(sys.argv[2])
A, B = int(3.0 * SR), int(5.47 * SR); X = int(.05 * SR)
partes = [mus[:B]]
k = int(np.ceil((N - B - (len(mus) - B)) / (B - A)))
for _ in range(max(k, 0)): partes.append(mus[A:B])
partes.append(mus[B:])
out = partes[0]
for p in partes[1:]:
    f = np.linspace(0, 1, X)[:, None]
    meio = out[-X:] * np.sqrt(1 - f) + p[:X] * np.sqrt(f)
    out = np.concatenate([out[:-X], meio, p[X:]])
# alinha o fim do teaser ao fim do vídeo
out = out[len(out) - N:] if len(out) > N else np.pad(out, ((N - len(out), 0), (0, 0)))
ini = np.minimum(1, np.arange(N) / (.4 * SR))[:, None]; out *= ini
v = np.zeros((N, 2)); v[:min(N, len(voz))] = voz[:N]
from scipy.ndimage import maximum_filter1d
e = np.abs(v.mean(1)); k2 = int(SR * .12); e = np.convolve(e, np.ones(k2) / k2, 'same')
e = maximum_filter1d(e, int(SR * .5)); k3 = int(SR * .15); e = np.convolve(e, np.ones(k3) / k3, 'same')  # segura a música baixa até o fim de cada frase
duck = 1 - .7 * np.clip(e / (e.max() * .15), 0, 1)
fxs = np.zeros((N, 2))
if len(sys.argv) > 5:  # efeitos sonoros discretos (whoosh nas viradas, toques nos elementos)
    f = ler(sys.argv[5]); fxs[:min(N, len(f))] = f[:N] * float(sys.argv[6] if len(sys.argv) > 6 else .35)
mix = out * duck[:, None] * .36 + fxs + v * .95
mix /= np.max(np.abs(mix)) / .95
with wave.open(sys.argv[3], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok')
