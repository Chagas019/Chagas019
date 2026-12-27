import cv2,numpy as np,subprocess,math,sys
s=open('cartajogo.py').read();exec(s[:s.index("AX,AY,AW,AH=")])
AN="@font-face{font-family:AN;src:url(ft/anton/package/files/anton-latin-400-normal.woff2)}"
H0=H.replace('<style>','<style>'+AN)
fh=1345;fw=fh*FW/FH;fx=478-fw/2;fy=170
# camada 1: fundo + figura
open('ho1.html','w').write(H0+'<img src="hbg.png" style="left:-60px;top:0;width:1120px;height:1400px;object-fit:cover">')
open('ho2.html','w').write(H0+f'<img src="cj_f.png" style="left:{fx:.0f}px;top:{fy}px;width:{fw:.0f}px">')
# camada 3: textos e placas
metal='linear-gradient(180deg,#ffffff,#c9cfdd 28%,#8d95aa 52%,#e8ecf5 60%,#aab2c6)'
def placa(x,y,w,h,bg,extra='',inner=''):return f'<div style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;transform:skewX(-14deg);background:{bg};border:3px solid #15132c;border-radius:7px;box-shadow:0 0 0 2px #fff9,0 5px 9px #0008;{extra}">{inner}</div>'
u='<div style="left:0;top:810px;width:1000px;height:587px;background:linear-gradient(180deg,#f1e8ff00,#f1e8ffe0 11%,#e4dcffe0 62%,#e4dcffa8 88%,#e4dcff70)"></div>'
u+=placa(214,44,752,82,metal)
u+=f'<svg width="1000" height="260"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7b8"/><stop offset=".5" stop-color="#ffd02e"/><stop offset="1" stop-color="#e07f00"/></linearGradient></defs><circle cx="126" cy="118" r="80" fill="#1d2a86" stroke="#ffd64a" stroke-width="9"/><circle cx="126" cy="118" r="86" fill="none" stroke="#15132c" stroke-width="3"/><circle cx="126" cy="118" r="67" fill="#ffe28a"/></svg>'
u+=f'<div style="left:62px;top:54px;width:128px;height:128px;border-radius:50%;overflow:hidden"><img src="cj_s.png" style="left:9px;top:22px;width:112px"></div>'
u+='<div style="left:32px;top:176px;width:188px;text-align:center;font:26px/36px AN;letter-spacing:1px;color:#fff;background:#b01f24;border:3px solid #15132c;border-radius:8px;box-shadow:0 0 0 2px #fff9">PADROEIRA</div>'
u+='<div style="left:236px;top:42px;font:700 66px/84px CC;letter-spacing:-1px;color:#14122a;white-space:nowrap">Aparecida</div>'
u+='<svg style="left:486px;top:40px" width="190" height="92"><text x="6" y="72" font-family="AN" font-size="70" transform="skewX(-10) translate(12 0)" fill="url(#g)" stroke="#14122a" stroke-width="7" paint-order="stroke" stroke-linejoin="round">MÃE</text></svg>'
u+='<div style="right:118px;top:48px;font:700 60px/76px CC;color:#14122a;white-space:nowrap"><span style="font-size:24px;margin-right:6px">FESTA</span>12/10</div><svg style="left:886px;top:50px" width="72" height="72">'+orb(36,36,30,'cruz')+'</svg>'
u+='<div style="left:226px;top:128px;transform:skewX(-14deg);background:#15132ce0;border-radius:0 0 7px 7px;padding:2px 20px 4px;font:600 italic 26px CC;color:#fff;white-space:nowrap">Nossa Senhora da Conceição Aparecida</div>'
u+='<div style="left:343px;top:664px;font:27px CG;letter-spacing:.8px;color:#f0d596;transform-origin:0 0;transform:rotate(-70deg);white-space:nowrap">@chagas_criativo</div>'
# letreiro 3D
T='ROGAI POR NÓS!'
b=f'font-family="AN" font-size="150" letter-spacing="3" text-anchor="middle"'
u+='<svg width="1000" height="1397"><defs><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbd0"/><stop offset=".42" stop-color="#ffd21f"/><stop offset=".55" stop-color="#ff8a00"/><stop offset="1" stop-color="#e2231a"/></linearGradient></defs><g transform="translate(500 812) rotate(-9) skewX(-9)">'
for d in range(18,0,-1):u+=f'<text x="{d*.8:.1f}" y="{d}" {b} fill="{"#4b0a2e" if d>3 else "#8d1238"}" stroke="{"#4b0a2e" if d>3 else "#8d1238"}" stroke-width="12" stroke-linejoin="round">{T}</text>'
u+=f'<text {b} fill="none" stroke="#fff" stroke-width="11" stroke-linejoin="round">{T}</text><text {b} fill="url(#l)" stroke="#5a0d1c" stroke-width="3">{T}</text></g></svg>'
def regra(y,x,w,h,t,txt,tw):
    return placa(x,y,w,h,'linear-gradient(180deg,#fff6c4,#f6d55e)')+f'<div style="left:{x+8}px;top:{y+3}px;width:{tw}px;height:38px;transform:skewX(-14deg);background:#15132c;border-radius:4px 0 14px 0"></div><div style="left:{x+26}px;top:{y+3}px;font:700 italic 28px/36px CC;color:#ffe27a">{t}</div>'+txt
