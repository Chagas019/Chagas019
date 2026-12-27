# wallpapers das artes aprovadas depois do pack: molde unico, desenho afastado das bordas, 3 tamanhos
import cv2,numpy as np,subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor
FN=dict(CD='ft2/cinzeldeco/package/files/cinzel-decorative-latin-700-normal.woff2',BO='ft2/bodoni-moda/package/files/bodoni-moda-latin-400-normal.woff2',OB='ft3/oranienbaum/package/files/oranienbaum-latin-400-normal.woff2',PI='ft3/pirata-one/package/files/pirata-one-latin-400-normal.woff2',CG='cg.ttf')
for f in FN.values():assert os.path.exists(f),f
FF=''.join(f'@font-face{{font-family:{k};src:url({v})}}' for k,v in FN.items())
OURO=('#b07a2c','#7a4a14');CLARO=('#f3dfae','#d3a559');AMAR=('#ffe95a','#e6b412');BR=('#fdf3ee','#f6e4de');AZ=('#2f5d80','#21445f')
BEGE='radial-gradient(ellipse 90% 60% at 50% 42%,#fbf4e4,#fbf4e400),linear-gradient(#efe4cd,#dccaa8 60%,#c6b087)'
VERDE='linear-gradient(#127a76,#0b6461 45%,#04504e 70%,#013433)'
ESC='radial-gradient(ellipse 90% 60% at 50% 46%,#0d4a43,#0d4a4300),linear-gradient(#042a27,#03211f)'
VAP='radial-gradient(ellipse 90% 60% at 50% 46%,#4f7a5f,#4f7a5f00),linear-gradient(#33553e,#294735)'
VERM='linear-gradient(#a23b37,#96302c 45%,#861d19)'
# nome: (fundo, cor do texto, linhas[(texto,fonte,altura rel.)], desenho, logo escura?, assinatura(x,y,giro,tam,cor), extra)
A={
'nossa-senhora-de-guadalupe':(None,('#0f5c39','#0b4a2d'),[('Nossa Senhora de','BO'),('GUADALUPE','BO')],'guad_f.png',0,None,'mex'),
'medalha-de-sao-bento':(ESC,CLARO,[('São Bento','PI')],'verso.png',0,None,'fio'),
'santa-terezinha-rosas':(ESC,CLARO,[('Santa','PI'),('Terezinha','PI')],'tere.png',0,(.5,.8,-90),''),
'nossa-senhora-da-conceicao':(ESC,CLARO,[('Nossa Senhora da','PI'),('Conceição','PI')],'conc.png',0,(.5,.6,-90),''),
'sao-joao-evangelista':(VERDE,CLARO,[('São João','CD'),('Evangelista','CD')],'jos4.png',0,None,''),
'sao-joao-evangelista-cruz':(BEGE,OURO,[('São João','CD'),('Evangelista','CD')],'jn.png',1,None,''),
'sao-francisco-e-o-lobo':(VERDE,CLARO,[('São Francisco','CD'),('de Assis','CD')],'frs.png',0,None,'chao'),
'papa-leao-xiv':(BEGE,OURO,[('Papa','CD'),('Leão XIV','CD')],'mp.png',1,(.5,.6,-85),'chao'),
'ele-esta-inclinado':('linear-gradient(#a95c59,#96443f 48%,#742c2b)',CLARO,[('Ele está','CD'),('Inclinado','CD')],'jf3.png',0,(.36,.52,-62),'chao'),
'santuario-de-aparecida':('linear-gradient(#0f9a48,#007a3a 55%,#00501f)',AMAR,[('Santuário de Nossa Senhora','CD'),('Aparecida','CD')],'sa.png',0,None,'ass'),
'nossa-senhora-aparecida':(VAP,CLARO,[('Nossa Senhora','CD'),('Aparecida','CD')],'nb.png',0,(.5,.6,-90),'chao'),
'coroa-de-nossa-senhora':(VAP,CLARO,[('Salve, Rainha!','CD')],'co_cut.png',0,(.5,.8,0),'fade'),
'sagrada-familia':(BEGE,OURO,[('Sagrada','CD'),('Família','CD')],'sfp_cut.png',1,(.5,.6,-72),'chao'),
'quadro-de-aparecida':(VAP,CLARO,[('Nossa Senhora','CD'),('Aparecida','CD')],'quadro.png',0,None,''),
'sagrada-familia-lirios':(None,AZ,[('Sagrada','BO'),('Família','BO')],'LIR',0,None,''),
'frei-gilson-e-padre-edmilson':('radial-gradient(ellipse 80% 70% at 50% 45%,#946a48,#7a5238 60%,#5f3f2a)',BR,None,'FREI',0,None,''),
'acolitos':('linear-gradient(#efebdf,#ebe5d8 55%,#d9d1c4)',BR,None,'ACO',1,None,''),
'acolitos-vela-e-turibulo':(ESC,CLARO,[('Acólitos','PI')],'act.png',0,(.235,.875,-90,.03),'vela'),
'ser-pascom':(ESC,CLARO,[('Ser Pascom','PI')],'mao.png',0,None,'canto'),
'sao-carlo-acutis-heroi':(VERM,BR,[('SÃO CARLO','OB'),('ACUTIS','OB')],'aranha_t.png',0,(.16,.6,5),'chao'),
'sao-carlo-acutis':(VERM,BR,[('SÃO CARLO','OB'),('ACUTIS','OB')],'calu.png',0,(.45,.415,0,.02),'chao'),
'sao-carlo-acutis-bandeira':(VERM,BR,[('SÃO CARLO','OB'),('ACUTIS','OB')],'BAN',0,None,''),
}
def rec(f):
    n='wp/'+f.replace('.png','_r.png')
    if not os.path.exists(n):
        a=cv2.imread(f,-1);m=(a[...,3]>40).astype(np.uint8);_,L,st,_=cv2.connectedComponentsWithStats(m);ok=np.isin(L,[i for i in range(1,len(st)) if st[i,4]>m.sum()*.002]).astype(np.uint8)
        x,y,w,h=cv2.boundingRect(ok)
        a[...,3]=a[...,3]*cv2.dilate(ok,np.ones((5,5),np.uint8));a=a[max(0,y-3):y+h+3,max(0,x-3):x+w+3]
        k=min(1,2700/max(a.shape[:2]))
        if k<1:
            A_=a[...,3:].astype(np.float32)/255;p=cv2.resize(np.dstack([a[...,:3]*A_,A_]),None,fx=k,fy=k,interpolation=3);a=np.dstack([p[...,:3]/np.maximum(p[...,3:],1e-3),p[...,3]*255]).clip(0,255).astype(np.uint8)
        cv2.imwrite(n,a,[16,1])
    h,w=cv2.imread(n,-1).shape[:2];return n,w/h
