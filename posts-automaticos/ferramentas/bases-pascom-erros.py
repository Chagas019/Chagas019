# Bases do carrossel "4 erros que a PASCOM comete ao fotografar com o celular" (2026-12-03).
# As 5 imagens dele, sem alterar: só o texto original apagado (inpaint) para receber o texto dele.
import cv2, numpy as np, sys
R='/home/user/Chagas019/posts-automaticos/estilo/referencias/'
O='/home/user/Chagas019/posts-automaticos/design/imagens/pascom/'
def tophat(g,k): return cv2.morphologyEx(cv2.GaussianBlur(g,(3,3),0),cv2.MORPH_TOPHAT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k)))
def limpa(m,mn=12):
    n,l,st,_=cv2.connectedComponentsWithStats(m)
    for i in range(1,n):
        if st[i,4]<mn: m[l==i]=0
    return m
def grao(im,m,s=7):
    n=np.random.default_rng(1).normal(0,s,im.shape)
    out=im.astype(float); mm=(cv2.GaussianBlur(m,(0,0),2)/255.)[...,None]
    return np.clip(out+n*mm,0,255).astype(np.uint8)

def poster():
    im=cv2.imread(R+'13-oficial-possible-scenarios.jpg')
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); s=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)[...,1]
    th=tophat(g,31)
    m=((th>22)&(s<60)&(g>175)).astype(np.uint8)*255
    band=np.zeros_like(m)
    cv2.fillPoly(band,[np.array([(335,140),(725,165),(725,215),(800,225),(800,370),(335,330)])],255)  # "and other" (sem a faixa do topo)
    cv2.fillPoly(band,[np.array([(335,930),(600,930),(600,870),(720,870),(720,930),(845,930),(845,1235),(335,1235)])],255)  # "possible scenarios"
    m&=band
    th2=tophat(g,15)
    f=((th2>30)&(s<70)&(g>150)).astype(np.uint8)*255
    fb=np.zeros_like(f); cv2.fillPoly(fb,[np.array([(500,1205),(712,1200),(712,1255),(500,1262)])],255)
    cv2.fillPoly(fb,[np.array([(712,1190),(842,1187),(842,1236),(712,1246)])],255)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((2,2),np.uint8)); m=limpa(m)
    m=cv2.dilate(m,np.ones((9,9),np.uint8))  # pega o contorno escuro fino das letras
    cv2.fillPoly(m,[np.array([(500,1208),(712,1203),(712,1252),(500,1258)])],255)   # linha de apoio
    cv2.fillPoly(m,[np.array([(714,1192),(843,1188),(843,1240),(714,1248)])],255)   # bloco mono
    out=cv2.inpaint(im,m,9,cv2.INPAINT_TELEA)
    out=grao(out,m)
    cv2.imwrite(O+'base-poster.png',out); cv2.imwrite('/tmp/claude-0/-home-user-Chagas019/b4a6bfe0-76bd-5bd8-9fab-8f92513e7867/scratchpad/e/m-poster.png',m)


