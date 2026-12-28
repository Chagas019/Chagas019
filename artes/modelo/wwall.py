# wallpapers do post Wellington (chute e frase) nos 3 aparelhos, com respiro e logo
import cv2,subprocess,os,zipfile
from arca import CS
from giro import grao
s0=open('wquero.py').read();i=s0.index("F='");j=s0.index("def tela");exec(s0[i:j])
i=s0.index("fr='");j=s0.index("\ntab=");fr=s0[s0.index('font-family="II"',i):j-1]
TAM={'celular':(645,1398),'tablet':(834,1112),'notebook':(1280,800)}
#            nome(base,larg) fig(topo,w) logo(y,larg)
CH={'celular':(502,520,532,617,1112,78),'tablet':(222,570,250,730,935,84),'notebook':(152,490,172,560,698,74)}
#            texto(x,y0,k) fig(xc,topo,alt) logo
FR={'celular':(70,372,.655,478,708,350,1112,78),'tablet':(130,150,.74,612,512,400,965,84),'notebook':(245,190,.74,985,135,500,698,74)}
J=[]
for t,(W,H) in TAM.items():
    lg=lambda y,w:f'<img src="lgw.svg" style="{D}left:{W/2-w/2}px;top:{y}px;width:{w}px;filter:brightness(0);opacity:.8">'
    b,nw,ft,w,ly,lw=CH[t];a=nome(W/2,b,nw)+fig('wa',W/2-w*.503,ft-w*.2833,w)+lg(ly,lw)
    x,y0,k,xc,tp,hh,ly2,lw2=FR[t];w2=hh/.647
    c=f'<svg style="{D}left:0;top:0;overflow:visible" width="{W}" height="{H}"><g transform="translate({x-110*k} {y0-270*k}) scale({k})" {fr.replace("</svg>","</g></svg>")}'+fig('wb',xc-w2*.488,tp-w2*.4233,w2)+lg(ly2,lw2)
    for n,q in(('wellington-chute',a),('wellington-frase',c)):
        f=f'ww_{n}_{t}';open(f+'.html','w').write(CS+f'<style>body{{margin:0;overflow:hidden}}@font-face{{font-family:II;src:url(ft/instrument-serif/package/files/instrument-serif-latin-400-italic.woff2)}}@font-face{{font-family:AB;src:url(fab/package/files/archivo-black-latin-400-normal.woff2)}}</style><svg width="0" height="0" style="position:absolute"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8f7a6a"/><stop offset="1" stop-color="#3f2f27"/></linearGradient></defs></svg><div style="{D}left:0;top:0;width:{W}px;height:{H}px;overflow:hidden;isolation:isolate;{F}">{q}</div>');J.append((f,n,t,W,H))
assert subprocess.run(['node','rs.js']+[f'{f},{W},{H},3' for f,_,_,W,H in J]).returncode==0
os.makedirs('../wellington-wallpapers',exist_ok=True);import numpy as np;v=[]
z=zipfile.ZipFile('../wellington-wallpapers.zip','w')
for f,n,t,W,H in J:
    o=grao(cv2.imread(f+'.png')[...,:3]);p=f'../wellington-wallpapers/{n}-{t}.jpg';cv2.imwrite(p,o,[1,94]);z.write(p,f'{t}/{n}.jpg');print(p,o.shape);v.append(cv2.resize(o,(int(W*900/H),900),interpolation=3))
z.close();cv2.imwrite('zz.png',np.vstack([np.hstack(v[:4]),cv2.copyMakeBorder(np.hstack(v[4:]),0,0,0,max(0,sum(q.shape[1] for q in v[:4])-sum(q.shape[1] for q in v[4:])),0)]) if sum(q.shape[1] for q in v[:4])>=sum(q.shape[1] for q in v[4:]) else np.vstack([cv2.copyMakeBorder(np.hstack(v[:4]),0,0,0,sum(q.shape[1] for q in v[4:])-sum(q.shape[1] for q in v[:4]),0),np.hstack(v[4:])]))
