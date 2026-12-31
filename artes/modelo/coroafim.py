import subprocess,sys
CP=open('coroapost.py').read();exec(CP[:CP.index('rd=random')])
i0=CP.index('def creme');exec(CP[i0:CP.index('\n',i0)])
def tit(t,x,y,w,h):return creme(G(T(t,x,y,w,h,'middle')))
def cz(z,tx,ty):return f'<img src="co_cut.png" style="left:{tx:.1f}px;top:{ty:.1f}px;width:{1080*z:.1f}px;filter:drop-shadow(0 5px 7px #0005)">'
ass=lambda z,cx,ty:f'<div style="left:{cx-400}px;width:800px;text-align:center;top:{ty+1078*z:.0f}px;font:{43*z:.0f}px CG;letter-spacing:1.5px;color:#ffe9b0">@chagas_criativo</div>'
def wl(n,W,H,ys,w,h,z,cx=None):
    cx=cx or W/2;ty=H-1346*z
    bg=f'<div style="left:0;top:0;width:{W}px;height:{H}px;background:radial-gradient(ellipse 75% 60% at 50% 48%,#41714b,#335a3d 60%,#2a4a33)"></div>'
    t=tit('Salve, Rainha!',cx,ys,w,h).replace('width="1080" height="1350"',f'width="{W}" height="{H}"')
    open(n+'.html','w').write(PX+CS+f'<div class="p" style="width:{W}px;height:{H}px">{bg}{t}{cz(z,cx-540*z,ty)}{ass(z,int(cx),ty)}</div>')
if sys.argv[1]=='w':
    wl('w_p',1080,2340,790,900,130,1.05);wl('w_t',1080,1538,250,880,128,.86);wl('w_l',1920,1200,170,900,120,.70)
else:
    P_=lambda y,fs,lh,t:f'<p style="left:0;top:{y}px;width:1080px;margin:0;text-align:center;font:{fs}px/{lh}px IS;letter-spacing:.6px;color:#f7eccb">{t}</p>'
    b=lambda t:f'<span style="color:#f3d27c">{t}</span>';LG='<img src="lgw.svg" style="left:490px;top:1258px;width:100px;opacity:.95">'
    sh='filter:drop-shadow(0 22px 24px #0007)'
    P={4:VD+tit('Gostou desse',540,150,700,84)+tit('wallpaper?',540,276,860,124)+P_(312,52,64,f'Adquira {b("mais de 50 wallpapers")}<br>católicos para iPhone, celular,<br>tablet e computador.')+'<img src="devco.png" style="left:30px;top:540px;width:1020px">'+'<div style="left:270px;top:1132px;width:540px;height:84px;border-radius:42px;background:#f3d27c;text-align:center;font:50px/82px IS;letter-spacing:1px;color:#234331">LINK NOS DESTAQUES</div>'+LG,
    5:VD+P_(62,54,62,f'Para {b("mais artes")} como essa, siga')+tit('Chagas Católico',540,212,900,86)+P_(222,48,52,'e')+tit('Chagas Criativo',540,344,900,86)+P_(372,54,62,f'no {b("Instagram")}')+f'<img src="instacat.png" style="left:-54px;top:488px;width:670px;{sh}"><img src="instahd.png" style="left:455px;top:488px;width:670px;{sh}"><div style="left:0;top:1130px;width:1080px;height:220px;background:linear-gradient(#2c4d3500,#2b4b34 62%)"></div>'+LG}
    for n,c in P.items():open(f'y{n}.html','w').write(PX+CS+f'<div class="p">{c}</div>')