def ruining():
    im=cv2.imread(R+'14-ruining-future.jpg'); b,g,r=[im[...,i].astype(int) for i in range(3)]
    azul=((b>r+50)&(b>g+30)).astype(np.uint8)*255
    z=np.zeros_like(azul)
    for p in [[(100,118),(380,115),(380,215),(300,215),(300,190),(100,190)],          # ruining
              [(120,447),(368,452),(392,438),(480,430),(490,585),(120,595)],          # future
              [(100,105),(130,105),(130,128),(100,128)],[(345,112),(378,112),(378,135),(345,135)],
              [(370,210),(400,210),(400,235),(370,235)],[(103,420),(132,420),(132,445),(103,445)]]:
        cv2.fillPoly(z,[np.array(p)],255)
    cv2.ellipse(z,(258,212),(40,13),0,0,360,255,-1)  # dentro do balão (o contorno fica)
    m=cv2.dilate(azul&z,np.ones((3,3),np.uint8),iterations=2)
    out=cv2.inpaint(im,m,7,cv2.INPAINT_TELEA)
    # sobras: pedaços azuis pequenos e soltos (pontas de letra); os raios e o balão são compridos e ficam
    b,g,r=[out[...,i].astype(int) for i in range(3)]
    a2=((b>r+22)&(b>g+12)).astype(np.uint8)*255
    n,l,st,_=cv2.connectedComponentsWithStats(a2)
    s2=np.zeros_like(a2)
    for i in range(1,n):
        if max(st[i,2],st[i,3])<26: s2[l==i]=255
    s2|=a2&cv2.erode(z,np.ones((3,3),np.uint8))&~cv2.dilate(azul&~z,np.ones((5,5),np.uint8))
    out=cv2.inpaint(out,cv2.dilate(s2,np.ones((3,3),np.uint8),iterations=2),7,cv2.INPAINT_TELEA)
    out=cv2.resize(out,(1080,1350),interpolation=cv2.INTER_CUBIC)
    cv2.imwrite(O+'base-ruining.png',out)
    # o cabo rosa passa POR CIMA do papel: camada só dele, para ficar por cima do texto novo
    hsv=cv2.cvtColor(out,cv2.COLOR_BGR2HSV)
    cabo=((hsv[...,1]>90)&(hsv[...,2]>120)&((hsv[...,0]>140)|(hsv[...,0]<8))).astype(np.uint8)*255
    cabo=cv2.morphologyEx(cabo,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); cabo=cv2.GaussianBlur(cabo,(3,3),0)
    cv2.imwrite(O+'cabo-ruining.png',np.dstack([out,cabo]))

def attention():
    im=cv2.imread(R+'15-fonte-pixel-attention.jpg'); b,g,r=[im[...,i].astype(int) for i in range(3)]
    m=((b>r+30)&(b>g+15)).astype(np.uint8)*255
    m[:150,:]=0
    m=cv2.dilate(m,np.ones((3,3),np.uint8),iterations=2)
    cv2.rectangle(m,(12,578),(206,794),255,-1); cv2.rectangle(m,(622,600),(646,808),255,-1)   # selo "free font" + QR (não é da foto)
    im,m=im[:,:646],m[:,:646]   # recorte 4:5 antes de limpar: a coluna cortada da direita sai
    out=cv2.inpaint(im,m,9,cv2.INPAINT_TELEA)
    out=grao(out,m,3)
    cv2.imwrite(O+'base-attention.png',cv2.resize(out,(1080,1350),interpolation=cv2.INTER_CUBIC))

def things():
    im=cv2.imread(R+'16-things-arent.jpg')
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    forma=((hsv[...,1]>60)).astype(np.uint8)*255             # rosa e azul
    forma=cv2.morphologyEx(forma,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
    cs,_=cv2.findContours(forma,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    cheio=np.zeros_like(forma); cv2.drawContours(cheio,cs,-1,255,-1)
    dentro=cv2.erode(cheio,np.ones((9,9),np.uint8))
    preto=(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)<110).astype(np.uint8)*255
    m=cv2.dilate(preto&dentro,np.ones((3,3),np.uint8),iterations=2)&dentro
    out=im.copy()
    for c in cs:   # tinta chapada: cada forma recebe a própria cor mediana
        z=np.zeros_like(forma); cv2.drawContours(z,[c],-1,255,-1); z&=dentro
        cor=np.median(im[(z>0)&(m==0)],axis=0); out[(z>0)&(m>0)]=cor
    out=cv2.GaussianBlur(out,(3,3),0)*(m[...,None]>0)+out*(m[...,None]==0)
    # textos pequenos no fundo cinza (datas, parágrafos, nomes de marca)
    t=np.zeros_like(forma)
    for x0,y0,x1,y1 in [(15,10,725,48),(365,140,705,222),(40,528,380,578),(512,700,610,730),(18,222,62,350),(678,480,715,680),(20,985,140,1015)]:
        t[y0:y1,x0:x1]=255
    t&=~cheio; t&=(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)<170).astype(np.uint8)*255
    t=cv2.dilate(t,np.ones((3,3),np.uint8),iterations=2)&~cv2.dilate(cheio,np.ones((3,3),np.uint8))
    out=cv2.inpaint(out.astype(np.uint8),t,5,cv2.INPAINT_TELEA)
    out=cv2.resize(out,(1080,1527),interpolation=cv2.INTER_CUBIC)[88:1438]
    cv2.imwrite(O+'base-things.png',out)

if __name__=='__main__':
    for f in sys.argv[1:]: globals()[f]()
