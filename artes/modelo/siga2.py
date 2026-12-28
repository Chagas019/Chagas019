# slide verde "siga Chagas Criativo e Jailton Leal"
import subprocess,cv2,re
a=open('apb.py').read();exec(a[:a.index('v=4.06')])
t=open('tig.html').read();assert 'Ceo <span style="color:#8fa6ff">@chagas_catolico</span>\n' in t
u=t.replace('Ceo <span style="color:#8fa6ff">@chagas_catolico</span>\n','').replace('top:192px;font-size:14px;line-height:18.5px','top:196px;font-size:14px;line-height:23px')
open('tig_s.html','w').write(u)
js=open('tela.js').read().replace("['tig','tcam']","['tig_s']");open('tela_s.js','w').write(js);subprocess.run(['node','tela_s.js'],check=True)
exec(open('instahd.py').read().replace("'tig.png'","'tig_s.png'").replace("'instahd.png'","'insta_s.png'"))
a=open('apb.py').read();exec(a[:a.index('v=4.06')])
p=lambda y,x:f'<p style="margin:0;left:0;top:{y}px;width:1080px;text-align:center;font:56px/64px IS;letter-spacing:.6px;color:#fbf3d6">{x}</p>'
b=lambda x:f'<span style="color:#ffd84a">{x}</span>'
h=p(62,f'Para {b("mais artes")} como essa, siga')+G(T('Chagas Criativo',540,226,940,96,'middle')+T('Jailton Leal',540,406,760,96,'middle'))+p(246,'e')+p(446,f'no {b("Instagram")}')
h+='<div style="left:0;top:0;width:1080px;height:1350px;-webkit-mask:linear-gradient(#000 84%,#0000 92%)"><img src="insta_s.png" style="position:absolute;left:165px;top:520px;width:800px;filter:drop-shadow(0 20px 24px #0007)"></div>'+LG
open('sg.html','w').write(CS+f'<div class="p">{h}</div>');subprocess.run(['node','g4k.js','sg','sg.png'],check=True)
z=cv2.imread('sg.png');cv2.imwrite('../siga-chagas-criativo-e-jailton-leal-4k.jpg',z,[1,95]);print(z.shape);cv2.imwrite('zz.png',cv2.resize(z,(1080,1350),interpolation=3))
