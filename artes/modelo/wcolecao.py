# story "Nova colecao": todas as artes novas em celulares + espaco pro adesivo de link
import cv2,subprocess,zipfile,numpy as np
from arca import CS
D='position:absolute;margin:0;'
O='''acolitos-vela-e-turibulo papa-leao-xiv sao-carlo-acutis nossa-senhora-aparecida sagrada-familia sao-francisco-e-o-lobo ele-esta-inclinado
sao-carlo-acutis-bandeira medalha-de-sao-bento nossa-senhora-de-guadalupe santa-terezinha-rosas sao-carlo-acutis-heroi sao-joao-evangelista-cruz santuario-de-aparecida
sagrada-familia-lirios nossa-senhora-da-conceicao acolitos coroa-de-nossa-senhora sao-joao-evangelista quadro-de-aparecida ser-pascom'''.split('\n')
Z=zipfile.ZipFile('../celular-novos.zip');F={i.split('/')[-1][:-4]:i for i in Z.namelist() if i.endswith('.jpg')}
F['sao-carlo-acutis-heroi']=None
assert sorted(' '.join(O).split())==sorted(F)
W,H,G=134,290,12;c=''
for r,l in enumerate(O):
    l=l.split();x0=(1080-len(l)*W-(len(l)-1)*G)/2
    for k,n in enumerate(l):
        a=cv2.imdecode(np.frombuffer(Z.read(F[n]) if F[n] else open(f'../wallpapers-novos/celular/{n}.jpg','rb').read(),np.uint8),1);cv2.imwrite(f'nc_{n}.jpg',cv2.resize(a,(520,a.shape[0]*520//a.shape[1]),interpolation=cv2.INTER_AREA),[1,95])
        c+=f'<div style="{D}left:{x0+k*(W+G)}px;top:{520+r*(H+18)}px;width:{W}px;height:{H}px;border-radius:23px;background:#0b0b0b;box-shadow:0 0 0 1.5px #b9a988,0 14px 26px #0007"><img src="nc_{n}.jpg" style="{D}left:4px;top:4px;width:{W-8}px;height:{H-8}px;border-radius:19px;object-fit:cover"><div style="{D}left:{W/2-18}px;top:10px;width:36px;height:10px;border-radius:5px;background:#0b0b0b"></div></div>'
h=CS+f'''<style>body{{margin:0;overflow:hidden}}@font-face{{font-family:IR;src:url(ft/instrument-serif/package/files/instrument-serif-latin-400-normal.woff2)}}@font-face{{font-family:IX;src:url(ft/instrument-serif/package/files/instrument-serif-latin-ext-400-normal.woff2)}}</style><div style="{D}left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:linear-gradient(#17584a,#0c3b33 55%,#06231f)">
<svg style="{D}left:0;top:0" width="1080" height="1920" font-family="IR" text-anchor="middle" fill="#f6f1e4"><text x="540" y="372" font-size="164" fill="#f3cf95" textLength="920" lengthAdjust="spacingAndGlyphs">NOVA COLEÇÃO</text><text x="540" y="470" font-size="50">Wallpapers para celular, tablet e notebook</text>
<text x="540" y="1532" font-size="72">Adquira <tspan fill="#f3cf95">neste link</tspan></text><path d="M540 1552C544 1570 536 1586 540 1608M519 1588C527 1596 534 1603 540 1611C547 1602 554 1595 562 1587" fill="none" stroke="#f3cf95" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>
{c}<img src="lgw.svg" style="{D}left:484px;top:1782px;width:112px"></div>'''
open('wc.html','w').write(h);subprocess.run(['node','rs.js','wc,1080,1920,2'],check=True);z=cv2.imread('wc.png')[...,:3];cv2.imwrite('../nova-colecao-story-21.jpg',z,[1,95]);print(z.shape);cv2.imwrite('zz.png',cv2.resize(z,(1080,1920),interpolation=3))
