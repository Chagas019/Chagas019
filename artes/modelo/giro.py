import subprocess,sys,cv2,numpy as np,math
from concurrent.futures import ThreadPoolExecutor
from fontTools.ttLib import TTFont
from PIL import ImageFont
src=open('acopost.py').read();exec(src[:src.index("def bon(")])
AB='ft/ab6/package/files/archivo-black-latin-400-normal.woff2'
t_=TTFont(AB);t_.flavor=None;t_.save('ft/ab.ttf');AF=ImageFont.truetype('ft/ab.ttf',200)
BG='linear-gradient(165deg,#ece4d2,#d3c4b0 48%,#a8937f)'
CS=CS.replace('linear-gradient(#efebdf,#ebe5d8 55%,#d9d1c4)',BG).replace(".p>*{position:absolute}",".p>*,.p img,.p span{position:absolute}").replace('</style>',f"@font-face{{font-family:AB;src:url({AB})}}</style>")
def giro(t,cx,cy,rx,ry,a0,a1,f0,f1,esp=1.06):  # titulo que gira e cresce
    L=[];n=2000;A=np.linspace(a0,a1,n);px=cx+rx*np.cos(np.radians(A));py=cy+ry*np.sin(np.radians(A));d=np.r_[0,np.cumsum(np.hypot(np.diff(px),np.diff(py)))];T=d[-1]
    w=[AF.getlength(c)/200 if c!=' ' else .34 for c in t]
    # escala para caber no arco
    def anda(k):
        s=0;o=[]
        for c,l in zip(t,w):
            f=(f0+(f1-f0)*(min(s/T,1))**1.35)*k;m=s+f*l*esp/2;o.append((c,m,f));s+=f*l*esp
        return s,o
    lo,hi=.2,4
    for _ in range(40):
        k=(lo+hi)/2;lo,hi=(k,hi) if anda(k)[0]<T else (lo,k)
    g=''
    for c,m,f in anda(lo)[1]:
        i=min(np.searchsorted(d,m),n-1);th=A[i];r=math.degrees(math.atan2(-ry*math.cos(math.radians(th)),rx*math.sin(math.radians(th))));u=min(m/T,1)
        if c!=' ':g+=f'<text transform="translate({px[i]:.1f} {py[i]:.1f}) rotate({r:.1f})" text-anchor="middle" font-family="AB" font-size="{f:.1f}" fill="{I}" opacity="{.32+.62*min(u*1.6,1):.2f}">{c}</text>'
    for dx,op in((14,.30),(-0,.0),(-128,.22)):
        if op:
            q=f1/110 if dx<0 else 1;P_=' '.join(f'{cx+(rx-dx*(.35+.65*j/60))*math.cos(math.radians(a0+(a1-a0)*j/60)):.1f},{cy+(ry-dx*(.35+.65*j/60))*math.sin(math.radians(a0+(a1-a0)*j/60)):.1f}' for j in range(61))
            g+=f'<polyline points="{P_}" fill="none" stroke="#fff" stroke-width="2" opacity="{op}"/>'
    return g
som=lambda cx,y,rx,ry=26:f'<ellipse cx="{cx}" cy="{y}" rx="{rx}" ry="{ry}" fill="#5b4a3e" opacity=".42"/>'
def folha(x,y,s,r=-9):  # folha voando
    v=''.join(f'<path d="M{118+(i%2)*14} {yy}H{118+l}" stroke="#fff" stroke-width="4" opacity=".75"/>' for i,(yy,l) in enumerate(((-96,120),(-52,190),(-6,150),(44,210),(92,110))))
    li=''.join(f'<path d="M-66 {yy}H{66 if i%3 else 40}" stroke="#a79c90" stroke-width="6"/>' for i,yy in enumerate((-96,-74,-52,44,66,88)))
    return f'<g transform="translate({x} {y}) scale({s}) rotate({r})" stroke-linecap="round" fill="none">{v}<path d="M-92 -128H64L94 -98V130H-92Z" transform="translate(9 9)" fill="#5b4a3e" opacity=".3"/><path d="M-92 -128H64L94 -98V130H-92Z" fill="#f7f3ea" stroke="{I}" stroke-width="7" stroke-linejoin="round"/><path d="M64 -128V-98H94" fill="#ddd5c7" stroke="{I}" stroke-width="6" stroke-linejoin="round"/>{li}<text x="0" y="16" text-anchor="middle" font-family="CG" font-size="45" fill="#a3202a">FOTOCÓPIA</text></g>'
