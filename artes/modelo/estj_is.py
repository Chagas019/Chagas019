import math,random
G='#f3cf95';W='#f6f1e4'
CSS='''<style>@font-face{font-family:TT;src:url(ft2/staatliches/package/files/staatliches-latin-400-normal.woff2)}@font-face{font-family:BE;src:url(ft2/besley/package/files/besley-latin-400-normal.woff2)}@font-face{font-family:BE;font-weight:700;src:url(ft2/besley/package/files/besley-latin-700-normal.woff2)}@font-face{font-family:CG;src:url(ft/cg/package/files/covered-by-your-grace-latin-400-normal.woff2)}
body{margin:0}.p{position:relative;width:1080px;height:1350px;overflow:hidden;background:linear-gradient(#127a76,#0b6461 32%,#04504e 62%,#013433)}.p>*{position:absolute}.t{font-family:BE;color:#f6f1e4;margin:0;letter-spacing:.3px}.t b{font-weight:700}.t u{text-decoration-thickness:3px;text-underline-offset:9px}</style>'''
def T(tx,x,y,w,h):  # titulo justificado; h = altura da caixa alta
    fs=h/.7;return f'<svg style="left:0;top:0;filter:drop-shadow(0 3px 4px #0005)" width="1080" height="1350"><text x="{x}" y="{y}" font-family="TT" font-size="{fs:.0f}" textLength="{w}" lengthAdjust="spacingAndGlyphs" fill="{G}">{tx}</text></svg>'
T=TI
def raios(cx,cy,op=.09,n=44):
    return '<svg style="left:0;top:0" width="1080" height="1350">'+''.join(f'<path d="M{cx} {cy}L{cx+2600*math.cos(a):.0f} {cy+2600*math.sin(a):.0f}" stroke="#cfeee2" stroke-width="3" opacity="{op}"/>' for a in(2*math.pi*i/n+.03 for i in range(n)))+'</svg>'
def fig(k,x,y,src='fas.png'):
    return f'<img src="{src}" style="left:{x}px;top:{y}px;width:{2160*k}px;filter:drop-shadow(0 0 26px #0007)"><div style="left:{x+1110*k}px;top:{y+812*k}px;transform-origin:0 0;transform:rotate(3deg);font:{62*k:.1f}px/1 CG;letter-spacing:{4*k:.1f}px;color:#8a2a1f">AMOR</div>'
def burst(cx,cy,r0,r1):
    R=random.Random(4);o=f'<svg style="left:0;top:0" width="1080" height="1350" stroke="{G}" stroke-width="5" stroke-linecap="round" fill="{G}">'
    st=lambda x,y,s:f'<path stroke="none" d="M{x} {y-s}Q{x} {y} {x+s} {y}Q{x} {y} {x} {y+s}Q{x} {y} {x-s} {y}Q{x} {y} {x} {y-s}Z"/>'
    n=72
    for i in range(n):
        a=2*math.pi*(i+.5)/n;c,s=math.cos(a),math.sin(a);e=r1-R.random()*70;m=r0+(e-r0)*(.4+.3*R.random());q=lambda r:f'{cx+r*c:.1f} {cy+r*s:.1f}'
        o+=f'<path d="M{q(r0)}L{q(m-9)}M{q(m+9)}L{q(e)}"/>'
        if i%7==3:o+=st(round(cx+(e+30)*c,1),round(cy+(e+30)*s,1),19)
    return o+'</svg>'
LG=lambda x=490,y=1258,w=100:f'<img src="lgw.svg" style="left:{x}px;top:{y}px;width:{w}px">'
K=.35
def fig(k,x,y,src='jos4.png'):
    return f'<img src="{src}" style="left:{x}px;top:{y}px;width:{2160*k}px;filter:drop-shadow(0 0 26px #0007)"><div style="left:{x+1008*k}px;top:{y+838*k}px;transform-origin:0 0;transform:rotate(14deg);font:{50*k:.1f}px/1 CG;letter-spacing:{5*k:.1f}px;color:#f3d58c">VERBO</div>'
