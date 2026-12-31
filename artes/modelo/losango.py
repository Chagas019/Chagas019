s=open('foto.py').read();exec(s[:s.index('# ---- parede de azulejos')])
import glob
PF=[f for f in glob.glob('ft/poi/package/files/*latin-400-normal.woff2') if 'ext' not in f][0]
PX=f'<!doctype html><meta charset="utf-8"><style>@font-face{{font-family:PO;src:url({PF})}}.p div,.p img,.p svg{{position:absolute}}</style>'
S=680;cx,cy=540,668;b=76;hS=S/2;i=hS-b;D=math.sqrt(2);O_='#2a1606'
def q(f):  # ponto no losango: cima,direita,baixo,esquerda
    return [(cx,cy-f*D),(cx+f*D,cy),(cx,cy+f*D),(cx-f*D,cy)]
pth=lambda pts:'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'Z'
def quadro():
    A,B=q(hS),q(i);o='<defs>'
    for n,(c1,c2) in enumerate((('#f3d58a','#dba84c'),('#e9c273','#c98f38'),('#d9a34a','#b97c2c'),('#efcd80','#d19a40'))):
        o+=f'<linearGradient id="k{n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>'
    o+='<radialGradient id="az" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#3f55b0"/><stop offset=".6" stop-color="#2a3a8a"/><stop offset="1" stop-color="#18235f"/></radialGradient><linearGradient id="pn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7dc98"/><stop offset="1" stop-color="#cf9a43"/></linearGradient><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter></defs>'
    o+=f'<path d="{pth([(x+6,y+22) for x,y in A])}" fill="#0c1f12" opacity=".55" filter="url(#sh)"/>'
    for n in range(4):o+=f'<path d="{pth([A[n],A[(n+1)%4],B[(n+1)%4],B[n]])}" fill="url(#k{n})" stroke="{O_}" stroke-width="4" stroke-linejoin="round"/>'
    o+=f'<path d="{pth(B)}" fill="url(#pn)" stroke="{O_}" stroke-width="4.5" stroke-linejoin="round"/>'
    # martelado leve
    rd=random.Random(4)
    for _ in range(420):
        a_=rd.uniform(-1,1);c_=rd.uniform(-1,1)
        if abs(a_)+abs(c_)<.94:
            x=cx+a_*i*D;y=cy+c_*i*D;o+=f'<path d="M{x-6:.1f} {y:.1f}q6 -6 12 0" fill="none" stroke="#fff0bd" stroke-width="2" stroke-linecap="round" opacity=".55"/>'
    f=hS-b/2;m=f/D
    L=lambda t,x,y,r,fs=57:f'<text transform="translate({x:.1f} {y:.1f}) rotate({r})" text-anchor="middle" dy=".34em" font-family="PO" font-size="{fs}" letter-spacing="7" fill="{O_}" stroke="{O_}" stroke-width="2.7">{t}</text>'
    o+=L('O ESPÍRITO E',cx-m,cy-m,-45)+L('A ESPOSA',cx+m,cy-m,45)+L('DIZEM: AMÉM',cx-m-27,cy+m-27,45,53)+L('VEM, SENHOR JESUS',cx+m,cy+m,-45,49)
    r=236;o+=f'<path d="{zz(cx+4,cy+9,r+4,r+30,40)}" fill="#5a3208" opacity=".45"/><path d="{zz(cx,cy,r+4,r+30,40)}" fill="#e8b445" stroke="{O_}" stroke-width="4.5" stroke-linejoin="round"/><circle cx="{cx}" cy="{cy}" r="{r-4}" fill="url(#az)" stroke="{O_}" stroke-width="4.5"/><circle cx="{cx}" cy="{cy}" r="{r-14}" fill="none" stroke="#e8b445" stroke-width="2.5" opacity=".8"/>'
    for x,y,k in((-128,-120,20),(-172,-48,15),(-112,-52,13),(-150,34,19),(-196,42,11),(-90,-172,12),(118,-132,19),(176,-62,15),(112,-58,13),(152,28,20),(198,20,11),(84,-178,12)):o+=est(cx+x,cy+y,k)
    return o
def est(x,y,r):
    return '<path d="M'+'L'.join(f'{x+(r if j%2==0 else r*.3)*math.cos(math.pi*j/8+.2):.1f} {y+(r if j%2==0 else r*.3)*math.sin(math.pi*j/8+.2):.1f}' for j in range(16))+'Z" fill="#ffe9a6" stroke="#fff6d6" stroke-width="1" stroke-linejoin="round"/>'
VD='<div style="left:0;top:0;width:1080px;height:1350px;background:radial-gradient(circle at 50% 46%,#47744f,#355a3f 62%,#294832)"></div>'
def cena(z=1,tx=0,ty=0):
    f=.425;x=540-520*f;y=962-1334*f
    fig=f'<img src="cl_cut.png" style="left:{x:.1f}px;top:{y:.1f}px;width:{1080*f:.1f}px;height:{1350*f:.1f}px"><svg style="left:{x:.1f}px;top:{y:.1f}px" width="{1080*f:.1f}" height="{1350*f:.1f}" viewBox="0 0 1080 1350"><text transform="translate(592 1010) rotate(-88)" font-family="CG" font-size="32" letter-spacing="1.4" fill="#f0d596" opacity=".95">@chagas_criativo</text></svg>'
    return f'<div style="left:0;top:0;width:1080px;height:1350px;transform-origin:0 0;transform:translate({tx}px,{ty}px) scale({z})">{svg(quadro())}<div style="left:436px;top:944px;width:208px;height:26px;border-radius:50%;background:#2a160699;filter:blur(8px)"></div>{fig}</div>'
LB='<img src="lgw.svg" style="left:485px;top:1226px;width:110px;opacity:.92">'
P={1:VD+cena()+LB}
z=2.35;P[2]=VD+cena(z,540-540*z,70-378*z)
src=open('apm.py').read();k=src.index("3:G(T('Nossa Senhora'");a0=src.index("+G(f'<p",k)+1;b0=src.index("</svg>'}",a0)+7
def creme(x):return re.sub(r'<linearGradient id="(\w+)"([^>]*)>.*?</linearGradient>',lambda m:f'<linearGradient id="{m[1]}"{m[2]}><stop offset="0" stop-color="#fff6d8"/><stop offset="1" stop-color="#efc968"/></linearGradient>',x,flags=re.S)
fim=eval(src[a0:b0]).replace('#0f2456','#f7eccb').replace('#12296a','#f3d27c').replace('#f0c765','#2f5239')
sol=f'<path d="{zz(540,300,74,96,24)}" fill="#e8b445" stroke="{K}" stroke-width="5" stroke-linejoin="round"/><circle cx="540" cy="300" r="66" fill="#2a3a8a" stroke="{K}" stroke-width="5"/>'+est(540,300,38)
P[3]=VD+svg(sol)+creme(G(T('Nossa Senhora',540,520,540,70,'middle')+T('Aparecida',540,632,600,122,'middle')))+fim.replace('#12296a','#f3d27c')
for n,c in P.items():open(f'w{n}.html','w').write(PX+CS+f'<div class="p">{c}</div>')
ps=[subprocess.Popen(['node','g4k.js',f'w{n}',f'w{n}.png']) for n in P]
for x in ps:assert x.wait()==0
cv2.imwrite('z.png',np.hstack([cv2.resize(cv2.imread(f'w{j}.png'),(800,1000),interpolation=3) for j in P]))