u+=regra(888,60,880,86,'Regra do Manto','<div style="left:86px;top:890px;width:830px;font:600 27px/39px CC;color:#14122a"><span style="display:block;padding-left:226px">Quem se acolhe debaixo do manto da Mãe</span>nunca caminha sozinho, pois ela o leva até Jesus.</div>',214)
u+='<svg style="left:52px;top:992px" width="200" height="64">'+''.join(orb(32+k*58,32,26,t) for k,t in enumerate(('agua','manto','cruz')))+'</svg>'
u+='<div style="left:242px;top:994px;font:700 52px/60px CC;color:#14122a">Pesca Milagrosa</div><div style="right:62px;top:992px;font:700 60px/62px CC;color:#14122a">1717</div>'
u+='<div style="left:62px;top:1060px;width:876px;font:600 32px/38px CC;color:#14122a">Três pescadores lançaram as redes no Rio Paraíba do Sul e encontraram a imagem. Depois, as redes se encheram de peixes.</div>'
u+='<div style="left:60px;top:1150px;width:880px;height:3px;background:#14122a88"></div>'
for x,w,t,v in((52,170,'oração','Ave-Maria'),(222,230,'santuário','Aparecida, SP')):u+=f'<div style="left:{x}px;top:1166px;width:{w}px;text-align:center;font:600 24px/28px CC;color:#14122a">{t}<br><b style="font-size:33px;line-height:38px">{v}</b></div>'
u+='<div style="left:52px;top:1244px;width:400px;text-align:center;font:600 24px/30px CC;color:#14122a">padroeira do Brasil desde <b style="font-size:32px">1930</b></div>'
u+=regra(1168,474,464,114,'Regra de Caná','<div style="left:498px;top:1212px;width:416px;font:600 29px/33px CC;color:#14122a">“Fazei tudo o que Ele vos disser.”<br><span style="font-weight:400">(Jo 2,5)</span></div>',206)
u+='<div style="left:62px;top:1306px;font:36px CG;letter-spacing:1px;color:#14122a">@chagas_criativo</div><div style="right:110px;top:1309px;font:700 italic 29px CC;color:#14122a">Coleção Santos  ·  001</div><svg style="left:896px;top:1306px" width="44" height="44">'+star(22,23,19,'#14122a')+'</svg>'
open('ho3.html','w').write(H0.replace('body{','body{background:transparent;')+u)
subprocess.run(['node','rt.js']+[f'ho{n},1000,1397,3' for n in(1,2,3)],check=True)
bg=cv2.imread('ho1.png').astype(np.float32)/255;W,Hh=bg.shape[1],bg.shape[0]
fi=cv2.imread('ho2.png',-1).astype(np.float32)/255;ui=cv2.imread('ho3.png',-1).astype(np.float32)/255
A=fi[...,3:]
gl=np.maximum(cv2.GaussianBlur(A[...,0],(0,0),16),cv2.GaussianBlur(A[...,0],(0,0),40))[...,None]*(1-A)
im=bg*(1-gl*.55)+np.array([.72,.92,1.])*gl*.55
# contorno claro fino
ed=cv2.dilate(A[...,0],cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)))[...,None];ed=cv2.GaussianBlur(ed,(0,0),1.5)[...,None]
im=im*(1-ed)+np.array([.75,.95,1.])*ed
im=im*(1-A)+fi[...,:3]*A
# folha holografica: faixas verticais de arco-iris
yy,xx=np.mgrid[0:Hh:4,0:W:4].astype(np.float32);xx/=W;yy/=Hh
r=np.random.default_rng(3);nz=cv2.resize(cv2.GaussianBlur(r.normal(0,1,(30,22)).astype(np.float32),(0,0),3),(xx.shape[1],xx.shape[0]),interpolation=2);nz/=nz.std()
ph=(xx*3.1+yy*.22+nz*.035)
hsv=np.dstack([(ph%1)*360,np.full_like(ph,.85),np.ones_like(ph)]).astype(np.float32);rb=cv2.cvtColor(hsv,cv2.COLOR_HSV2BGR)
am=np.zeros_like(xx)
for c,w,k in((.2,.055,.8),(.5,.045,.75),(.76,.07,1.),(.97,.04,.6)):am+=k*np.exp(-((xx-c+yy*.05-nz*.006)/w)**2)
am=.16+.84*np.clip(am,0,1)
rb=cv2.resize(rb,(W,Hh));am=cv2.resize(am,(W,Hh))[...,None]
def holo(b,k):
    ov=np.where(b<.5,2*b*rb,1-2*(1-b)*(1-rb));o=b*(1-am*k)+ov*am*k
    return 1-(1-o)*(1-rb*am*k*.34)
