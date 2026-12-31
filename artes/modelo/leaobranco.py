# Papa Leao XIV e o Max: fundo branco, titulo dourado atras, zoom continuo e a historia justificada
import subprocess,cv2,numpy as np,os
from giro import grao
if not os.path.exists('pmax_hd.png'):   # amplia so a parte do zoom com o traco firme
    a=cv2.imread('pmax_cut.png',-1)[:2000,700:2350].astype(np.float32);al=a[...,3:]/255;p=a[...,:3]*al
    up=lambda m:cv2.resize(m,None,fx=2.3,fy=2.3,interpolation=cv2.INTER_CUBIC)
    P=up(p);A=up(al[...,0]);P/=np.maximum(A,.05)[...,None];P=cv2.bilateralFilter(P.clip(0,255).astype(np.uint8),9,26,7).astype(np.float32)
    Y=P.mean(2);Yb=cv2.GaussianBlur(Y,(0,0),1.5);k=np.clip((Yb-105)/70,0,1);k=k*k*(3-2*k)          # linha preta mais nitida
    lo=np.where(Y[...,None]<130,P*(.25+.75*k[...,None]),P);P=lo+(lo-cv2.GaussianBlur(lo,(0,0),6))*.2
    A=np.clip((cv2.GaussianBlur(A,(0,0),2)-.5)*3.2+.5,0,1);cv2.imwrite('pmax_hd.png',np.dstack([P.clip(0,255),A*255]).astype(np.uint8),[1,1])
FF=''.join(f'@font-face{{font-family:{n};src:url({u})}}' for n,u in dict(CG='cg.ttf',OB='ft3/oranienbaum/package/files/oranienbaum-latin-400-normal.woff2',SS='ft3/source-serif-4/package/files/source-serif-4-latin-400-normal.woff2').items())
DEF='<defs><linearGradient id="o" x2="1" y2="1"><stop stop-color="#e9bd80"/><stop offset=".5" stop-color="#d9a35c"/><stop offset="1" stop-color="#e8bf87"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="5"/></filter></defs>'
O='#a9733a'
sv=lambda b:f'<svg style="position:absolute;left:0;top:0" width="1080" height="1350" viewBox="0 0 1080 1350">{DEF}{b}</svg>'
t=lambda s,y,f,L=0,c='url(#o)':f'<text x="540" y="{y}" font-family="OB" font-size="{f}" text-anchor="middle" fill="{c}"'+(f' textLength="{L}" lengthAdjust="spacingAndGlyphs"' if L else '')+f'>{s}</text>'
cz=lambda x,y:f'<path transform="translate({x} {y})" d="M-3 -3L-7 -13H7L3 -3L13 -7V7L3 3L7 13H-7L-3 3L-13 7V-7Z" fill="#d9a35c"/>'
ass=lambda x,y,r,f:f'<text transform="translate({x} {y}) rotate({r})" font-family="CG" font-size="{f}" fill="#8a6a3c">chagas_criativo</text>'
LG=lambda x=482,y=1236:f'<img src="lgw.svg" style="position:absolute;left:{x}px;top:{y}px;width:116px;filter:brightness(0);opacity:.62">'
k=.665;X=540-532*k;Y=312
C1=sv(cz(258,181)+cz(822,181)+t('O NOVO AMIGO DO PAPA',194,45,500)+t('MAX',478,370,800)
 +f'<path d="M{X+300*k} {Y+1306*k}L{X+560*k} {Y+1282*k}L{X+960*k} {Y+1300*k}L{X+800*k} {Y+1322*k}L{X+420*k} {Y+1330*k}Z" fill="#3a2a1a" opacity=".25" filter="url(#b)"/>'
 +f'<g transform="translate({X} {Y}) scale({k})"><image href="pmax_cut.png" width="1080" height="1350"/>{ass(452,482,7,18)}</g>')+LG()
