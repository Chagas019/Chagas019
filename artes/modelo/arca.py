# Arca de Noe no traco do Chagas: capa, historia, oracao, venda e siga
import subprocess,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
from giro import grao
a=cv2.imread('arca.png',-1);n,l,s,_=cv2.connectedComponentsWithStats((a[...,3]>60).astype(np.uint8))
g=[i for i in range(1,n) if s[i][1]+s[i][3]<a.shape[0]*.16 and s[i][0]>a.shape[1]*.65];m=cv2.dilate(np.isin(l,g).astype(np.uint8),np.ones((25,25),np.uint8))
def corta(x,o):ys,xs=np.nonzero(x[...,3]>8);x=x[ys.min():ys.max()+1,xs.min():xs.max()+1];cv2.imwrite(o,x);return x.shape[1]/x.shape[0]
p=a.copy();p[...,3]*=m;b=a.copy();b[...,3]*=1-m;PR=corta(p,'arca_p.png');BR=corta(b,'arca_b.png');print(PR,BR)
CS='''<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:IS;src:url(ft2/instrument-serif/package/files/instrument-serif-latin-400-normal.woff2)}@font-face{font-family:CG;src:url(cg.ttf)}
*{margin:0}.p{position:relative;overflow:hidden;width:1080px;height:1350px;background:linear-gradient(#127a76,#0b6461 34%,#04504e 66%,#013433)}.p *{position:absolute}.p b,.p br{position:static;font-weight:400;color:#f3cf95}.t{font-family:IS;color:#f6f1e4;white-space:nowrap;left:90px;letter-spacing:.4px}svg{left:0;top:0;overflow:visible}</style>'''
def dupla(cx,y,w):return f'<img src="lgw.svg" style="left:{cx-w*1.52}px;top:{y}px;width:{w}px;opacity:.9"><div style="left:{cx-w*.26}px;top:{y+w*.06}px;width:{max(1.5,w*.016)}px;height:{w*.6}px;background:#f6f1e4;opacity:.5"></div><img src="sac.png" style="left:{cx}px;top:{y-w*.06}px;width:{w*1.44}px;opacity:.92">'
LG=dupla(540,1264,88)
def TX(t,x,y,f,L,anc='start'):return f'<svg width="1080" height="1350"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#fbe3b4"/><stop offset="1" stop-color="#e2ab63"/></linearGradient></defs><text x="{x}" y="{y}" font-family="IS" font-size="{f}" text-anchor="{anc}" fill="url(#g)" textLength="{L}" lengthAdjust="spacingAndGlyphs">{t}</text></svg>'
def ark(x,y,w,som=1):return f'<img src="arca_b.png" style="left:{x}px;top:{y}px;width:{w}px;{"filter:drop-shadow(0 -6px 20px #00201fcc)" if som else ""}"><span style="left:{x+w*.30}px;top:{y+w*.352}px;font:{w*.045}px CG;color:#f3cf95;transform:rotate(-15deg);white-space:nowrap">chagas_criativo</span>'
pom=lambda x,y,w,f='':f'<img src="arca_p.png" style="left:{x}px;top:{y}px;width:{w}px;{f}">'
t=lambda s,y,f,lh,ex='':f'<p class="t" style="top:{y}px;font-size:{f}px;line-height:{lh}px;{ex}">{s}</p>'
C='text-align:center;left:0;width:1080px;'
capa=t('NO MEIO DA TEMPESTADE,',108,66,70)+TX('CONFIA',84,478,370,912)+pom(822,32,160)+ark(200,430,680)
frase=t('Deus se lembrou de Noé.<br><b>Ele também se lembra de você.</b>',1122,48,55,C)
P={1:capa+frase+LG,
2:t('A MESMA ÁGUA',92,126,120)+t('<b>LEVANTOU A ARCA</b>',206,126,120)+t('Choveu quarenta dias e quarenta noites.<br>As águas cobriram tudo, mas foram elas<br>que ergueram a arca acima da terra.<br>O que parecia o fim era o caminho.',372,50,64)+t('Gênesis 7,12-17',650,36,44,'color:#f3cf95')+pom(838,572,120)+ark(395,680,550)+LG,
3:pom(420,250,760,'opacity:.09;filter:brightness(0) invert(1)')+t('ORAÇÃO NA<br><b>TEMPESTADE</b>',84,122,132)+t('Senhor, quando as águas subirem<br>e eu não enxergar a terra firme,<br>lembra-te de mim,<br>como te lembraste de Noé.<br>Guarda a minha casa e a minha família.<br>Dá-me paciência para esperar<br>e fé para continuar no barco.<br>Que a tua paz volte até nós<br>como a pomba com o ramo de oliveira.',392,50,68)+t('<b>Amém!</b>',1042,84,90)+LG,
4:t('GOSTOU DA ARTE?',88,124,124,C+'color:#f3cf95')+t('Comenta aqui <b>EU QUERO</b> e receba<br>as <b>artes grátis</b> para iPhone, celular,<br>tablet e computador.',232,50,60,C)+'<img src="devar.png" style="left:30px;top:480px;width:1020px;filter:drop-shadow(0 14px 18px #001a1999)"><div style="left:215px;top:1112px;width:650px;height:96px;border-radius:48px;background:#f3cf95;text-align:center;font:58px/92px IS;color:#013433;white-space:nowrap">Comenta “EU QUERO”</div>'+LG,
5:t('Para <b>mais artes</b> como essa, siga',150,58,66,C)+'<img src="lgw.svg" style="left:400px;top:300px;width:280px">'+TX('CHAGAS CRIATIVO',540,632,128,820,'middle')+'<div style="left:300px;top:705px;width:200px;height:2px;background:#f3cf95;opacity:.55"></div><div style="left:580px;top:705px;width:200px;height:2px;background:#f3cf95;opacity:.55"></div>'+t('e',664,62,70,C+'color:#f3cf95')+'<img src="sac.png" style="left:350px;top:788px;width:380px">'+TX('SACRALIS STÚDIO',540,1150,128,820,'middle')}
def wl(n,W,H,e,x,y):open(n+'.html','w').write(CS+f'<div class="p" style="width:{W}px;height:{H}px"><div style="left:{x}px;top:{y}px;width:1080px;height:1350px;transform-origin:0 0;transform:scale({e})">{capa}</div>{dupla(W/2,y+e*1160,105)}</div>')
wl('w_p',1080,2340,.86,76,620);wl('w_t',1080,1538,.92,43,190);wl('w_l',1920,1200,.82,517,60)
if __name__=='__main__':
    subprocess.run('cp dev.png dev_ant.png; node rs.js w_p,1080,2340,1 w_t,1080,1538,1 w_l,1920,1200,1 && python3 md.py >/dev/null 2>&1 && cp dev.png devar0.png; python3 limpa.py devar0.png devar.png; cp dev_ant.png dev.png',shell=True,check=True)
    import sys;P={int(k):P[int(k)] for k in sys.argv[1:]} or P
    for i in P:open(f'ar{i}.html','w').write(CS+f'<div class="p">{P[i]}</div>')
    for z in[subprocess.Popen(['node','g4k.js',f'ar{i}',f'ar{i}.png']) for i in P]:assert z.wait()==0
    def f(i):o=grao(cv2.imread(f'ar{i}.png'));cv2.imwrite(f'../arca-de-noe-4k-{i}.jpg',o,[1,95]);return o.shape,cv2.resize(o,(880,1100),interpolation=3)
    with ThreadPoolExecutor(3) as e:Q=list(e.map(f,P))
    print(Q[0][0]);cv2.imwrite('zz.png',np.hstack([q[1] for q in Q]))