TAM={'celular':(645,1398,.265,.835,.64,.70),'tablet':(834,1112,.10,.875,.50,.60),'notebook':(1280,800,.085,.875,.27,.46)}
def titulo(L,w,cor,i):          # largura w; linha 1 menor quando e apoio
    from PIL import ImageFont
    o=f'<linearGradient id="{i}" x2="0" y2="1"><stop stop-color="{cor[0]}"/><stop offset="1" stop-color="{cor[1]}"/></linearGradient>';y=0
    for j,(t,f) in enumerate(L):
        ap=len(L)==2 and j==0 and t.split()[-1] in('de','da','Senhora')or t in('Papa','Ele está','Santa')
        if 'Santuário' in t:ap=0
        W=w*(.72 if ap and len(t)>9 else .36 if ap else 1);fs=W/MED[(t,f)];fs=min(fs,w*.27);y+=fs*(.74 if j==0 else .94)+(0 if j==0 else 0)
        o+=f'<text x="{w/2:.1f}" y="{y:.1f}" text-anchor="middle" font-family="{f}" font-size="{fs:.1f}" fill="url(#{i})">{t}</text>'
        y+=fs*(.10 if j==0 and len(L)>1 else 0)
    return o,y+4
MED={}
def medir():
    from fontTools.ttLib import TTFont
    for v in A.values():
        for t,f in v[2] or []:
            F=TTFont(FN[f])
            if f=='BO':MED[(' '.join(x[0] for x in v[2]),f)]=sum(F['hmtx'][F.getBestCmap()[ord(x)]][0] for x in ' '.join(q[0] for q in v[2]))/F['head'].unitsPerEm
            c=F.getBestCmap();MED[(t,f)]=sum(F['hmtx'][c.get(ord(x),c[32])][0] for x in t)/F['head'].unitsPerEm
def cenas():
    g={}
    s=open('sfmarrom3.py').read().split('import sys\nCENA')[0];d={};exec(s.split('\nP={')[0],d);k=.68;d['CX']=1
    d['P1']=eval("sv(janela(540,178,356,560)+som(545,246+1300*.68,300)+N('FREI',56,690,38,sy=1.2)+N('GILSON',54,778,75)+N('PADRE',1024,690,38,'end',1.2)+N('EDMILSON',1026,778,58,'end',1.81,ls=0)+bon(.68,540-525*.68,246,1105))",d);g['FREI']=(d['P1'],d['CS'])
    s=open('acopost.py').read();d={};exec(s.split('\nK=1.72')[0],d);g['ACO']=(d['CENA'],d['CS'])
    return g