kf=.95*(1-A)+.42*A
# rosto e maos com menos brilho
M=np.zeros((Hh,W),np.float32);k3=3
cv2.ellipse(M,(int((fx+fw*.52)*k3),int((fy+fh*.2)*k3)),(int(75*k3),int(100*k3)),0,0,360,1,-1);M=cv2.GaussianBlur(M,(0,0),60)[...,None]
im=holo(im,kf*(1-M*.75))
ua=ui[...,3:];im=im*(1-ua)+ui[...,:3]*ua
im=im*(1-ua*.0);im=1-(1-im)*(1-rb*am*.13*(ua>.02))
# microtextura da folha e estrelinhas
t=r.normal(0,1,(Hh,W)).astype(np.float32);t=cv2.GaussianBlur(t,(0,0),1.2);t=t/t.std()*.012
im=np.clip(im+t[...,None],0,1);im=(im*255).astype(np.uint8);cv2.imwrite('ho.png',im)
cv2.imwrite('z.png',cv2.resize(im,(1000,1397),interpolation=3))

# na mao: foto da pessoa, carta nova por cima da antiga
D='/home/user/Chagas019/artes/carta-aparecida/';cv2.imwrite(D+'carta-holo-aparecida-frente.jpg',im,[1,95])
f=cv2.imread('/root/.claude/uploads/280b453a-49d4-5e53-824c-14c18f8030d0/e36a7d91-image.jpg');K=3.2
f=cv2.resize(f[:,120:1080],(3072,3840),interpolation=cv2.INTER_CUBIC).astype(np.float32)
Q=np.float32([[355.5,284],[864,275.5],[898,999],[365.5,1016]]);Q=(Q-[120,0])*K
Mx=cv2.getPerspectiveTransform(np.float32([[0,0],[W,0],[W,Hh],[0,Hh]]),np.float32(Q))
m=np.zeros((Hh,W),np.uint8);R_=int(W*.045);cv2.rectangle(m,(R_,0),(W-R_,Hh),255,-1);cv2.rectangle(m,(0,R_),(W,Hh-R_),255,-1)
for x,y in((R_,R_),(W-R_,R_),(R_,Hh-R_),(W-R_,Hh-R_)):cv2.circle(m,(x,y),R_,255,-1)
c=im.astype(np.float32);inn=cv2.erode(cv2.copyMakeBorder(m,1,1,1,1,cv2.BORDER_CONSTANT),np.ones((17,17)))[1:-1,1:-1];inn=(inn/255.)[...,None];c=c*inn+np.array([225,232,238])*(1-inn)   # fio branco do papelao
c=c*np.array([.88,.95,1.])*.93+6    # luz quente da sala
w=cv2.warpPerspective(c.astype(np.float32),Mx,(3072,3840),flags=cv2.INTER_AREA);mw=cv2.GaussianBlur(cv2.warpPerspective(m,Mx,(3072,3840)).astype(np.float32)/255,(0,0),1.6)[...,None]
yy,xx=np.mgrid[0:3840,0:3072].astype(np.float32);lz=1+.10*np.exp(-(((xx-yy*.35-900)/420)**2))-.06*(yy/3840);w=w*lz[...,None]
w=cv2.GaussianBlur(w,(0,0),1.1)
sh=cv2.GaussianBlur(np.roll(mw[...,0],(16,8),(0,1)),(0,0),16)[...,None]*.38;f=f*(1-sh*(1-mw))
o=f*(1-mw)+w*mw;g=cv2.GaussianBlur(np.random.default_rng(1).normal(0,1,(3840,3072)).astype(np.float32),(0,0),1.8);o=np.clip(o+(g/g.std()*2.4)[...,None],0,255).astype(np.uint8)
cv2.imwrite('homao.jpg',o,[1,95]);print(o.shape,im.shape)
cv2.imwrite('z.png',np.hstack([cv2.resize(im,(859,1200),interpolation=3),cv2.resize(o,(960,1200),interpolation=3)]))
