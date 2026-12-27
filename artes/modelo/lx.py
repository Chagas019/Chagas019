src=open('gz2.py').read().split("s=open('estj.py')")[0];exec(src)
exec(open('estj_is.py').read().rsplit('ps={}',1)[0])
T=TI
s_=open('gz2.py').read();import re as _r
CS=CSS.replace('</style>','@font-face{font-family:IS;src:url(ft2/instrument-serif/package/files/instrument-serif-latin-400-normal.woff2)}.t{font-family:IS;letter-spacing:.6px}.t b{font-weight:400;color:#f3cf95}</style>')
def J(k,x,y,ex=''):return f'<img src="lp.png" style="left:{x:.1f}px;top:{y:.1f}px;width:{1200*k:.1f}px;filter:drop-shadow(0 0 24px #0008);{ex}">'
def p(x,y,fs,lh,t,w=920,ex=''):return f'<p class="t" style="left:{x}px;top:{y}px;width:{w}px;font-size:{fs}px;line-height:{lh}px;{ex}">{t}</p>'
def C(tx,y,h,w=900):
    fs=min(w/wd(tx),h/cap);return T(tx,540-fs*wd(tx)/2,y,w,h)
gold='color:#f3cf95'
pil='<div style="left:792px;top:1262px;border:2px solid #cfe6db;border-radius:22px;font:25px/38px IS;letter-spacing:1px;color:#e6f2ea;padding:0 18px">ARRASTE PRO LADO ›</div>'
P={}
k=.585;P[1]=raios(1500,120)+C('PAPA',168,92)+C('LEÃO XIV',384,150)+J(k,540-602*k,396-32*k)+LG()+pil
k=.86;P[2]=raios(-300,-100)+p(90,96,60,66,'As primeiras palavras dele<br>para o mundo foram de')+T('PAZ',86,402,900,156)+p(90,424,60,66,'“A paz esteja <b>com todos vós!</b>”')+J(k,540-610*k,536-32*k)+'<div style="left:0;top:1100px;width:1080px;height:250px;background:linear-gradient(#0000,#012524cc)"></div>'+LG()
P[3]=raios(540,-260,.1,60)+T('DE CHICAGO A ROMA',90,456,900,130)+p(90,486,60,76,'Robert Francis Prevost nasceu em 1955.<br>Frade agostiniano, partiu em 1985<br>para a <b>missão no Peru</b>.<br>Lá, foi bispo de Chiclayo.<br>Em 8 de maio de 2025,<br>tornou-se <b>o 267º Papa</b>.')+LG()
k=.8;sm=850;cx=1080-(sm-610)*k;B=lambda c:raios(c,-420,.09,60)+burst(c,430,345,535)
fg=lambda off:J(k,1080-sm*k-off,84-32*k)
P[4]=B(cx)+fg(0)+p(70,740,52,60,'Primeiro Papa nascido<br>nos Estados Unidos e<br>primeiro da Ordem de<br>Santo Agostinho.<br>Do Peru, trouxe<br>um coração',500)+T('MISSIONÁRIO',68,1200,400,104)+LG()
P[5]=B(cx-1080)+fg(1080)+p(440,420,56,64,'Na primeira bênção,<br>ele pediu: <b>“Sem medo,<br>unidos de mãos dadas<br>com Deus e uns com<br>os outros, sigamos em</b>',620)+T('FRENTE!”',437,884,560,122)+p(440,906,34,44,'Bênção Urbi et Orbi, 8 de maio de 2025',620,gold)+p(440,978,56,64,'Hoje, reze um Pai-Nosso<br>pelo Papa. <u>Ele precisa</u>.',620)+LG()
P[6]=raios(540,-260,.1,60)+'<img src="pomba.png" style="left:470px;top:250px;width:640px;opacity:.2;-webkit-mask-image:radial-gradient(ellipse 50% 46% at 56% 44%,#000 72%,#0000)">'+T('ORAÇÃO PELO PAPA',90,250,900,118)+p(90,372,59,72,'Senhor Jesus, Bom Pastor,<br>guarda o <b>Papa Leão XIV</b>,<br>que escolheste para conduzir<br>a tua Igreja.')+p(90,694,59,72,'Dá-lhe saúde, sabedoria e coragem<br>para anunciar a tua paz,<br>e faz de nós um só povo.')+T('AMÉM!',90,1070,330,92)+LG()
def wl(n,W,H,k,top,cx,s):
    t=f'<svg style="left:0;top:0" width="{W}" height="{H}"><g transform="translate({cx} {top}) scale({s})" fill="{G}" text-anchor="middle" font-family="IS"><text y="90" font-size="120">PAPA</text><text y="300" font-size="215">LEÃO XIV</text></g></svg>'
    open(n+'.html','w').write(CS+f'<div class="p" style="width:{W}px;height:{H}px">{t}{J(k,cx-602*k,top+340*s-32*k)}</div>')
wl('w_p',1080,2340,.8,580,540,.86);wl('w_t',1080,1538,.7,120,540,.78);wl('w_l',1920,1200,.55,90,960,.52)
list(TPE(3).map(lambda n:subprocess.run(['node','gotx.js',n],check=True),['w_p','w_t','w_l']))
subprocess.run(['python3','md.py'],check=True,capture_output=True);subprocess.run(['cp','dev.png','devl.png'])
for n in(7,8):P[n]=open(f'q{n}.html').read().split('<div class="p">',1)[1].rsplit('</div>',1)[0].replace('devh.png','devl.png')
for n,c in P.items():open(f'l{n}.html','w').write(CS+f'<div class="p">{c}</div>')
