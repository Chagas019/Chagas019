import subprocess,cv2,numpy as np,sys
from concurrent.futures import ThreadPoolExecutor
F='ft2/eb-garamond/package/files/eb-garamond-latin-'
CS=f'''<!DOCTYPE html><meta charset="utf-8"><style>@font-face{{font-family:GN;src:url({F}500-normal.woff2)}}@font-face{{font-family:CG;src:url(cg.ttf)}}
*{{margin:0;padding:0}}body{{margin:0;background:#15100e}}.p{{position:relative;overflow:hidden;background:#15100e;color:#dccfbf;font-family:GN}}.p>*{{position:absolute}}.t{{white-space:nowrap}}b{{font-weight:500;color:#e0b673}}</style>'''
pg=lambda b,w=1080,h=1350:CS+f'<div class="p" style="width:{w}px;height:{h}px">{b}</div>'
LG='<img src="lgw.svg" style="left:492px;top:1262px;width:96px;opacity:.8">'
def tx(t,y,fs,lh=None,ls=0,al='center',x=0,w=1080,c=''):return f'<p class="t" style="left:{x}px;top:{y}px;width:{w}px;text-align:{al};font-size:{fs}px;line-height:{lh or fs*1.2}px;letter-spacing:{ls}px;text-indent:{ls if al=="center" else 0}px;{c}">{t}</p>'
AR=5763/1998
def fig(cx,y,h,ass=True):  # cabeca centrada em cx
    w=h/AR;x=cx-w*.468
    s=f'<svg style="left:{x-w*.1}px;top:{y+h*.93}px" width="{w*1.2}" height="{h*.1}" viewBox="0 0 120 30" preserveAspectRatio="none"><ellipse cx="56" cy="15" rx="54" ry="11" fill="#2a221d"/></svg><img src="calu.png" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px">'
    if ass:s+=f'<span style="left:{x+w*.265}px;top:{y+h*.655}px;font:{h*.021}px CG;color:#f1ebe0;opacity:.9;transform:rotate(80deg);transform-origin:0 50%;white-space:nowrap">chagas_criativo</span>'
    return s
def cenaA(w,h,fh,y,s,cx=None):  # titulo atras da cabeca
    cx=cx or w/2+24;g=108*s;by=y+fh*.055
    return (tx('SÃO CARLO',y-92*s,46*s,ls=22*s,x=cx-w/2,w=w,c='opacity:.85')+
      f'<p class="t" style="right:{w-cx+g}px;top:{by}px;font-size:{178*s}px;line-height:{130*s}px">ACU</p><p class="t" style="left:{cx+g}px;top:{by}px;font-size:{178*s}px;line-height:{130*s}px;letter-spacing:{16*s}px">TIS</p>'+fig(cx,y,fh))
cap=lambda:0
foto=lambda sc,x,y:f'<img src="cachuva.jpg" style="left:{x}px;top:{y}px;width:{1001*sc}px;height:{1572*sc}px">'
def fim(dev):return {4:tx('GOSTOU DA ARTE?',96,92,ls=4)+tx('Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.',222,45,59)+f'<img src="{dev}" style="left:30px;top:470px;width:1020px;filter:drop-shadow(0 14px 26px #000)"><div style="left:270px;top:1090px;width:540px;height:84px;border-radius:42px;background:#dccfbf;text-align:center;font:41px/80px GN;color:#15100e">Link nos destaques</div>'+LG,
 5:tx('Para <b>mais artes</b> como essa, siga',84,46)+tx('CHAGAS CRIATIVO',150,92,ls=4)+'<img src="instahd.png" style="left:115px;top:372px;width:850px;filter:drop-shadow(0 0 26px #fff3)"><div style="left:0;top:1090px;width:1080px;height:260px;background:linear-gradient(#15100e00,#15100e 62%)"></div>'+LG}
