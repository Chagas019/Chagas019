s=open('foto.py').read();exec(s[:s.index('# ---- figura')])
def ouro(x):
    y=re.sub(r'<linearGradient id="(\w+)"([^>]*)>.*?</linearGradient>',lambda m:f'<linearGradient id="{m[1]}"{m[2]}><stop offset="0" stop-color="#fff6cf"/><stop offset="1" stop-color="#f3c452"/></linearGradient>',x,flags=re.S)
    print('grad trocado',y!=x);return y
PX='<!doctype html><meta charset="utf-8"><style>.p div,.p img,.p svg{position:absolute}</style>'
ass='<text transform="translate(524 842) rotate(-94)" font-family="CG" font-size="16" letter-spacing=".8" fill="#f2d48a">@chagas_criativo</text>'
def quadro(z,x,y):return f'<div style="left:0;top:0;width:1080px;height:1350px;transform-origin:0 0;transform:translate({x}px,{y}px) scale({z})"><img src="cq.png" style="left:0;top:0;width:1080px;height:1350px">{svg(ass)}</div>'
P={}
P[1]=quadro(1,0,0)+'<div style="left:0;top:900px;width:1080px;height:450px;background:linear-gradient(#1c0d0200 0,#1c0d02b8 45%,#1c0d02f5 78%,#1c0d02)"></div>'+ouro(G(T('Nossa Senhora',540,1140,520,58,'middle')+T('Aparecida',540,1252,740,126,'middle')))+LG.replace('brightness(0)','brightness(0) invert(1)').replace('top:1262px','top:1284px').replace('width:100px','width:82px').replace('left:490px','left:499px').replace('opacity:.75','opacity:.95')
z=1.72
P[2]=quadro(z,540-540*z,-105*z)
src=open('apm.py').read();k=src.index("3:G(T('Nossa Senhora'");a0=src.index("+G(f'<p",k)+1;b0=src.index("</svg>'}",a0)+7
P[3]=quadro(1.25,-135,-20)+'<div style="left:0;top:0;width:1080px;height:1350px;background:#2a150455"></div>'+svg(f'<rect x="92" y="110" width="896" height="1130" fill="#d19a3c" stroke="{K}" stroke-width="7"/><rect x="124" y="142" width="832" height="1066" fill="url(#cr)" stroke="{K}" stroke-width="6"/>'+f'<path d="{zz(540,300,74,96,24)}" fill="#f9d873" stroke="{K}" stroke-width="5" stroke-linejoin="round"/><circle cx="540" cy="300" r="66" fill="url(#gl)" stroke="{K}" stroke-width="5"/>'+est(540,300,38)).replace('height="1130"','height="1190"').replace('height="1066"','height="1126"')+G(T('Nossa Senhora',540,520,540,70,'middle')+T('Aparecida',540,632,600,122,'middle'))+eval(src[a0:b0])
for n,c in P.items():open(f'h{n}.html','w').write(PX+CS+f'<div class="p">{c}</div>')
ps=[subprocess.Popen(['node','g4k.js',f'h{n}',f'h{n}.png']) for n in P]
for x in ps:assert x.wait()==0
cv2.imwrite('z.png',np.hstack([cv2.resize(cv2.imread(f'h{i}.png'),(800,1000),interpolation=3) for i in P]))
