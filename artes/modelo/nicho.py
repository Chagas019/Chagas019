import re,random,math,subprocess,cv2,numpy as np
s=open('apm.py').read();exec(s[:s.index('u=1.53;')])
# ---- mosaico dourado (2160x2700)
def mosaico(f,t,base,seed,cx=.5,cy=.62,amp=.5):
    r=np.random.default_rng(seed);H,W=2700,2160;ny,nx=H//t+1,W//t+1
    yy,xx=np.mgrid[0:ny,0:nx];d=np.hypot((xx/nx-cx)*.9,(yy/ny-cy));L=1.12-d*amp*1.7+r.normal(0,.13,(ny,nx))
    L+=(r.random((ny,nx))>.965)*.38;B=np.array(base,float)[None,None]*L[...,None]+r.normal(0,5,(ny,nx,1))
    a=np.repeat(np.repeat(B,t,0),t,1)[:H,:W];m=np.zeros((t,t));m[:3]=1;m[:,:3]=1;hi=np.zeros((t,t));hi[3:6,3:]=1;hi[3:,3:6]=1
    M=np.tile(m,(ny,nx))[:H,:W,None];I=np.tile(hi,(ny,nx))[:H,:W,None];a=a*(1+.16*I);a=a*(1-M)+np.array([14,34,58])*M
    cv2.imwrite(f,a.clip(0,255).astype(np.uint8),[1,95])
mosaico('mo1.jpg',26,(38,122,178),1);mosaico('mo2.jpg',26,(20,72,120),2,amp=.15);mosaico('mo3.jpg',34,(44,140,200),3,cy=.4)
K='#1a0f05'
def zz(cx,cy,r1,r2,n):
    p=[]
    for i in range(2*n):
        a=math.pi*i/n-math.pi/2;q=r2 if i%2==0 else r1;p.append(f'{cx+q*math.cos(a):.1f} {cy+q*math.sin(a):.1f}')
    return 'M'+'L'.join(p)+'Z'
svg=lambda c,d='':f'<svg style="left:0;top:0" width="1080" height="1350"><defs><radialGradient id="gl" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#f8c93f"/><stop offset="1" stop-color="#c67f12"/></radialGradient><linearGradient id="br" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c98a35"/><stop offset=".5" stop-color="#7c4615"/><stop offset="1" stop-color="#4a270a"/></linearGradient><linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9c196"/><stop offset="1" stop-color="#f0dfb8"/></linearGradient>{d}</defs>{c}</svg>'
def ondas(xs,y0,y1,w):
    o=''
    for k,x in enumerate(xs):
        y=y0;d=f'M{x} {y}';sg=1 if k%2 else -1
        while y<y1:d+=f'q{sg*24} 45 0 90';sg*=-1;y+=90
        o+=f'<path d="{d}" fill="none" stroke="#6b431b" stroke-width="{w}" stroke-linecap="round" opacity=".8"/>'
    return o
def zig(x0,y0,x1,y1,n,h):
    dx,dy=(x1-x0)/n,(y1-y0)/n;l=math.hypot(dx,dy);px,py=-dy/l*h,dx/l*h
    return 'M'+'L'.join(f'{x0+dx*i+(px if i%2 else -px):.1f} {y0+dy*i+(py if i%2 else -py):.1f}' for i in range(n+1))
def moldura(x,y,w,h,b):
    X,Y=x+w,y+h;o=''
    for pts,c in(((x,y,X,y,X-b,y+b,x+b,y+b),'#a8691f'),((X,y,X,Y,X-b,Y-b,X-b,y+b),'#d19a3c'),((x,Y,X,Y,X-b,Y-b,x+b,Y-b),'#6d3c12'),((x,y,x,Y,x+b,Y-b,x+b,y+b),'#c08a33')):
        o+='<path d="M'+'L'.join(f'{pts[i]} {pts[i+1]}' for i in range(0,8,2))+f'Z" fill="{c}" stroke="{K}" stroke-width="5" stroke-linejoin="round"/>'
    for q in(.33,.66):
        c=b*q;nx=int((w-2*b)/22);ny=int((h-2*b)/22)
        for a in((x+b,y+c,X-b,y+c,nx),(x+b,Y-c,X-b,Y-c,nx),(x+c,y+b,x+c,Y-b,ny),(X-c,y+b,X-c,Y-b,ny)):o+=f'<path d="{zig(*a,6)}" fill="none" stroke="#3a1f08" stroke-width="3"/>'
    return o
def peixes(x,y,w,h,n,seed,e):
    rd=random.Random(seed);o='';gx=max(1,round(w/e));gy=max(1,round(h/e))
    for i in range(gx):
        for j in range(gy):
            cx=x+(i+.5)*w/gx;cy=y+(j+.5)*h/gy;o+=f'<g transform="translate({cx:.0f} {cy:.0f}) rotate({rd.choice([20,-35,70,110,-70])}) scale({e/90:.2f})"><path d="M-34 6Q-6 -26 34 -6Q4 0 -34 6Z" fill="#ffe487" stroke="#8a560f" stroke-width="3.5" stroke-linejoin="round"/></g>'
    return o
