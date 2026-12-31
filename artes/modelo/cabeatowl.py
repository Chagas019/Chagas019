# wallpapers do Carlo em traco de quadrinho: figura e bandeira
s=open('cabeato.py').read();exec(s.split("wl('w_p'")[0])
wl('bw1',1080,2340,1.15,-161,560,C1+L(1080,1995,130));wl('bw2',1024,1366,.98,-86,28,C1+L(1024,1258,104));wl('bw3',1920,1080,.82,460,-12,C1+L(1920,998,88))
def nm(cx,y,e):return f'<svg style="left:0;top:0;overflow:visible" width="10" height="10">{DF}<g transform="translate({cx} {y}) scale({e}) translate(-540 0)">{nome}</g></svg>'
def ban(n,W,H_,e,x,y,ny,ne,ly,lw):open(n+'.html','w').write(CS+f'<div class="p" style="width:{W}px;height:{H_}px"><div style="left:{x}px;top:{y}px;width:1080px;height:1350px;transform-origin:0 0;transform:scale({e})">{C2}</div>{nm(W/2,ny,ne)}<img src="lgw.svg" style="left:{W/2-lw/2}px;top:{ly}px;width:{lw}px;opacity:.85"></div>')
ban('bb1',1080,2340,1.12,-65,330,1510,.86,2010,130)      # bandeira y=812..1424
ban('bb2',1920,1080,.98,431,-330,690,.62,985,90)          # bandeira y=91..627
T_=(('bw1',1080,2340,'celular'),('bw2',1024,1366,'tablet'),('bw3',1920,1080,'computador'),('bb1',1080,2340,'bandeira-celular'),('bb2',1920,1080,'bandeira-computador'))
subprocess.run('node rs.js '+' '.join(f'{a},{w},{h},2' for a,w,h,_ in T_),shell=True,check=True)
def g(t):
    o=grao(cv2.imread(t[0]+'.png'));cv2.imwrite(f'../carlo-quadrinho-vermelho-{t[3]}.jpg',o,[1,96]);print(t[3],o.shape);return cv2.resize(o,(int(o.shape[1]*800/o.shape[0]),800),interpolation=3)
with ThreadPoolExecutor(3) as e:cv2.imwrite('z.png',np.hstack(list(e.map(g,T_))))