def casulo(x,y,s,topo):  # pecado preso na teia
    t='';R0=100
    for i in range(8):
        a=math.pi*i/8;t+=f'<path d="M{-R0*math.cos(a):.0f} {-R0*math.sin(a):.0f}L{R0*math.cos(a):.0f} {R0*math.sin(a):.0f}"/>'
    for r in(36,62,86):
        p=[(r*math.cos(math.pi*i/8),r*math.sin(math.pi*i/8)) for i in range(17)];t+='<path d="M%.1f %.1f'%p[0]+''.join(f'Q{(a[0]+b[0])*.41:.1f} {(a[1]+b[1])*.41:.1f} {b[0]:.1f} {b[1]:.1f}' for a,b in zip(p,p[1:]))+'"/>'
    return f'<path d="M{x} {topo}L{x} {y-100*s}" stroke="{I}" stroke-width="{7*s}"/><path d="M{x} {topo}L{x} {y-98*s}" stroke="#fbf8f0" stroke-width="{3.6*s}"/><g transform="translate({x} {y}) scale({s})"><circle cx="9" cy="10" r="102" fill="#5b4a3e" opacity=".3"/><circle r="102" fill="#3a2f2c" stroke="{I}" stroke-width="7"/><g fill="none" stroke="#fbf8f0" stroke-width="3" opacity=".9">{t}</g><path d="M-112 -27Q0 -38 112 -27L108 28Q0 38 -108 28Z" fill="#f7f3ea" stroke="{I}" stroke-width="6" stroke-linejoin="round"/><text y="17" text-anchor="middle" font-family="CG" font-size="52" fill="#a3202a">PECADO</text></g>'
im=lambda f,x,y,w,h,ex='':f'<image href="{f}" x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" {ex}/>'
sig=lambda x,y,f,r=0,c='#f4eee2':f'<text transform="translate({x:.1f} {y:.1f}) rotate({r})" font-family="CG" font-size="{f:.1f}" fill="{c}">chagas_criativo</text>'
def carlo(x,y,k,s=True):
    o=im('calu.png',x,y,1998*k,5763*k)+f'<text transform="translate({x+1235*k:.1f} {y+3060*k:.1f}) rotate(-85)" font-family="CG" font-size="{158*k:.1f}" fill="#3b3432">ORIGINAL</text>'
    return o+(sig(x+632*k,y+2350*k,82*k,-3) if s else '')
def aranha(x,y,k,s=True):
    return im('caspi.png',x,y,1936*k,2680*k)+(sig(x+232*k,y+1560*k,62*k,5) if s else '')
