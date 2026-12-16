"""gera legendas .srt a partir do timeline e da duração real de cada fala. uso: python3 srt.py durs.json idx(0=masc,1=fem) saida.srt"""
import json, sys, textwrap
from narracao import L
TL = json.load(open('timeline.json')); d = json.load(open(sys.argv[1])); idx = int(sys.argv[2])
T = dict(L); out = []; n = 1
def ts(x): h=int(x//3600); m=int(x%3600//60); s=x%60; return f"{h:02}:{m:02}:{int(s):02},{int((s%1)*1000):03}"
for key, t0 in TL['voice']:
    txt = T[key].replace('...', ',').replace(',,', ','); dur = d[key][idx]
    # quebra em blocos de até 2 linhas x 38 caracteres, tempo proporcional ao nº de caracteres
    lines = textwrap.wrap(txt, 38); blocks = [lines[i:i+2] for i in range(0, len(lines), 2)]
    total = sum(len(' '.join(b)) for b in blocks); t = t0
    for b in blocks:
        dt = dur * len(' '.join(b)) / total
        out.append(f"{n}\n{ts(t)} --> {ts(t+dt-0.05)}\n" + '\n'.join(b) + "\n"); n += 1; t += dt
open(sys.argv[3], 'w').write('\n'.join(out))
