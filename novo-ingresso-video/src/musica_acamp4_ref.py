"""Remonta a música do vídeo de referência (SaaS, 20,9s) em 31s, sincronizada com o vídeo de acampamento com fotos,
e coloca o sussurro arrastado no logotipo final.
uso: python3 musica_acamp4_ref.py audio_ref_cut.wav sussurro_arrastado.wav saida.wav"""
import sys, numpy as np, soundfile as sf
from scipy import signal
ref, SR = sf.read(sys.argv[1]); ref = ref if ref.ndim == 2 else np.stack([ref, ref], 1)
DUR = 31.0; N = int(DUR*SR); out = np.zeros((N, 2))
def place(a, b, t0, fi=0.015, fo=0.015, gain=1.0):
    x = ref[int(a*SR):int(b*SR)].copy(); i = int(t0*SR); n = min(len(x), N-i)
    if n <= 0: return
    x = x[:n]; k = int(fi*SR); x[:k] *= np.linspace(0, 1, k)[:, None]; k = int(fo*SR); x[-k:] *= np.linspace(1, 0, k)[:, None]
    out[i:i+n] += gain*x
HIT = (9.55, 10.2)                         # batida forte (pico em 9.74) -> cai exatamente no corte
def hit(tc, g=1.0): place(*HIT, tc-0.07, gain=g)
# 1. fogueira + ACAMPAMENTO EM ORDEM (impacto do zoom cai no "EM ORDEM")
place(0.0, 5.0, 0.0, fo=0.08)
hit(5.6)
# 2. velas + frase digitada: cliques de digitação, subida e batida no corte
place(9.7+0.55, 13.85, 6.0, fo=0.05); place(7.4, 8.8, 9.5, fo=0.01); hit(10.9)
# 3. jornada (6 etapas): subida, varreduras, swell que corta seco no corte
place(5.0, 8.8, 11.2, fo=0.05); place(1.9, 4.4, 15.0, fi=0.05, fo=0.05); place(17.1, 18.6, 17.5, fo=0.004); hit(19.0)
# 4. benefícios: cliques
place(9.7+0.55, 13.85, 19.25, fo=0.05); hit(23.4)
# 5. polaroides + contador: whoosh + swell com corte seco no logotipo
place(13.85, 14.85, 23.4, fo=0.05); place(15.45, 18.6, 23.45, fo=0.004)
# 6. logotipo: cauda + base suave saindo
place(18.6, 20.9, 26.6); place(0.05, 1.9, 28.85, fi=0.2, fo=0.6, gain=0.55)
out[int(30.2*SR):] *= np.linspace(1, 0, N-int(30.2*SR))[:, None]
out /= np.abs(out).max()
# sussurro
v, vs = sf.read(sys.argv[2]); v = v if v.ndim == 2 else np.stack([v, v], 1); v = signal.resample_poly(v, SR, vs, axis=0)
tt = np.arange(N)/SR; duck = 1-0.5*np.clip((tt-26.65)/0.25, 0, 1)*np.clip((30.0-tt)/0.6, 0, 1); out *= duck[:, None]
i = int((26.85-1.6)*SR); n = min(len(v), N-i); out[i:i+n] += v[:n]*0.9
out /= np.abs(out).max()/0.95
sf.write(sys.argv[3], out.astype(np.float32), SR); print('ok')