ps={}
ps[1]=raios(1500,120)+T('SÃO JOÃO',90,232,900,124)+T('EVANGELISTA',90,404,900,144)+f'<div style="left:200px;top:1186px;width:680px;height:46px;background:radial-gradient(closest-side,#001a19cc,#0000)"></div>'+fig(.335,540-1105*.335,1212-2640*.335)+LG()+f'<div style="left:792px;top:1262px;border:2px solid #cfe6db;border-radius:22px;font:22px/38px TT;letter-spacing:1px;color:#e6f2ea;padding:1px 18px 0">Arraste pro lado ›</div>'
ps[2]=raios(-300,-100)+f'<p class="t" style="left:90px;top:96px;font-size:50px;line-height:66px;width:920px">Na hora mais difícil, quase<br>todos os amigos de Jesus</p>'+T('FUGIRAM',90,384,900,134)+'<p class="t" style="left:90px;top:404px;font-size:50px;line-height:66px">mas <b>um deles</b> <u>ficou</u>.</p>'+fig(.8,540-1090*.8,412,'joz4.png')+'<div style="left:0;top:1100px;width:1080px;height:250px;background:linear-gradient(#0000,#012524cc)"></div>'+LG()
ps[3]=raios(540,-260,.1,60)+T('AOS PÉS DA CRUZ',90,456,900,130)+'<p class="t" style="left:90px;top:486px;font-size:47px;line-height:69px;width:910px">João não fez discurso nem milagre. Só ficou ali, ao lado de Jesus e de Maria. E foi ali que ele ouviu: <b>“Eis a tua mãe.”</b> Daquela hora em diante, João a recebeu em sua casa.</p><p class="t" style="left:90px;top:852px;font-size:30px;line-height:44px;color:#f3cf95">João 19,27</p>'+LG()
k=.47;fy=196;sp=1262;hx=(1020-sp)*k;B=lambda cx:raios(cx,-420,.09,60)+burst(cx,400,300,490)
ps[4]=B(1080+hx)+fig(k,1080-sp*k,fy,'joj.png')+'<p class="t" style="left:70px;top:690px;font-size:42px;line-height:58px;width:640px">Na última ceia, ele se<br>inclinou sobre o peito<br>de Jesus. No domingo,<br>correu até o túmulo<br>vazio: <b>viu e acreditou.</b><br>No Evangelho, ele é<br>o discípulo</p>'+T('AMADO',70,1212,480,98)+LG()
ps[5]=B(hx)+fig(k,-sp*k,fy,'joj.png')+'<p class="t" style="left:440px;top:560px;font-size:46px;line-height:64px;width:600px">E foi João quem deixou<br>escrita a frase mais<br>bonita: <b>“Deus é</b></p>'+T('AMOR”',440,888,520,124)+'<p class="t" style="left:440px;top:908px;font-size:30px;line-height:44px;color:#f3cf95">1 João 4,8</p><p class="t" style="left:440px;top:978px;font-size:46px;line-height:64px;width:600px">Hoje, pare cinco minutos<br>com Jesus. <u>Só fique</u>.</p>'+LG()
ps[6]=raios(540,-260,.1,60)+T('GOSTOU DA ARTE?',90,236,900,130)+'<p class="t" style="left:90px;top:270px;font-size:44px;line-height:62px;width:920px">Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.</p><div style="left:30px;top:1010px;width:1020px;height:70px;background:radial-gradient(closest-side,#000b,#0000)"></div><img src="devj_verde.png" style="left:38px;top:515px;width:1004px;filter:drop-shadow(0 14px 18px #0006)">'+f'<div style="left:270px;top:1130px;width:540px;height:84px;border-radius:42px;background:{G};color:#06302b;font:48px/88px TT;letter-spacing:1px;text-align:center">Link nos destaques</div>'+LG()
ps[7]=raios(540,-260,.1,60)+'<p class="t" style="left:0;top:84px;font-size:50px;line-height:66px;width:1080px;text-align:center">Para <b>mais artes</b> como essa, siga</p>'+T('CHAGAS CRIATIVO',90,304,900,132)+'<img src="instahd.png" style="left:150px;top:350px;width:780px;filter:drop-shadow(0 22px 24px #0008)"><div style="left:0;top:1150px;width:1080px;height:200px;background:linear-gradient(#0000,#013433 85%)"></div>'+LG()
for i,b in ps.items():open(f'o{i}.html','w').write(CSS+f'<div class="p">{b}</div>')