def pag(n,t,CEN):
    bg,cor,L,des,esc,sg,ex=A[n];W,H,y0,y1,tw,fw=TAM[t];y0*=H;y1*=H;b=''
    lw=W*(.105 if t=='celular' else .085 if t=='tablet' else .05);css=FF
    logo=lambda y:f'<img src="lgw.svg" style="left:{W/2-lw/2:.1f}px;top:{y:.1f}px;width:{lw:.1f}px;{"filter:brightness(0) invert(27%) sepia(40%) saturate(1200%) hue-rotate(110deg)" if ex=="mex" else "filter:brightness(0);opacity:.72" if esc else "opacity:.92"}">'
    if des in('FREI','ACO'):
        k=min(W*.93/1080,(y1-y0)/1130);c,cs=CEN[des];css+=cs.split('<style>')[1].split('body{')[0]+'.c svg{position:absolute;left:0;top:0}'
        yy=(y0+y1)/2-650*k;b+=f'<div class="c" style="left:{W/2-540*k:.1f}px;top:{yy:.1f}px;width:1080px;height:1350px;transform-origin:0 0;transform:scale({k:.4f})">{c}</div>'+logo(yy+1215*k)
    elif des=='LIR':
        d={};exec(open('caquad.py').read().split('\nW0=')[0],d);bg='linear-gradient(#f3efe3,#efe9da 55%,#e2d6c4)'
        e={'celular':W/1080,'tablet':.67,'notebook':.56}[t];Y=H-1350*e;x0=W/2-540*e;c1='sagrada' in n;tw=tw*.95
        lado=lambda im,ex='':''.join(f'<g transform="translate({540+1078*i} 0) scale({-1 if i%2 else 1} 1)"><image href="{im}" x="-541" y="178" width="1082" height="1350"/>{ex}</g>' for i in(0,-1,1))
        if c1:mid='<circle cx="560" cy="440" r="215" fill="url(#ci)"/>';fig=d['fam'](.86,75,215)
        else:
            mid='<circle cx="500" cy="552" r="190" fill="url(#ci)"/>';z=1.36;qx,qy=115,374
            fig=f'<g transform="translate({qx} {qy}) scale({z})"><image href="cacarro_t.png" width="625" height="500"/><text transform="translate(211 191) rotate(5)" font-family="CG" font-size="7.8" fill="#f6ead0">chagas_criativo</text></g><linearGradient id="ng" x2="0" y2="1"><stop stop-color="#020a06" stop-opacity="0"/><stop offset=".9" stop-color="#010503"/></linearGradient><mask id="cq" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1350"><image href="cacarro_t.png" x="{qx}" y="{qy}" width="{625*z}" height="{500*z}"/></mask><rect y="{qy+500*z-150}" width="1080" height="154" fill="url(#ng)" mask="url(#cq)"/>'
        pt=(lambda x,y,z_,g_:d['pet'](x if c1 else x+(-70 if x<500 else 70),y+(0 if c1 else 130),z_,g_));sc=mid+lado('lir_f.png','<rect x="-541" y="593" width="1082" height="150" fill="url(#hz)"/>')+fig+lado('lir_p.png')+pt(150,330,.5,-18)+pt(850,300,.45,25)+pt(900,500,.5,-35)
        css+=d['FF'];b+=f'<svg style="left:0;top:0" width="{W}" height="{H}">{d["DEF"]}<g transform="translate({x0:.1f} {Y:.1f}) scale({e})">{sc}</g></svg>'
        T,th=titulo(L,W*tw,cor,'tg');topo=Y+(215 if c1 else 370)*e;ty=max(y0*(.5 if t=='notebook' else 1),topo-th-W*(.05 if t!='notebook' else .015))
        if t=='notebook':ty=H*.05;T,th=titulo([(' '.join(x[0] for x in L),'BO')],W*.4,cor,'tg');b+=f'<svg style="left:{W*.3:.1f}px;top:{ty:.1f}px;overflow:visible" width="{W*.4}" height="{th}">{T}</svg>'
        else:b+=f'<svg style="left:{W/2-W*tw/2:.1f}px;top:{ty:.1f}px;overflow:visible" width="{W*tw:.1f}" height="{th:.1f}">{T}</svg>'
        b+=f'<div style="left:0;top:{H*.87:.1f}px;width:{W}px;height:{H*.13+1:.1f}px;background:linear-gradient(#01050300,#010503dd 62%,#010503f2)"></div><img src="lgw.svg" style="left:{W/2-lw/2:.1f}px;top:{H*.94:.1f}px;width:{lw:.1f}px;filter:drop-shadow(0 1px 4px #000) drop-shadow(0 0 3px #000)">'
    else:
        if ex=='mex' and t!='celular':tw=.29 if t=='tablet' else .25
        T,th=titulo(L,W*tw,cor,'tg');gap=W*(.045 if t!='notebook' else .018)
        if des=='BAN':ar=1.5
        else:src,ar=rec(des)
        fh=y1-y0-th-gap;w=min(fh*ar,W*fw)
        if t=='celular':w=min(w,W*fw)
        if ex=='canto':
            w=min(W*(.8 if t=='celular' else .72 if t=='tablet' else .42),(H-y0-th-gap)*ar);h=w/ar;ty=y0;b+=f'<img src="{src}" style="left:0;top:{H-h+1:.1f}px;width:{w:.1f}px">'
            b+=f'<svg style="left:{W/2-W*tw/2:.1f}px;top:{ty:.1f}px" width="{W*tw}" height="{th}">{T}</svg>'+f'<img src="lgw.svg" style="left:{W*.86-lw/2:.1f}px;top:{H*.9:.1f}px;width:{lw:.1f}px;opacity:.92">'
        else:
            h=w/ar;top=y0+(y1-y0-th-gap-h)*(.5 if t!='celular' else .42);fx=W/2-w/2;fy=top+(0 if ex=='fio' else th+gap)
            if ex=='mex':
                bg='linear-gradient(90deg,#0c5a37 0,#126b43 33.33%,#efe7d6 33.33%,#f7f0e2 50%,#efe7d6 66.66%,#b51523 66.66%,#97101d 100%)'
            if ex=='mex' and t=='celular':     # nome repartido nas tres faixas
                f2=W*.128;th=W*.045+f2*.98;T=f'<linearGradient id="tg" x2="0" y2="1"><stop stop-color="#f3dfae"/><stop offset="1" stop-color="#d9b06a"/></linearGradient><g transform="translate({-(W/2-W*tw/2):.1f} 0)" font-family="BO" text-anchor="middle"><text x="{W/2}" y="{W*.036:.1f}" font-size="{W*.0335:.1f}" fill="#0f5c39">Nossa Senhora de</text>'+''.join(f'<text x="{W*q:.1f}" y="{th:.1f}" font-size="{f2:.1f}" fill="{c_}">{x_}</text>' for q,x_,c_ in((.172,'GUA','url(#tg)'),(.5,'DAL','#0f5c39'),(.822,'UPE','url(#tg)')))+'</g>'
            if ex=='fio':b+=f'<svg style="left:0;top:0" width="{W}" height="{H}"><path d="M{W/2-w*.55} -5L{W/2} {fy+w*.03}L{W/2+w*.55} -5" fill="none" stroke="#3a2410" stroke-width="{w*.022}"/><path d="M{W/2-w*.55} -5L{W/2} {fy+w*.03}L{W/2+w*.55} -5" fill="none" stroke="#8a6231" stroke-width="{w*.011}"/></svg>'
            if ex=='fio':ty=fy+h+gap*1.3;fy0=fy;ty-=0
            else:ty=top
            if ex in('chao','vela'):b+=f'<div style="left:{fx-w*.12:.1f}px;top:{fy+h-w*.045:.1f}px;width:{w*1.24:.1f}px;height:{w*.08:.1f}px;background:radial-gradient(closest-side,#0006,#0000)"></div>'
            if des=='BAN':
                b+=f'<svg style="left:{fx:.1f}px;top:{fy:.1f}px" width="{w:.1f}" height="{h:.1f}" viewBox="0 0 820 547"><path fill="#1d6b45" d="M0 0H275V547H0Z"/><path fill="#fbeeec" d="M273 0H547V547H273Z"/><path fill="#cf3a3f" d="M546 0H820V547H546Z"/><svg x="273.3" width="273.4" height="547"><image href="retrato.png" x="-4" y="14" width="282" height="551"/></svg></svg>'
                b+=f'<div style="left:{fx:.1f}px;width:{w:.1f}px;top:{fy+h+3:.1f}px;text-align:right;font:{w*.042:.1f}px CG;color:#fbeeec">chagas_criativo</div>'
            else:b+=f'<img src="{src}" style="left:{fx:.1f}px;top:{fy:.1f}px;width:{w:.1f}px;{"-webkit-mask-image:linear-gradient(#000 74%,#0000 99%)" if ex=="fade" else ""}">'
            if ex=='vela':
                u=h*.05;X=fx+w*.1995;Y=fy+h*.047      # chama acesa sobre o pavio
                b+=f'<div style="left:{X-u*3.4:.1f}px;top:{Y-u*4:.1f}px;width:{u*6.8:.1f}px;height:{u*6.8:.1f}px;background:radial-gradient(closest-side,#ffcf6a88,#ffb84a33 45%,#0000)"></div><svg style="left:{X-u:.1f}px;top:{Y-u*1.5:.1f}px" width="{2*u:.1f}" height="{1.6*u:.1f}" viewBox="-50 -75 100 80"><path d="M0 -72C6 -50 19 -38 18 -19C17 -6 9 1 0 1C-9 1 -17 -6 -18 -19C-19 -34 -7 -44 0 -72Z" fill="#ffb02e" stroke="#4a2408" stroke-width="3"/><path d="M1 -48C5 -34 11 -27 10 -15C9 -6 5 -2 0 -2C-5 -2 -10 -7 -10 -15C-10 -25 -3 -32 1 -48Z" fill="#fff0b0"/><path d="M0 2V-9" stroke="#2a1608" stroke-width="3.5" stroke-linecap="round"/></svg>'
            if ex=='ass':b+=f'<div style="left:{fx:.1f}px;width:{w:.1f}px;top:{fy+h+2:.1f}px;text-align:right;font:{w*.05:.1f}px CG;color:#fff3b8">chagas_criativo</div>'
            if sg:
                q=(sg+(None,None))[:5];f_=(q[3] or .03)*h;b+=f'<div style="left:{fx+q[0]*w:.1f}px;top:{fy+q[1]*h:.1f}px;transform:translate(-50%,-50%) rotate({q[2]}deg);font:{f_:.1f}px CG;letter-spacing:.02em;color:{q[4] or "#ecc98c"};white-space:nowrap">chagas_criativo</div>'
            b+=f'<svg style="left:{W/2-W*tw/2:.1f}px;top:{ty:.1f}px;overflow:visible" width="{W*tw:.1f}" height="{th:.1f}">{T}</svg>'
            fim=ty+th if ex=='fio' else fy+h
            b+=logo(min(H*(.885 if t=='celular' else .905),fim+W*(.055 if t=='celular' else .035 if t=='tablet' else .02)))
    open(f'wp_{n}_{t}.html','w').write(f'<!DOCTYPE html><meta charset="utf-8"><style>{css}body{{margin:0}}.p{{position:relative;width:{W}px;height:{H}px;overflow:hidden}}.p>*{{position:absolute}}</style><div class="p" style="background:{bg}">{b}</div>')
    return f'wp_{n}_{t},{W},{H},3'
