# pergunta "qual santo voce quer ver no proximo post?" (feed e story)
s=open('casanto.py').read();exec(s.split("LOG=lambda")[0])
K='stroke="#fbeeec" stroke-width="1.4"';R='stroke="#f58e86" stroke-width="1.4"'
B=TX('QUAL SANTO',540,392,200,800,a='middle',ex=K)+TX('VOCÊ QUER VER',540,568,160,800,a='middle',ex=K)+TX('NO PRÓXIMO',540,762,182,800,a='middle',ex=K)+TX('POST?',540,980,250,540,a='middle',fill='#f58e86',ex=R)+aur(540,188,96,4)
def pag(n,W,H_,y,t,ly):open(n+'.html','w').write(CS+f'<div class="p" style="width:{W}px;height:{H_}px"><div style="left:0;top:{y}px;width:1080px;height:1350px">{sv(B)}<p class="t" style="position:absolute;top:1048px;font-size:44px;line-height:56px">{t}</p></div><img src="lgw.svg" style="left:488px;top:{ly}px;width:104px;opacity:.8"></div>')
pag('cq1',1080,1350,0,'Escreve o nome dele <b>nos comentários</b>',1262)
pag('cq2',1080,1920,130,'Responde <b>aqui embaixo</b>',1640)
subprocess.run('node g4k.js cq1 cq1.png & node rs.js cq2,1080,1920,2; wait',shell=True,check=True)
r=[]
for a,b in(('cq1','post-4k'),('cq2','story')):
    o=grao(cv2.imread(a+'.png'));cv2.imwrite(f'../qual-santo-{b}.jpg',o,[1,96]);print(o.shape);r.append(cv2.resize(o,(int(o.shape[1]*1100/o.shape[0]),1100),interpolation=3))
cv2.imwrite('z.png',np.hstack(r))
# story com espaco grande para a enquete
open('cq3.html','w').write(CS+f'<div class="p" style="width:1080px;height:1920px"><div style="left:119px;top:112px;width:1080px;height:1350px;transform-origin:0 0;transform:scale(.78)">{sv(B)}</div><p class="t" style="top:916px;font-size:42px;line-height:54px">Vota <b>aqui embaixo</b></p><img src="lgw.svg" style="left:488px;top:1690px;width:104px;opacity:.8"></div>')
subprocess.run(['node','rs.js','cq3,1080,1920,2'],check=True)
o=grao(cv2.imread('cq3.png'));cv2.imwrite('../qual-santo-story-enquete.jpg',o,[1,96]);z=cv2.resize(o,(619,1100),interpolation=3)
g=z.copy();cv2.rectangle(g,(90,int(1010*.573)),(529,int(1650*.573)),(255,255,255),2);cv2.imwrite('z.png',np.hstack([z,g]))
