# telas finais no traco oficial: gostou da arte (21 wallpapers, nova colecao) + siga Chagas Criativo
import re,subprocess,cv2,numpy as np
from giro import grao
h=open('os4.html').read();sv=h[h.index('<rect width'):h.index('<path id="p"')]
CSS='<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:CG;src:url(cg.ttf)}@font-face{font-family:CZ;src:url(ft4/cinzel/package/files/cinzel-latin-500-normal.woff2)}*{margin:0}svg{display:block}</style><svg width="1080" height="1350" viewBox="0 0 1080 1350" xmlns="http://www.w3.org/2000/svg"><defs><filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="16" stdDeviation="14" flood-color="#3a0709" flood-opacity=".5"/></filter></defs>'
C='#fff6ec';O='#ffd27a'
T=lambda t,y,f,c=C,ls=2,x=540:f'<text x="{x}" y="{y}" text-anchor="middle" font-family="CZ" font-size="{f}" letter-spacing="{ls}" fill="{c}">{t}</text>'
def im(f,w,y):
    a=cv2.imread(f,-1);H=w*a.shape[0]/a.shape[1];return f'<image href="{f}" x="{540-w/2}" y="{y}" width="{w}" height="{H:.0f}" filter="url(#s)"/>'
F=lambda cy,rx,ry:f'<defs><radialGradient id="f"><stop offset=".72" stop-color="#aa3336"/><stop offset="1" stop-color="#aa3336" stop-opacity="0"/></radialGradient></defs><ellipse cx="540" cy="{cy}" rx="{rx}" ry="{ry}" fill="url(#f)"/>'
ALT='<path d="M-5 1254L1085 1064V1360H-5Z" fill="#122646"/><path d="M-5 1254L1085 1064V1094L-5 1300Z" fill="#1c447d"/><path d="M-5 1254L1085 1064" stroke="#050507" stroke-width="5"/>'
LG=lambda y=1262:f'<image href="lgw.svg" x="490" y="{y}" width="100" height="60"/>'
a=CSS+sv+F(250,640,260)+T('GOSTOU DA ARTE?',178,86)+T('NOVA COLEÇÃO',262,48,O,6)+T('21 WALLPAPERS CATÓLICOS',326,42)+T('CELULAR, TABLET E COMPUTADOR',380,33,C,1.5)+ALT+im('devost.png',1000,455)+f'<rect x="250" y="1136" width="580" height="88" rx="44" fill="{C}" stroke="#050507" stroke-width="5"/>'+T('LINK NOS DESTAQUES',1194,38,'#96272a',1)+LG()+'</svg>'
b=CSS+sv+F(200,660,210)+T('PARA MAIS ARTES COMO ESSA, SIGA',150,39)+T('CHAGAS CRIATIVO',262,92)+im('instahd.png',800,330)+ALT+T('@chagas_criativo',1240,40,C,1).replace('font-family="CZ"','font-family="CG"')+LG(1268)+'</svg>'
v=[]
for n,x,o in(('of1',a,'jesus-2027-final-1-gostou-da-arte-4k'),('of2',b,'jesus-2027-final-2-siga-chagas-criativo-4k')):open(n+'.html','w').write(x)
P=[subprocess.Popen(['node','g4k.js',n,n+'.png']) for n in('of1','of2')]
for p in P:assert p.wait()==0
for n,o in(('of1','jesus-2027-final-1-gostou-da-arte-4k'),('of2','jesus-2027-final-2-siga-chagas-criativo-4k')):
    z=grao(cv2.imread(n+'.png'));cv2.imwrite(f'../{o}.jpg',z,[1,95]);print(z.shape);v.append(cv2.resize(z,(1080,1350),interpolation=3))
cv2.imwrite('z.png',np.hstack(v))
