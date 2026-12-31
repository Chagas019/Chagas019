import subprocess
s=open('losango.py').read();exec(s[:s.index("LB='<img")])
LB='<img src="lgw.svg" style="left:485px;top:1226px;width:110px;opacity:.95">'
rd=random.Random(8);K_='#0a0d22'
def est6(x,y,r,rot,sx=1):
    p='M'+'L'.join(f'{(r if j%2==0 else r*.5)*math.cos(math.pi*j/6+rot)*sx:.1f} {(r if j%2==0 else r*.5)*math.sin(math.pi*j/6+rot):.1f}' for j in range(12))+'Z'
    return f'<g transform="translate({x} {y})"><path d="{p}" transform="translate(3 5)" fill="#000" opacity=".35"/><path d="{p}" fill="#eeb63f" stroke="#2a1606" stroke-width="3.5" stroke-linejoin="round"/><path d="{p}" transform="scale(.62)" fill="#ffe08a"/><circle r="{r*.24:.1f}" fill="#b8741a" stroke="#2a1606" stroke-width="2"/><circle cx="{-r*.07:.1f}" cy="{-r*.08:.1f}" r="{r*.09:.1f}" fill="#fff6d0"/></g>'
# coordenadas da foto; manto completo dos dois lados
D_=[(545,1172),(592,1236),(636,1330),(684,1448),(742,1572),(802,1700),(880,1860)]
E_=[(248,1172),(200,1236),(156,1330),(108,1448),(50,1572),(-10,1700),(-88,1860)]
def curva(p):
    o=''
    for i_ in range(len(p)-1):
        a,b,c,d=p[max(i_-1,0)],p[i_],p[i_+1],p[min(i_+2,len(p)-1)]
        o+=f'C{b[0]+(c[0]-a[0])/6:.1f} {b[1]+(c[1]-a[1])/6:.1f} {c[0]-(d[0]-b[0])/6:.1f} {c[1]-(d[1]-b[1])/6:.1f} {c[0]} {c[1]}'
    return o
def manto():
    M=f'M248 1172Q397 1130 545 1172{curva(D_)}L-88 1860{curva(E_[::-1])}Z'
    o=f'<defs><linearGradient id="mt" x1="0" y1="0" x2="1" y2="0"><stop offset=".12" stop-color="#0c1440"/><stop offset=".36" stop-color="#1c2f7e"/><stop offset=".56" stop-color="#2a449e"/><stop offset=".76" stop-color="#17276c"/><stop offset=".95" stop-color="#0b1238"/></linearGradient><linearGradient id="so" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050818" stop-opacity=".85"/><stop offset="1" stop-color="#050818" stop-opacity="0"/></linearGradient><clipPath id="cm"><path d="{M}"/></clipPath></defs><path d="{M}" fill="url(#mt)" stroke="{K_}" stroke-width="7" stroke-linejoin="round"/><g clip-path="url(#cm)">'
    for x0,x1,w,c,op in((300,120,34,'#070b26',.75),(352,262,20,'#3d5cc0',.55),(385,330,30,'#070b26',.6),(425,440,22,'#4a6bd0',.5),(462,520,34,'#070b26',.6),(500,610,18,'#3d5cc0',.5),(528,700,26,'#070b26',.6),(270,40,16,'#2f4aa6',.5)):
        o+=f'<path d="M{x0} 1165Q{x0+(x1-x0)*.25:.0f} 1420 {x1-w*1.6:.0f} 1880L{x1+w*1.6:.0f} 1880Q{x0+(x1-x0)*.25+w*.7:.0f} 1420 {x0+3} 1165Z" fill="{c}" opacity="{op}"/>'
    o+='<rect x="100" y="1150" width="600" height="110" fill="url(#so)"/>'
    for x,y,r,t in((590,1385,25,.2),(455,1330,24,.5),(330,1392,25,.1),(212,1330,20,.4),(520,1500,29,.3),(236,1500,28,.2),(655,1560,27,.5),(120,1572,25,.1),(470,1660,33,.2),(300,1668,32,.5),(610,1700,32,.1),(175,1700,30,.3),(400,1240,16,.3)):o+=est6(x,y,r,t)
    o+='</g>'
    # perolas nas bordas
    for pts,sg in((D_,-1),(E_,1)):
        L=[]
        for (x0,y0),(x1,y1) in zip(pts[1:],pts[2:]):
            n=math.hypot(x1-x0,y1-y0)/21
            L+=[(x0+(x1-x0)*j/n,y0+(y1-y0)*j/n) for j in range(int(n)+1)]
        u=None
        for x,y in L:
            if u and math.hypot(x-u[0],y-u[1])<18:continue
            u=(x,y);X=x+sg*4;o+=f'<circle cx="{X:.1f}" cy="{y:.1f}" r="10" fill="#e9dcc0" stroke="#2a1c12" stroke-width="3.2"/><circle cx="{X-3:.1f}" cy="{y-3:.1f}" r="3.6" fill="#fffdf4"/>'
    return o
