import re,subprocess
from concurrent.futures import ThreadPoolExecutor as TPE
from fontTools.ttLib import TTFont
f=TTFont('ft2/instrument-serif/package/files/instrument-serif-latin-400-normal.woff2');cm=f.getBestCmap();hm=f['hmtx'];U=f['head'].unitsPerEm;cap=f['OS/2'].sCapHeight/U
wd=lambda s:sum(hm[cm[ord(c)]][0] for c in s)/U
def TI(tx,x,y,w,h):
    fs=min(w/wd(tx),h/cap);print(tx,round(fs),'alt',round(fs*cap),'larg',round(fs*wd(tx)))
    return f'<svg style="left:0;top:0;filter:drop-shadow(0 3px 4px #0005)" width="1080" height="1350"><text x="{x}" y="{y}" font-family="IS" font-size="{fs:.1f}" fill="{G}">{tx}</text></svg>'
s=open('estj.py').read();i=s.index('def raios');s=s[:i]+'T=TI\n'+s[i:]
open('estj_is.py','w').write(s)
nv=open('nv.py').read().replace("open('estj.py')","open('estj_is.py')").split('if __name__')[0];exec(nv)
CS=CSS.replace('</style>','@font-face{font-family:IS;src:url(ft2/instrument-serif/package/files/instrument-serif-latin-400-normal.woff2)}.t{font-family:IS;letter-spacing:.6px}.t b{font-weight:400;color:#f3cf95}</style>')
ora=open('ora.py').read().split('\n',1)[1].split("open('ox")[0];exec(ora)
def R(n,*pp):
    for a,c in pp:
        assert a in ps[n],(n,a);ps[n]=ps[n].replace(a,c)
R(1,(T('SÃO JOÃO',90,232,900,124),T('SÃO JOÃO',540-wd('SÃO JOÃO')*130/cap/2,214,900,130)),(T('EVANGELISTA',90,404,900,144),T('EVANGELISTA',90,408,900,144)),(J(.6,540-590*.6,370-38*.6),J(.59,540-590*.59,386-38*.59)))
R(2,(T('FUGIRAM',90,384,900,134),T('FUGIRAM',86,402,900,156)),('top:404px','top:424px'))
R(3,('font-size:47px;line-height:69px','font-size:52px;line-height:78px'),('top:852px','top:896px'),('João não fez discurso nem milagre. Só ficou ali, ao lado de Jesus e de Maria. E foi ali que ele ouviu: <b>“Eis a tua mãe.”</b> Daquela hora em diante, João a recebeu em sua casa.','João não fez discurso nem milagre.<br>Só ficou ali, ao lado de Jesus e de Maria.<br>E foi ali que ele ouviu: <b>“Eis a tua mãe.”</b><br>Daquela hora em diante,<br>João a recebeu em sua casa.'))
R(4,(T('AMADO',70,1212,480,98),T('AMADO',67,1216,480,104)))
R(5,(T('AMOR”',440,888,520,124),T('AMOR”',437,892,520,122)))
b=b.replace('font-size:45px;line-height:66px','font-size:49px;line-height:72px').replace('</b>, tu que descansaste no peito de Jesus e ficaste aos pés da cruz,<br>','</b>,<br>tu que descansaste no peito de Jesus<br>e ficaste aos pés da cruz,<br>').replace('top:674px','top:694px').replace('nossa Mãe, coragem na hora difícil e<br>fome','nossa Mãe,<br>coragem na hora difícil<br>e fome').replace(T('AMÉM!',90,1056,330,92),T('AMÉM!',90,1070,330,92))
P={1:ps[1],2:ps[2],3:ps[3],4:ps[4],5:ps[5],6:b,7:ps[6],8:ps[7]}
def fx(b):
    b=re.sub(r'(<p class="t"[^>]*?font-size:)(\d+)px',lambda m:f'{m[1]}{round(int(m[2])*1.2)}px',b)
    return b.replace('22px/38px TT','25px/38px IS').replace('padding:1px 18px 0','padding:0 18px').replace('48px/88px TT','52px/80px IS').replace('devj_verde.png','devh.png').replace('Arraste pro lado','ARRASTE PRO LADO').replace('Link nos destaques','LINK NOS DESTAQUES')
def wl(n,W,H,k,top,cx,s):
    t=f'<svg style="left:0;top:0" width="{W}" height="{H}"><g transform="translate({cx} {top}) scale({s})" fill="{G}" text-anchor="middle" font-family="IS"><text y="130" font-size="181">SÃO JOÃO</text><text y="322" font-size="{900/wd("EVANGELISTA"):.0f}">EVANGELISTA</text></g></svg>'
    open(n+'.html','w').write(CS+f'<div class="p" style="width:{W}px;height:{H}px">{t}{J(k,cx-590*k,top+366*s-38*k)}</div>')
wl('w_p',1080,2340,.8,560,540,.86);wl('w_t',1080,1538,.7,110,540,.78);wl('w_l',1920,1200,.58,85,960,.52)
list(TPE(3).map(lambda n:subprocess.run(['node','gotx.js',n],check=True),['w_p','w_t','w_l']))
subprocess.run(['python3','md.py'],check=True,capture_output=True);subprocess.run(['cp','dev.png','devh.png'])
for n,c in P.items():open(f'q{n}.html','w').write(CS+f'<div class="p">{fx(c)}</div>')