A={1:cenaA(1080,1350,985,236,1)+LG,
 2:fig(585,120,3300,False)+'<span style="left:437px;top:1200px;font:37px CG;color:#f6e9dc;opacity:.92;transform:rotate(-3deg)">chagas_criativo</span>',
 3:'<img src="calu_ink.png" style="left:330px;top:60px;width:1130px;opacity:.10">'+fig(0,330,2500,False)+tx('São Carlo Acutis, amigo dos jovens,<br>ensina-nos a amar a Eucaristia,<br>a rezar o terço com fé<br>e a usar a internet para o bem.<br>Que sejamos originais, e não fotocópias,<br>no caminho para o Céu.<br><br>Amém!',330,41,62,al='left',x=370,w=690)+LG.replace('492','900')}
gr=lambda c:f'<div style="left:0;top:0;width:1080px;height:1350px;background:{c}"></div>'
B={1:foto(1.0795,0,-190)+gr('linear-gradient(#0a0a0c00 62%,#0a0a0ce8 84%,#0a0a0c)')+tx('SÃO CARLO',1010,44,ls=22,c='opacity:.88')+tx('ACUTIS',1040,196,ls=16)+LG,
 2:foto(2.0,-470,-1125)+'<span style="left:726px;top:1262px;font:34px CG;color:#f1ebe0;opacity:.75">chagas_criativo</span>',
 3:foto(2.0,-830,-1060)+gr('linear-gradient(90deg,#0d0c0e00 12%,#0d0c0ee6 42%,#0d0c0e 58%)')+tx('“Todos nascem<br>como originais,<br>mas muitos morrem<br>como fotocópias.”',430,60,82,al='left',x=480,w=600)+tx('São Carlo Acutis',800,38,al='left',x=480,w=560,c='color:#e0b673')+LG.replace('492','480')}
def run():
    for n,t in(('A',{'p':cenaA(1080,2340,1290,790,1.0),'t':cenaA(1080,1538,1010,330,1.0),'l':cenaA(1920,1200,900,215,1.0,900)}),('B',{'p':foto(1.489,-240,0),'t':foto(1.0795,0,-60),'l':foto(1.919,0,-960)})):
        if n not in sys.argv[1]:continue
        for k,(w,h) in dict(p=(1080,2340),t=(1080,1538),l=(1920,1200)).items():open(f'w_{k}.html','w').write(pg(t[k],w,h))
        subprocess.run(f'cp dev.png dev_ant.png; node rs.js w_p,1080,2340,1 w_t,1080,1538,1 w_l,1920,1200,1 && python3 md.py >/dev/null && cp dev.png devc{n}.png; cp dev_ant.png dev.png; cp w_p.html cel{n}.html',shell=True,check=True)
        P={**dict(A=A,B=B)[n],**fim(f'devc{n}.png')}
        for i in P:open(f'k{n}{i}.html','w').write(pg(P[i]))
        J=[subprocess.Popen(['node','g4k.js',f'k{n}{i}',f'k{n}{i}.png']) for i in P]+[subprocess.Popen(['node','rs.js',f'cel{n},1080,2340,2'])]
        for q in J:assert q.wait()==0
        nm=dict(A='carlo-original',B='carlo-chuva')[n]
        def f(a):
            s,o=a;x=cv2.imread(s)[...,:3].astype(np.float32);g=cv2.GaussianBlur(np.random.default_rng(1).normal(0,1,x.shape[:2]).astype(np.float32),(0,0),1.3)
            x=np.clip(x+(g/g.std()*2)[...,None],0,255).astype(np.uint8);cv2.imwrite(o,x,[1,95]);return x.shape,cv2.resize(x,(int(x.shape[1]*1000/x.shape[0]),1000),interpolation=3)
        with ThreadPoolExecutor(3) as e:R=list(e.map(f,[(f'k{n}{i}.png',f'../{nm}-4k-{i}.jpg') for i in P]+[(f'cel{n}.png',f'../{nm}-celular.jpg')]))
        print(n,[r[0] for r in R]);cv2.imwrite(f'z{n}.png',np.hstack([r[1] for r in R[:3]]));cv2.imwrite(f'y{n}.png',np.hstack([r[1] for r in R[3:]]))
if __name__=='__main__':run()