def cena_(z,tx,ty,ass=True):
    o=f'<svg style="left:0;top:0" width="1080" height="1350"><g transform="translate({tx} {ty}) scale({z})">{manto()}'
    if ass:o+=f'<text transform="translate(420 1440) rotate(-3)" text-anchor="middle" font-family="CG" font-size="42" letter-spacing="1.5" fill="#ffe9b0">@chagas_criativo</text>'
    o+='</g></svg>'
    # imagem: 4 px por px da foto, com borda de 30 px
    return o+f'<img src="co_c.png" style="left:{tx+z*(-7.5):.1f}px;top:{ty+z*(240-7.5):.1f}px;width:{775*z:.1f}px;filter:drop-shadow(0 {5*z:.0f}px {5*z:.0f}px #0005)">'
src=open('apm.py').read();k=src.index("3:G(T('Nossa Senhora'");a0=src.index("+G(f'<p",k)+1;b0=src.index("</svg>'}",a0)+7
def creme(x):return re.sub(r'<linearGradient id="(\w+)"([^>]*)>.*?</linearGradient>',lambda m:f'<linearGradient id="{m[1]}"{m[2]}><stop offset="0" stop-color="#fff6d8"/><stop offset="1" stop-color="#efc968"/></linearGradient>',x,flags=re.S)
fim=eval(src[a0:b0]).replace('#0f2456','#f7eccb').replace('#12296a','#f3d27c').replace('#f0c765','#2f5239')
Pp=__import__('re').findall(r'>([^<>]{6,})<',fim);print(Pp)
def cz(z,tx,ty):return f'<img src="co_cut.png" style="left:{tx:.1f}px;top:{ty:.1f}px;width:{1080*z:.1f}px;filter:drop-shadow(0 5px 7px #0005)">'
S1=.84;tx=540-540*S1
ass=f'<div style="left:0;width:1080px;text-align:center;top:1124px;font:36px CG;letter-spacing:1.5px;color:#ffe9b0">@chagas_criativo</div>'
P={1:VD+creme(G(T('Salve, Rainha!',540,185,860,120,'middle')))+cz(S1,tx,1352-1350*S1)+ass+'<img src="lgw.svg" style="left:488px;top:1178px;width:104px;opacity:.95">'}
z=1.76;P[2]=VD+cz(z,540-541*z,46-18*z)
f3=fim.replace('Rainha e Padroeira do Brasil,','Mãe de misericórdia, vida, doçura').replace('rogai por nós!','e esperança nossa, salve!')
zc=.46;pc=[(20,0),(80,0),(80,35),(65.2,48.6),(62,46.4),(57,44.6),(50,43.7),(43,44.4),(38,46.2),(34.6,48.4),(20,35)]
mini=f'<img src="co_cut.png" style="left:{540-540*zc:.1f}px;top:100px;width:{1080*zc:.1f}px;clip-path:polygon('+','.join(f'{x}% {y}%' for x,y in pc)+')">'
P[3]=VD+mini+creme(G(T('Salve,',540,508,300,74,'middle')+T('Rainha!',540,618,560,122,'middle')))+f3
for n,c in P.items():open(f'y{n}.html','w').write(PX+CS+f'<div class="p">{c}</div>')
ps=[subprocess.Popen(['node','g4k.js',f'y{n}',f'y{n}.png']) for n in P]
for x in ps:assert x.wait()==0
cv2.imwrite('z.png',np.hstack([cv2.resize(cv2.imread(f'y{j}.png'),(800,1000),interpolation=3) for j in P]))