if __name__=='__main__':
    al=[a for a in sys.argv[1:] if a in A] or list(A);tm=[a for a in sys.argv[1:] if a in TAM] or list(TAM)
    medir();C=cenas()
    with ThreadPoolExecutor(3) as e:list(e.map(rec,{A[n][3] for n in al if A[n][3].endswith('.png')}))
    J=[pag(n,t,C) for n in al for t in tm];G=[J[i::4] for i in range(4)]
    for p in[subprocess.Popen(['node','rs.js']+g) for g in G if g]:assert p.wait()==0
    from giro import grao
    def fim(j):
        q=j.split(',')[0];_,n,t=q.split('_');o=grao(cv2.imread(q+'.png'));os.makedirs(f'../wallpapers-novos/{t}',exist_ok=True);cv2.imwrite(f'../wallpapers-novos/{t}/{n}.jpg',o,[1,94]);os.remove(q+'.png')
        return t,cv2.resize(o,None,fx=640/o.shape[0],fy=640/o.shape[0],interpolation=3)
    with ThreadPoolExecutor(3) as e:R=list(e.map(fim,J))
    for t in tm:
        c=[r for q,r in R if q==t];n=10 if t=='celular' else 5 if t=='tablet' else 4
        while len(c)%n:c.append(np.zeros_like(c[0]))
        s=np.vstack([np.hstack(c[i:i+n]) for i in range(0,len(c),n)]);cv2.imwrite(f'zw_{t}.png',s);print(t,s.shape)
