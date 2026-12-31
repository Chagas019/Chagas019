import cv2,numpy as np,subprocess,sys
s=open('cartajogo.py').read();exec(s[:s.index("AX,AY,AW,AH=")])
q=open('sflir.py').read();exec(q[:q.index('S={')].replace("+'<rect x=\"602\"","+'<rect x=\"602\""))
AN="@font-face{font-family:AN;src:url(ft/anton/package/files/anton-latin-400-normal.woff2)}"
H0=H.replace('<style>','<meta charset="utf-8"><style>'+AN+FF)
sv=lambda b:f'<svg style="position:absolute;left:0;top:0" width="1000" height="1397" viewBox="0 0 1000 1397">{DEF}{b}</svg>'
k=.82;fx,fy=500-512*k,150
CR='<linearGradient id="cb" x2="0" y2="1"><stop stop-color="#f6f2e6"/><stop offset="1" stop-color="#e4d8c5"/></linearGradient>'
raio=''.join(f'<path d="M500 350L{500+1500*np.cos(a):.0f} {350+1500*np.sin(a):.0f}L{500+1500*np.cos(a+.065):.0f} {350+1500*np.sin(a+.065):.0f}Z" fill="#fff" opacity=".0"/>' for a in np.arange(0,6.28,.13))
campo='<g transform="translate(-10 86) scale(.945)">'
open('sc1.html','w').write(H0+sv(CR+'<rect width="1000" height="1397" fill="url(#cb)"/>'+LET('NAZARÉ',-130,560,560,.95)+f'<circle cx="500" cy="372" r="262" fill="url(#ci)"/><circle cx="500" cy="372" r="276" fill="none" stroke="#c9a36a" stroke-width="5"/>'+campo+'<image href="lir_f.png" width="1080" height="1350"/><rect y="415" width="1080" height="110" fill="url(#hz)"/></g>'+''.join(pet(*a) for a in((70,300,.62,-20),(800,232,.55,25),(880,400,.8,-35),(120,430,.5,50),(60,505,.45,-40),(905,520,.5,15),(215,235,.45,35)))))
open('sc2.html','w').write(H0.replace('body{','body{background:transparent;')+sv(fam(k,fx,fy).replace(G(702,735,-72),'')))
P='linear-gradient(180deg,#3a7099,#28577a 48%,#1b3f5b 50%,#173850)'
def placa(x,y,w,h,bg,b=5):return f'<div style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;transform:skewX(-14deg);background:{bg};border:{b}px solid #c9a36a;border-radius:9px;box-shadow:0 0 0 3px #14100c,inset 0 0 0 2.5px #14100c,0 7px 11px #0007"></div>'
u=f'<img src="lir_p.png" style="left:-10px;top:86px;width:1021px;-webkit-mask-image:linear-gradient(#000 62%,#0000 66%)"><div style="left:0;top:812px;width:1000px;height:585px;background:linear-gradient(180deg,#f3ecdc00,#f3ecdcf2 10%,#efe6d4f2 64%,#e9dfcb)"></div>'
u+=placa(206,42,752,84,P)
u+='<svg style="left:0;top:0" width="260" height="260"><defs><clipPath id="mc"><circle cx="126" cy="116" r="69"/></clipPath></defs><circle cx="126" cy="116" r="89" fill="#14100c"/><circle cx="126" cy="116" r="85" fill="#c9a36a"/><circle cx="126" cy="116" r="75" fill="#14100c"/><circle cx="126" cy="116" r="70" fill="#8c1a20"/><g clip-path="url(#mc)"><svg x="50" y="44" width="150" height="150" viewBox="172 28 184 184"><image href="sfp_cut.png" width="1080" height="1350" style="clip-path:polygon(16% 2%,32% 2%,31.6% 13%,27% 21%,18% 21%)"/></svg></g></svg>'
u+='<div style="left:36px;top:174px;width:180px;text-align:center;font:26px/36px AN;letter-spacing:2px;color:#f8f1de;background:#8c1a20;border:4px solid #c9a36a;border-radius:8px;box-shadow:0 0 0 3px #14100c">NAZARÉ</div>'
u+='<div style="left:236px;top:46px;font:700 47px/84px BS;color:#f8f1de;white-space:nowrap;text-shadow:0 3px 0 #0f2536">Sagrada Família</div>'
orbe=lambda x,y,r,c,t:f'<circle cx="{x}" cy="{y}" r="{r}" fill="#14100c"/><circle cx="{x}" cy="{y}" r="{r-2.5}" fill="#c9a36a"/><circle cx="{x}" cy="{y}" r="{r-6.5}" fill="{c}"/>'+t
u+='<div style="right:120px;top:50px;font:700 41px/78px BS;color:#ecc98c;white-space:nowrap"><span style="font-size:19px;margin-right:8px;color:#f8f1de">FESTA</span>27/12</div><svg style="left:884px;top:52px" width="72" height="72">'+orbe(36,36,31,'#8c1a20',crz(36,36,1.15).replace('#c9a36a','#f8f1de'))+'</svg>'
u+='<div style="left:226px;top:138px;transform:skewX(-14deg);background:#14283aee;border-radius:0 0 8px 8px;padding:3px 22px 5px;font:600 italic 26px CC;color:#f8f1de;white-space:nowrap">Jesus, Maria e José</div>'
T='NOSSA FAMÍLIA VOSSA É!';b='font-family="AN" font-size="93" letter-spacing="2" text-anchor="middle"'
u+='<svg style="left:0;top:0" width="1000" height="1397"><defs><linearGradient id="l" x2="0" y2="1"><stop stop-color="#fffdf2"/><stop offset=".45" stop-color="#f6e2b4"/><stop offset=".56" stop-color="#e0b468"/><stop offset="1" stop-color="#b9823c"/></linearGradient></defs><g transform="translate(494 800) rotate(-7) skewX(-9)">'
for d in range(16,0,-1):u+=f'<text x="{d*.8:.1f}" y="{d}" {b} fill="{"#4c0b10" if d>3 else "#8c1a20"}" stroke="{"#4c0b10" if d>3 else "#8c1a20"}" stroke-width="13" stroke-linejoin="round">{T}</text>'
u+=f'<text {b} fill="#fff" stroke="#f8f1de" stroke-width="11" stroke-linejoin="round">{T}</text><text {b} fill="url(#l)" stroke="#4c0b10" stroke-width="3">{T}</text></g></svg>'
ink='#1c1610'
def regra(y,x,w,h,t,txt,tw):return placa(x,y,w,h,'linear-gradient(180deg,#fffaea,#efdfb9)',4)+f'<div style="left:{x+10}px;top:{y+7}px;width:{tw}px;height:39px;transform:skewX(-14deg);background:#1f4866;border-radius:4px 0 14px 0"></div><div style="left:{x+28}px;top:{y+7}px;font:700 italic 28px/37px CC;color:#f3d79c;white-space:nowrap">{t}</div>'+txt
u+=regra(872,60,880,92,'Regra do Lar',f'<div style="left:88px;top:879px;width:830px;font:600 28px/40px CC;color:{ink}"><span style="display:block;padding-left:212px">Família que reza unida permanece unida.</span>Comece hoje: uma Ave-Maria juntos, só uma.</div>',188)
L=lambda t,x:f'<text x="{x}" y="42.5" font-family="BS" font-size="30" text-anchor="middle" fill="#f8f1de">{t}</text>'
u+='<svg style="left:52px;top:986px" width="200" height="64">'+orbe(32,32,28,'#a3161f',L('J',32))+orbe(92,32,28,'#1f4a70',L('M',92))+orbe(152,32,28,'#7a4214',L('J',152))+'</svg>'
u+=f'<div style="left:246px;top:988px;font:700 50px/60px CC;color:{ink}">Fuga para o Egito</div><div style="right:62px;top:988px;font:700 46px/62px CC;color:#8c1a20">Mt 2,14</div>'
u+=f'<div style="left:62px;top:1056px;width:880px;font:600 32px/38px CC;color:{ink}">José se levantou de noite, pegou o Menino e sua mãe e partiu para o Egito. Deus guardou os três em cada passo do caminho.</div>'
u+='<div style="left:60px;top:1148px;width:880px;height:3px;background:#c9a36a"></div>'
for x,w,t,v in((52,170,'lar','Nazaré'),(222,230,'ofício','Carpintaria')):u+=f'<div style="left:{x}px;top:1163px;width:{w}px;text-align:center;font:600 24px/28px CC;color:{ink}">{t}<br><b style="font-size:33px;line-height:38px">{v}</b></div>'
u+=f'<div style="left:52px;top:1240px;width:400px;text-align:center;font:600 24px/30px CC;color:{ink}">festa no domingo<br>depois do <b style="font-size:27px">Natal</b></div>'
u+=regra(1166,474,464,120,'Regra de Josué',f'<div style="left:498px;top:1215px;width:424px;font:600 27px/33px CC;color:{ink}">“Eu e minha casa serviremos<br>ao Senhor.” <span style="font-weight:400">(Js 24,15)</span></div>',226)
u+=f'<div style="left:62px;top:1318px;font:36px CG;letter-spacing:1px;color:{ink}">@chagas_criativo</div><div style="right:110px;top:1321px;font:700 italic 29px CC;color:{ink}">Coleção Santos  ·  002</div><svg style="left:896px;top:1318px" width="44" height="44">'+star(22,23,19,'#8c1a20')+'</svg>'
u+='<svg style="left:0;top:0" width="1000" height="1397"><path fill-rule="evenodd" fill="#1f4866" d="M0 0H1000V1397H0ZM50 20A30 30 0 0 0 20 50V1347A30 30 0 0 0 50 1377H950A30 30 0 0 0 980 1347V50A30 30 0 0 0 950 20Z"/><rect x="20" y="20" width="960" height="1357" rx="30" fill="none" stroke="#c9a36a" stroke-width="5"/></svg>'
open('sc3.html','w').write(H0.replace('body{','body{background:transparent;')+u)
subprocess.run(['node','rt.js']+[f'sc{n},1000,1397,3' for n in(1,2,3)],check=True)
bg=cv2.imread('sc1.png')[...,:3].astype(np.float32)/255;Hh,W=bg.shape[:2]
fi=cv2.imread('sc2.png',-1).astype(np.float32)/255;ui=cv2.imread('sc3.png',-1).astype(np.float32)/255;A=fi[...,3:];assert A.min()==0
ed=cv2.GaussianBlur(cv2.dilate(A[...,0],cv2.getStructuringElement(2,(15,15))),(0,0),1.5)[...,None]
im=bg*(1-ed)+np.array([.9,.97,1.])*ed;im=im*(1-A)+fi[...,:3]*A
# folha: brilho nas cores da arte (creme, dourado, azul claro, rosado), sem roxo
yy,xx=np.mgrid[0:Hh:4,0:W:4].astype(np.float32);xx/=W;yy/=Hh;r=np.random.default_rng(3)
nz=cv2.resize(cv2.GaussianBlur(r.normal(0,1,(30,22)).astype(np.float32),(0,0),3),(xx.shape[1],xx.shape[0]),interpolation=2);nz/=nz.std()
ph=((xx*2.3+yy*.75+nz*.04)%1);C=np.float32([[150,205,255],[120,190,250],[205,235,250],[250,205,130],[235,170,90],[225,225,245],[165,160,250],[150,205,255]])/255
rb=np.dstack([np.interp(ph,np.linspace(0,1,8),C[:,i]) for i in range(3)]).astype(np.float32)
am=sum(kk*np.exp(-((xx+yy*.33-c-nz*.008)/w)**2) for c,w,kk in((.16,.05,.8),(.42,.035,.6),(.66,.08,1.),(.98,.05,.8),(1.2,.05,.6)));am=.10+.90*np.clip(am,0,1)
rb=cv2.resize(rb,(W,Hh));am=cv2.resize(am,(W,Hh))[...,None]
def holo(b,k):
    m=b*(1-am*k*.62)+(b*rb*1.02)*am*k*.62          # tinge o creme
    return 1-(1-m)*(1-rb*am*k*.30*(1-b*.6))        # clareia o escuro
M=np.zeros((Hh,W),np.float32)
for cx,cy,a,c in((545,85,75,100),(605,255,75,90),(585,360,70,65)):cv2.ellipse(M,(int((fx+cx*k)*3),int((fy+cy*k)*3)),(int(a*k*3),int(c*k*3)),0,0,360,1,-1)
M=cv2.GaussianBlur(M,(0,0),45)[...,None]
im=holo(im,(1.*(1-A)+.62*A)*(1-M*.85));ua=ui[...,3:];im=im*(1-ua)+ui[...,:3]*ua;im=1-(1-im)*(1-rb*am*.12*(ua>.02))
g=cv2.GaussianBlur(r.normal(0,1,(Hh,W)).astype(np.float32),(0,0),1.2);im=(np.clip(im+(g/g.std()*.011)[...,None],0,1)*255).astype(np.uint8)
cv2.imwrite('ho_sf.png',im)
t=open('cartaholo.py').read();t=t[t.index("f=cv2.imread('/root"):].replace('homao.jpg','sfmao.jpg');exec(t)