k=985/5763;kb=.345
N1=sv(som(560,1190,250)+carlo(556-1998*k*.468,214,k)+giro('SÃO CARLO ACUTIS',552,640,456,418,212,68,30,118)+folha(918,560,.36))
# fio de teia sai das costas
bx,by=232,222
N2=sv(f'<path d="M{bx+1236*kb:.0f} {by+520*kb:.0f}Q{bx+1290*kb+20:.0f} 180 {bx+1290*kb+110:.0f} -10" fill="none" stroke="#fbf8f0" stroke-width="5"/>'+som(550,by+2510*kb,300,26)+aranha(bx,by,kb)+giro('SÃO CARLO ACUTIS',548,740,474,482,206,52,32,122)+casulo(968,520,.42,-10))
esc='#15100e'
def orac(img,ink,txt,x=400):return f'<div style="left:0;top:0;width:1080px;height:1350px;background:{esc}"></div>'+sv(f'<g opacity=".11">{ink}</g>'+img)+p(x,372,41,62,txt,'color:#dccfbf')+LG.replace('left:490px','left:900px').replace('brightness(0)','none')
q=.62;w_=.47
A={1:N1+LG,2:sv(folha(858,640,1.25)+carlo(-560,-1090,.6,False)+sig(262,945,44,84))+LG.replace('left:490px','left:900px'),
3:orac(im('calu.png',-405,330,867,2500),im('calu_ink.png',330,60,1130,1130*5763/1998),'São Carlo Acutis, amigo dos jovens,<br>ensina-nos a amar a Eucaristia,<br>a rezar o terço com fé<br>e a usar a internet para o bem.<br>Que sejamos originais,<br>e não fotocópias,<br>no caminho para o Céu.<br><br>Amém!')}
B={1:N2+LG,2:sv(casulo(912,330,1.12,-10)+aranha(-150,300,q,False)+sig(22,1262,38,5)),
3:orac(f'<g transform="translate({1936*w_-470} 430) scale(-1 1)">'+im('caspi.png',0,0,1936*w_,2680*w_)+'</g>',im('caspi_ink.png',330,120,1060,1060*2680/1936),'São Carlo Acutis,<br>quando o peso for grande,<br>ensina-nos a parar e rezar.<br>Que a nossa força<br>venha da Eucaristia<br>e que a coragem de todo herói<br>comece de joelhos.<br><br>Amém!',450)}
def fim(dv):return {4:sv(N('GOSTOU DA ARTE?',540,196,94,'middle',1.3))+p(0,234,45,59,'Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.',cen)+f'<img src="{dv}" style="left:30px;top:490px;width:1020px;filter:drop-shadow(0 18px 18px #3a2a2055)"><div style="left:270px;top:1124px;width:540px;height:84px;border-radius:42px;background:{I};text-align:center;font:41px/80px GN;color:#f6efe0">Link nos destaques</div>'+LG,
5:p(0,92,48,60,'Para <b>mais artes</b> como essa, siga',cen)+sv(N('CHAGAS CRIATIVO',540,286,100,'middle',1.3))+'<img src="instahd.png" style="left:115px;top:396px;width:850px;filter:drop-shadow(0 22px 22px #3a2a2055);-webkit-mask:linear-gradient(#000 74%,#0000 88%)">'+LG}
def wl(n,W,H,e,x,y,C):open(n+'.html','w').write(CS+f'<div class="p" style="width:{W}px;height:{H}px"><div style="left:{x}px;top:{y}px;width:1080px;height:1350px;transform-origin:0 0;transform:scale({e})">{C}</div></div>')
def grao(a,s=1):
    a=a[...,:3].astype(np.float32);g=cv2.GaussianBlur(np.random.default_rng(s).normal(0,1,a.shape[:2]).astype(np.float32),(0,0),1.3);return np.clip(a+(g/g.std()*2)[...,None],0,255).astype(np.uint8)
if __name__=='__main__':
    for n,C,PP,nm in(('A',N1,A,'carlo-giro'),('B',N2,B,'aranha-giro')):
        if n not in sys.argv[1]:continue
        C=C.replace('-10"','-900"').replace(f'M968 -10',f'M968 -900')
        C=C.replace('<svg ','<svg style="overflow:visible" ')
        wl('w_p',1080,2340,1,0,600,C);wl('w_t',1080,1538,1,0,110,C);wl('w_l',1920,1200,.9,474,-30,C);wl('cel'+n,1080,2340,1,0,640,C)
        subprocess.run(f'cp dev.png dev_ant.png; node rs.js w_p,1080,2340,1 w_t,1080,1538,1 w_l,1920,1200,1 cel{n},1080,2340,2 && python3 md.py >/dev/null && cp dev.png devg{n}.png; cp dev_ant.png dev.png',shell=True,check=True)
        PP={**PP,**fim(f'devg{n}.png')}
        for i in PP:open(f'g{n}{i}.html','w').write(CS+f'<div class="p">{PP[i]}</div>')
        for z in[subprocess.Popen(['node','g4k.js',f'g{n}{i}',f'g{n}{i}.png']) for i in PP]:assert z.wait()==0
        def f(a):
            o=grao(cv2.imread(a[0]));cv2.imwrite(a[1],o,[1,95]);return o.shape,cv2.resize(o,(int(o.shape[1]*1000/o.shape[0]),1000),interpolation=3)
        with ThreadPoolExecutor(3) as e:Q=list(e.map(f,[(f'g{n}{i}.png',f'../{nm}-4k-{i}.jpg') for i in PP]+[(f'cel{n}.png',f'../{nm}-celular.jpg')]))
        print(n,[x[0] for x in Q]);cv2.imwrite(f'z{n}.png',np.hstack([x[1] for x in Q[:3]]));cv2.imwrite(f'y{n}.png',np.hstack([x[1] for x in Q[3:]]))