est=lambda x,y,r:'<path d="M'+'L'.join(f'{x+(r if i%2==0 else r*.3)*math.cos(math.pi*i/8+.2):.1f} {y+(r if i%2==0 else r*.3)*math.sin(math.pi*i/8+.2):.1f}' for i in range(16))+f'Z" fill="#ffe487" stroke="{K}" stroke-width="3.5" stroke-linejoin="round"/>'
fundo=lambda f:f'<img src="{f}" style="left:0;top:0;width:1080px;height:1350px">'
CR='#f0dfb8'
LG1='<img src="lgw.svg" style="left:42px;top:1236px;width:112px;filter:brightness(0) invert(1) drop-shadow(0 0 6px #000)">'
# 1 capa
cx,cy=540,838
c1=svg(f'<path d="M165 -10H915L960 700H120Z" fill="url(#cr)" stroke="{K}" stroke-width="5"/>'+ondas((205,875),20,560,8)+f'<path d="{zz(cx,cy,452,505,40)}" fill="#ead6aa" stroke="{K}" stroke-width="5" stroke-linejoin="round"/>')
c1+=f'<img src="mo2.jpg" style="left:0;top:0;width:1080px;height:1350px;clip-path:circle(410px at {cx}px {cy}px)">'
c1+=svg(f'<circle cx="{cx}" cy="{cy}" r="410" fill="none" stroke="{K}" stroke-width="6"/>'+moldura(262,520,556,640,62)+f'<rect x="324" y="582" width="432" height="516" fill="url(#gl)" stroke="{K}" stroke-width="5"/>'+f'<g opacity=".5">{peixes(328,586,424,508,0,4,72)}</g>'+f'<path d="M324 1098L372 1052H708L756 1098Z" fill="#d99a26" stroke="{K}" stroke-width="4"/>')
u=.93
P={1:fundo('mo1.jpg')+c1+SB(1076,250)+santa(u,540-240*u,1080-594*u)+G(T('Nossa Senhora',540,118,440,52,'middle')+T('Aparecida',540,212,600,112,'middle'))+LG1}
# 2 perto: nicho por dentro
v=1.56;R=430;cy2=700
let=lambda t,x,y,a,fs:f'<text transform="translate({x} {y}) rotate({a})" text-anchor="middle" font-family="CD" font-weight="700" font-size="{fs}" letter-spacing="7" fill="#2a1705">{t}</text>'
c2=svg(f'<rect width="1080" height="1350" fill="#d79c2a"/>'+peixes(0,14,1080,122,0,7,108)+peixes(0,1288,1080,60,0,9,100)+moldura(28,150,1024,1130,20).replace('#3a1f08','#0000')+f'<rect x="48" y="170" width="984" height="1090" fill="#f3d98c" stroke="{K}" stroke-width="5"/>'+let('a Esposa',540,220,0,40)+let('dizem: Amém!',990,715,90,40)+let('O Espírito e',90,715,-90,40)+let('Vem, Senhor Jesus!',540,1240,0,40)+f'<rect x="118" y="242" width="844" height="950" fill="#e2ab36" stroke="{K}" stroke-width="5"/><path d="{zz(540,717,372,412,44)}" fill="#fbdc7c" stroke="{K}" stroke-width="5" stroke-linejoin="round"/><circle cx="540" cy="717" r="352" fill="url(#gl)" stroke="{K}" stroke-width="5"/>'+''.join(est(*e) for e in((262,650,30),(300,760,24),(272,860,26),(330,560,24),(815,650,28),(780,770,24),(812,860,26),(752,560,24))))
P[2]=c2+santa(v,540-240*v,1186-594*v)
P[3]=fundo('mo3.jpg')+svg(f'<path d="M140 -10H940L1000 1360H80Z" fill="url(#cr)" stroke="{K}" stroke-width="5"/>'+ondas((205,875),20,1330,8)+f'<path d="{zig(262,395,818,395,18,11)}" fill="none" stroke="#6b431b" stroke-width="6" stroke-linejoin="round"/><path d="{zig(262,905,818,905,18,11)}" fill="none" stroke="#6b431b" stroke-width="6" stroke-linejoin="round"/>')+G(T('Nossa Senhora',540,520,540,70,'middle')+T('Aparecida',540,632,600,122,'middle'))
src=open('apm.py').read();k=src.index("3:G(T('Nossa Senhora'");a=src.index("+G(f'<p",k)+1;b=src.index("</svg>'}",a)+7
P[3]+=eval(src[a:b])
# capa com o cenario desenhado no Canva
_a=cv2.imread('cn.png');_t=np.pad(_a[:190],((300,0),(0,0),(0,0)),mode='reflect')[:300]
if not cv2.imwrite('cnb.jpg',np.vstack([_t,_a])[:2700],[1,96]):raise SystemExit('cnb')
u=.93
P[1]=fundo('cnb.jpg')+svg(f'<path d="M165 -10H915V232H165Z" fill="url(#cr)" stroke="{K}" stroke-width="7"/>'+ondas((205,875),14,190,7))+SB(1034,230)+santa(u,540-240*u,1040-594*u)+G(T('Nossa Senhora',540,104,440,52,'middle')+T('Aparecida',540,196,600,110,'middle'))+LG1
for n,c in P.items():open(f'k{n}.html','w').write(CS+f'<div class="p">{c}</div>')
q=[subprocess.Popen(['node','g4k.js',f'k{n}',f'k{n}.png']) for n in P]
for x in q:assert x.wait()==0
cv2.imwrite('z.png',np.hstack([cv2.resize(cv2.imread(f'k{i}.png'),(800,1000),interpolation=3) for i in P]))
