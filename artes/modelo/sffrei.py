import cv2,numpy as np,subprocess,math,random
# pins: rostos recortados do desenho
a=cv2.imread('fgp_cut.png',-1)
def pin(n,pts):
    P=np.float32([[(320+x/4)*3.2,(20+y/4)*3.2] for x,y in pts]);x0,y0=(P.min(0)-30).astype(int).clip(0);x1,y1=(P.max(0)+30).astype(int)
    c=a[y0:y1,x0:x1].astype(np.float32);m=np.zeros(c.shape[:2],np.uint8);cv2.fillPoly(m,[np.int32(P-[x0,y0])],255,cv2.LINE_AA)
    al=c[...,3]*(m/255.);S=1.5;f=lambda v:cv2.resize(v,None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC)
    c=f(c[...,:3]).clip(0,255);al=f(al).clip(0,255);s=cv2.GaussianBlur(c,(0,0),3);c=(c+(c-s)*.6).clip(0,255)
    p=70;c=cv2.copyMakeBorder(c,p,p,p,p,cv2.BORDER_CONSTANT);al=cv2.copyMakeBorder(al,p,p,p,p,cv2.BORDER_CONSTANT)/255
    d=lambda r:cv2.GaussianBlur(cv2.dilate(al,cv2.getStructuringElement(2,(2*r+1,2*r+1))),(0,0),2.2)
    o1=d(17);o2=d(27)
    gy=cv2.GaussianBlur(o2,(0,0),7);l=np.roll(gy,(5,5),(0,1))-np.roll(gy,(-5,-5),(0,1));rim=np.clip(118-l*230,40,235)[...,None]*np.float32([.93,.97,1.])   # aro de metal
    im=rim*(1-o1[...,None])+np.float32([16,18,20])*o1[...,None];im=im*(1-al[...,None])+c*al[...,None]
    h,w=al.shape;yy,xx=np.mgrid[0:h,0:w];gl=np.exp(-(((xx/w)*.8+(yy/h)*.6-.42)/.07)**2)*.13*al;im=255-(255-im)*(1-gl[...,None])        # reflexo do esmalte
    cv2.imwrite(n+'.png',np.dstack([im.clip(0,255),o2*255]).astype(np.uint8));return w,h
S1=pin('pin1',[(60,30),(740,30),(740,560),(690,600),(645,665),(606,684),(562,745),(502,808),(455,846),(400,857),(345,849),(290,810),(225,753),(184,700),(173,640),(60,640)])
S2=pin('pin2',[(1000,200),(1720,200),(1720,860),(1640,892),(1582,893),(1560,955),(1440,1015),(1370,1040),(1300,1051),(1235,1046),(1190,1005),(1110,880),(1000,700)])
F='ft2/eb-garamond/package/files/eb-garamond-latin-';C='ft2/cinzel/package/files/cinzel-latin-700-normal.woff2'
CS=f'''<!DOCTYPE html><meta charset="utf-8"><style>@font-face{{font-family:CZ;src:url({C})}}@font-face{{font-family:CG;src:url(cg.ttf)}}@font-face{{font-family:GI;font-style:italic;src:url({F}500-italic.woff2)}}
body{{margin:0}}.p{{position:relative;width:1080px;height:1350px;overflow:hidden;background:radial-gradient(ellipse 75% 65% at 50% 42%,#45413e,#34312f 62%,#282625)}}.p>*{{position:absolute}}svg{{position:absolute;left:0;top:0}}.t{{font-family:GI;font-style:italic;color:#efe6d6;margin:0;white-space:nowrap}}.t b{{font-weight:500;color:#e2bd84}}</style>'''
def p(x,y,fs,lh,t,ex=''):return f'<p class="t" style="left:{x}px;top:{y}px;font-size:{fs}px;line-height:{lh}px;{ex}">{t}</p>'
cen='width:1080px;text-align:center'
sv=lambda b,ex='':f'<svg width="1080" height="1350" viewBox="0 0 1080 1350" style="{ex}">{b}</svg>'
LG='<img src="lgw.svg" style="left:490px;top:1262px;width:100px;opacity:.8">'
def tracos(cx,cy=430):
    r=random.Random(7);b=''
    for i in range(64):
        t=i/64*6.2832+r.uniform(-.018,.018);u=r.uniform(385,440)+(i%2)*70
        while u<1500:
            L=r.uniform(90,240);v=u+L;w=r.uniform(4,7);c,s=math.cos(t),math.sin(t);q=lambda d,o:f'{cx+c*d-s*o:.1f} {cy+s*d+c*o:.1f}'
            b+=f'<path d="M{q(u,0)}Q{q(u+L*.4,w)} {q(v,0)}Q{q(u+L*.4,-w)} {q(u,0)}Z"/>';u=v+r.uniform(18,46)
    return sv(f'<g fill="#fff" opacity=".085">{b}</g>')
def cruz(x,y,s,o=.16):return f'<path transform="translate({x} {y}) scale({s})" d="M-5 -30H5V-9H22V1H5V34H-5V1H-22V-9H-5Z" fill="#fff" opacity="{o}"/>'
def boneco(k,x,y,ex='',sy=1105):
    sig=f'<text transform="translate({508 if sy<900 else 505} {sy}) rotate(-89)" font-family="CG" font-size="33" letter-spacing=".5" fill="#e6bd80">chagas_criativo</text>'
    return f'<div style="left:{x:.1f}px;top:{y:.1f}px;width:{1080*k:.1f}px;height:{1350*k:.1f}px;filter:saturate(.86) drop-shadow(0 0 1.6px #f3e8d4) drop-shadow(0 0 1.6px #f3e8d4aa);{ex}"><svg width="{1080*k:.1f}" height="{1350*k:.1f}" viewBox="0 0 1080 1350"><image href="fgp_cut.png" width="1080" height="1350"/>{sig}</svg></div>'
