src=open('estj.py').read();exec(src)
b=raios(540,-260,.1,60)+'<img src="agu.png" style="left:330px;top:150px;width:880px;opacity:.24;-webkit-mask-image:radial-gradient(ellipse 46% 50% at 60% 46%,#000 55%,#0000)">'
b+=T('ORAÇÃO',90,268,560,118)
b+='<p class="t" style="left:90px;top:372px;width:900px;font-size:45px;line-height:66px">São João Evangelista, <b>discípulo amado</b>, tu que descansaste no peito de Jesus e ficaste aos pés da cruz,<br>ensina-nos a permanecer com Ele.</p>'
b+='<p class="t" style="left:90px;top:674px;width:900px;font-size:45px;line-height:66px">Dá-nos amor a Maria, nossa Mãe, coragem na hora difícil e<br>fome da Palavra.</p>'
b+=T('AMÉM!',90,1056,330,92)+LG()
open('ox.html','w').write(CSS+f'<div class="p">{b}</div>')