Z=2.3;x0,y0=-640,62;q=1080/3072
hd=lambda dx:f'<image href="pmax_hd.png" x="{x0+700*q*Z-dx}" y="{y0}" width="{1650*q*Z}" height="{2000*q*Z}"/>'
C2=sv(hd(0)+ass(x0+452*Z,y0+482*Z,7,40)+'<g fill="#fff" opacity=".92"><circle cx="718" cy="596" r="4.6"/><circle cx="823" cy="599" r="4.6"/></g>')
par=lambda s:f'<p>{s}</p>'
C3=sv(hd(1080)+f'<path transform="translate(540 236) scale(1.15)" d="M0 -17L4.6 -5.6L17 -5L7.4 3L10.6 15L0 8.4L-10.6 15L-7.4 3L-17 -5L-4.6 -5.6Z" fill="#d9a35c"/>'+t('A HISTÓRIA DO MAX',322,56,0,O)+'<g fill="none" stroke="#d9a35c" stroke-width="2.6" stroke-linecap="round" transform="translate(540 1098)"><path d="M-92 0H-22M22 0H92"/>'+''.join(f'<path d="M{s*x} 0q{s*6} -10 {s*17} -10M{s*x} 0q{s*6} 10 {s*17} 10"/>' for s in(-1,1) for x in(34,50,66))+'<circle r="5" fill="#d9a35c"/><path d="M-13 0a6 6 0 1 1 8 -5M13 0a6 6 0 1 0 -8 -5"/></g>')\
 +f'<div style="position:absolute;left:260px;top:362px;width:560px;font:39px/50px SS;color:{O};text-align:justify;hyphens:auto" lang="pt-BR">Max é um filhote de chow-chow branco. Foi um presente de fiéis do Peru ao Papa Leão XIV, que viveu muitos anos naquele país como missionário e bispo. O cachorrinho já mora no Palácio Apostólico, no Vaticano. Quem cuida dele são as irmãs que servem no apartamento do Papa. Quando quer correr, Max também tem os jardins de Castel Gandolfo para brincar.</div><p style="position:absolute;margin:0;left:0;width:1080px;top:1134px;text-align:center;font:25px/33px SS;color:#8d7a66">Fonte: TG5, 27/12/2026.<br>Ainda sem confirmação oficial do Vaticano.</p>'+LG()
C4=sv(t('PARA MAIS ARTES COMO ESSA, SIGA',560,45,690)+t('CHAGAS',735,190,700)+t('CRIATIVO',905,190,700)+t('NO INSTAGRAM',985,45,300)+cz(355,970)+cz(725,970))+LG()
CV=sv(cz(306,157)+cz(774,157)+t('GOSTOU DAS ARTES?',171,42,400)+t('NOVA COLEÇÃO',334,164,880)+t('DE WALLPAPERS CATÓLICOS',404,48,640)
 +'<ellipse cx="540" cy="1010" rx="470" ry="13" fill="#2a1d10" opacity=".28" filter="url(#b)"/><image href="devleao.png" x="45" y="466" width="990" height="547"/>')+f'<p style="position:absolute;margin:0;left:0;width:1080px;top:1040px;text-align:center;font:34px/42px SS;color:{O}">21 artes para celular, tablet e notebook</p><div style="position:absolute;left:330px;top:1112px;width:420px;height:84px;border-radius:42px;background:#a9733a;text-align:center;font:46px/82px OB;letter-spacing:2px;color:#fff">LINK NA BIO</div>'+LG()
S={1:C1,2:C2,3:C3,4:CV,5:C4}
for i in S:open(f'lb{i}.html','w').write(f'<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><style>{FF}*{{margin:0}}</style><div style="position:relative;width:1080px;height:1350px;overflow:hidden;background:radial-gradient(circle at 50% 42%,#fbfaf8,#f4f2ee)">{S[i]}</div>')
for p in[subprocess.Popen(['node','g4k.js',f'lb{i}',f'lb{i}.png']) for i in S]:assert p.wait()==0
r=[]
for i in S:
    o=grao(cv2.imread(f'lb{i}.png'));cv2.imwrite(f'../papa-leao-max-branco-4k-{i}.jpg',o,[1,95]);r.append(cv2.resize(o,(640,800),interpolation=3))
print(o.shape);cv2.imwrite('z.png',np.hstack(r))