def faixa(cx,cy,R,r,txt,fs):
    A=lambda ang,d:(cx+math.sin(math.radians(ang))*d,cy-math.cos(math.radians(ang))*d);q=lambda P:f'{P[0]:.1f} {P[1]:.1f}'
    m=(R+r)/2;E=86;R2,r2=R-20,r-20
    arc=lambda R,r,a,b:f'M{q(A(a,R))}A{R} {R} 0 {int(b-a>180)} 1 {q(A(b,R))}L{q(A(b,r))}A{r} {r} 0 {int(b-a>180)} 0 {q(A(a,r))}Z'
    st='stroke="#17120e" stroke-width="7" stroke-linejoin="round"'
    b=f'<path d="{arc(R2,r2,E-14,360-E+14)}" fill="url(#f2)" {st}/>'
    for s in(-1,1):b+=f'<path d="M{q(A(s*E,R))}L{q(A(s*(E-13),R2))}L{q(A(s*(E-13),r2))}L{q(A(s*E,r))}Z" fill="#7d5a37" {st}/>'
    b+=f'<path d="{arc(R,r,-E,E)}" fill="url(#f1)" {st}/><path d="{arc(R-9,r+9,-E+2,E-2)}" fill="none" stroke="#9b7448" stroke-width="2.5"/>'
    rt=r+(R-r)/2-fs*.35;x=f'M{q(A(-E,rt))}A{rt} {rt} 0 0 1 {q(A(E,rt))}'
    return sv(f'<defs><radialGradient id="f1" gradientUnits="userSpaceOnUse" cx="{cx}" cy="{cy}" r="{R}"><stop offset="{r/R:.3f}" stop-color="#c79f6e"/><stop offset=".9" stop-color="#e8cba0"/><stop offset="1" stop-color="#d8b583"/></radialGradient><linearGradient id="f2" x2="0" y2="1"><stop stop-color="#c49a69"/><stop offset="1" stop-color="#8d673f"/></linearGradient><path id="ar" d="{x}"/></defs>{b}<text font-family="CZ" font-size="{fs}" letter-spacing="5" fill="#1b1510" text-anchor="middle"><textPath href="#ar" startOffset="50%">{txt}</textPath></text>')
k=.735;ox=540-525*k;oy=1192-1314*k
som=''.join(f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="15" fill="#0b0a09" opacity=".55" filter="url(#bl)"/>' for x,y,w in((ox+385*k,oy+1268*k,210),(ox+690*k,oy+1282*k,190)))
pv=lambda n,S,x,y,h:f'<img src="{n}.png" style="left:{x-h*S[0]/S[1]/2:.0f}px;top:{y}px;height:{h}px;filter:saturate(.86) drop-shadow(9px 14px 9px #000a)">'
T=lambda t,y,fs,c='#e9cda2':f'<div style="left:0;top:{y}px;width:1080px;text-align:center;font:{fs}px/1.1 CZ;color:{c};white-space:nowrap">{t}</div>'
fim='<div style="left:0;top:1120px;width:1080px;height:230px;background:linear-gradient(#2c2a2800,#2c2a28 62%)"></div>'
P={1:tracos(540)+sv(cruz(150,1120,1)+cruz(925,1060,1.25)+cruz(960,150,.8)+cruz(110,210,.9))+faixa(540,432,348,266,'ALEGRIA NO SENHOR',58)+sv('<defs><filter id="bl" x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="7"/></filter></defs>'+som)+boneco(k,ox,oy)+LG,
2:tracos(-540)+sv(cruz(130,300,.9)+cruz(230,1010,1.1)+cruz(960,1090,.8))+pv('pin1',S1,310,420,440)+pv('pin2',S2,775,420,440)+p(60,886,50,60,'Frei Gilson','width:500px;text-align:center;color:#d9cfbf')+p(525,886,50,60,'Padre Edmilson','width:500px;text-align:center;color:#d9cfbf')+LG,
3:sv(cruz(540,118,1.35,.8).replace('#fff','#e2bd84'))+p(0,186,66,82,'“A alegria é <b>rede de amor</b><br>para pescar almas. Um coração<br>alegre é o resultado normal de<br>um coração que <b>arde de amor</b>.”',cen)+T('SANTA TERESA DE CALCUTÁ',540,36)+boneco(1.0,540-530*1.0,600,'',545)+fim+LG,
4:T('Gostou da arte?',104,92)+p(0,226,47,60,'Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.',cen)+'<img src="devsfb.png" style="left:30px;top:490px;width:1020px;filter:drop-shadow(0 18px 20px #0009)"><div style="left:270px;top:1124px;width:540px;height:84px;border-radius:42px;background:linear-gradient(#f0d6ac,#cda16c);text-align:center;font:italic 44px/78px GI;color:#1f1812">Link nos destaques</div>'+LG,
5:p(0,92,50,60,'Para <b>mais artes</b> como essa, siga',cen)+T('Chagas Criativo',172,102)+'<img src="instahd.png" style="left:115px;top:390px;width:850px;filter:drop-shadow(0 22px 24px #0009)">'+fim+LG}
for i in P:open(f'fg{i}.html','w').write(CS+f'<div class="p">{P[i]}</div>')
for q in[subprocess.Popen(['node','g4k.js',f'fg{i}',f'fg{i}.png']) for i in P]:assert q.wait()==0
I=[cv2.resize(cv2.imread(f'fg{i}.png')[...,:3],(800,1000),interpolation=3) for i in P]
cv2.imwrite('z.png',np.hstack(I[:2]));cv2.imwrite('z2.png',np.hstack(I[2:]))
