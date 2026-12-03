import cv2, numpy as np, sys
R='/home/user/Chagas019/posts-automaticos/estilo/referencias/'
O='/home/user/Chagas019/posts-automaticos/design/imagens/porta/'
def lum(im): return cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(int)
def apaga(im, caixas, rad=5, dil=3):
    m=np.zeros(im.shape[:2],np.uint8)
    for (x0,y0,x1,y1,cond) in caixas:
        sub=im[y0:y1,x0:x1].astype(int); b,g,r=sub[...,0],sub[...,1],sub[...,2]; L=lum(im[y0:y1,x0:x1])
        if cond=='escuro': k=L<110
        elif cond=='claro': k=L>170
        elif cond=='naoazul': k=(b-np.maximum(r,g))<40
        elif cond=='tudo': k=np.ones_like(L,bool)
        m[y0:y1,x0:x1]|=k.astype(np.uint8)*255
    m=cv2.dilate(m,np.ones((dil*2+1,dil*2+1),np.uint8))
    return cv2.inpaint(im,m,rad,cv2.INPAINT_TELEA), m
def salva(im,n): cv2.imwrite(O+n, cv2.resize(im,(1080,1350),interpolation=cv2.INTER_LANCZOS4 if im.shape[1]<1080 else cv2.INTER_AREA)); print(n)

# 08 Nokia
im=cv2.imread(R+'08-nokia-tela.jpg')
im,_=apaga(im,[(260,410,475,505,'escuro'),(120,665,205,705,'escuro'),(540,665,620,705,'escuro'),(330,888,410,912,'claro'),(580,888,708,912,'claro')])
salva(im,'base-nokia.png')
# 09 telefone
im=cv2.imread(R+'09-telefone-mao.jpg')
im,_=apaga(im,[(35,25,185,60,'naoazul'),(160,205,268,335,'escuro')],rad=3,dil=2)
m=np.zeros(im.shape[:2],np.uint8); cv2.fillPoly(m,[np.array([(40,160),(170,130),(175,150),(45,185)])],255)
sub=im.astype(int); k=((sub[...,0]-np.maximum(sub[...,1],sub[...,2]))<40)&(m>0)
mm=cv2.dilate(k.astype(np.uint8)*255,np.ones((5,5),np.uint8)); im=cv2.inpaint(im,mm,3,cv2.INPAINT_TELEA)
big=cv2.resize(im,(1080,1496),interpolation=cv2.INTER_CUBIC)
cv2.imwrite(O+'base-telefone.png',big[73:1423])
# 10 algorithm
im=cv2.imread(R+'10-the-algorithm.jpg'); orig=im.copy()
cv2.imwrite('/tmp/claude-0/-home-user-Chagas019/b4a6bfe0-76bd-5bd8-9fab-8f92513e7867/scratchpad/alg.png',im)
L=lum(im); m=np.zeros(L.shape,np.uint8)
box=np.zeros(L.shape,bool); box[560:860,80:1005]=True
txt=((L<90)|(L>235))&box
m[txt]=255; m=cv2.dilate(m,np.ones((9,9),np.uint8)); m[505:885,140:941]=255
im=cv2.inpaint(im,m,7,cv2.INPAINT_TELEA)
def rr(img,x0,y0,x1,y1,r,cor):
    cv2.rectangle(img,(x0+r,y0),(x1-r,y1),cor,-1); cv2.rectangle(img,(x0,y0+r),(x1,y1-r),cor,-1)
    for cx,cy in [(x0+r,y0+r),(x1-r,y0+r),(x0+r,y1-r),(x1-r,y1-r)]: cv2.circle(img,(cx,cy),r,cor,-1,cv2.LINE_AA)
rr(im,152,516,929,874,32,(0,0,0)); rr(im,165,528,917,862,21,(166,237,111))
for (x0,y0,x1,y1) in [(122,586,190,644),(893,728,960,795),(545,838,612,905)]:
    im[y0:y1,x0:x1]=orig[y0:y1,x0:x1]
salva(im,'base-algoritmo.png')
# 11 mistake
im=cv2.imread(R+'11-the-mistake.jpg'); L=lum(im)
white=(L>200).astype(np.uint8)*255
area=cv2.morphologyEx(white,cv2.MORPH_CLOSE,np.ones((81,81),np.uint8))
from scipy import ndimage
area=ndimage.binary_fill_holes(area>0)
dark=(L<100).astype(np.uint8)
thick=cv2.morphologyEx(dark,cv2.MORPH_OPEN,np.ones((11,11),np.uint8))>0
k=thick&area; k[:, :440]=False
kk=cv2.dilate(k.astype(np.uint8)*255,np.ones((7,7),np.uint8))
im[kk>0]=(255,255,255)
im,_=apaga(im,[(90,1220,445,1265,'claro'),(790,1190,990,1265,'claro')],rad=7,dil=4)
salva(im,'base-sapato.png')
# 05 the wave
im=cv2.imread(R+'05-the-wave.jpg')
im,_=apaga(im,[(600,295,890,385,'claro')],rad=5)
src=im.copy()
for y in range(292,765):
    for x in range(88,905):
        if y>428+0.354*x and y<1217-0.6*x: im[y,x]=(0,0,0)
        else:
            yy=y
            while yy>290: yy-=78
            im[y,x]=src[yy,x]
sub=im.astype(int); L=lum(im)
for (x0,y0,x1,y1) in [(540,790,830,840),(670,852,918,904)]:
    k=L[y0:y1,x0:x1]>120; kk=cv2.dilate(k.astype(np.uint8),np.ones((5,5),np.uint8))>0
    im[y0:y1,x0:x1][kk]=(0,0,0)
im,_=apaga(im,[(605,1020,965,1180,'escuro'),(585,1205,1040,1270,'claro')],rad=7)
cv2.imwrite('/tmp/claude-0/-home-user-Chagas019/b4a6bfe0-76bd-5bd8-9fab-8f92513e7867/scratchpad/wave-sem.png',im)
salva(im,'base-wave.png')
# 06 hackathon
im=cv2.imread(R+'06-hackathon.jpg')
im,_=apaga(im,[(125,752,290,822,'escuro'),(125,900,1060,1036,'escuro'),(145,1105,565,1183,'escuro'),(955,1083,1060,1120,'escuro'),(125,1238,272,1290,'escuro'),(850,1232,1060,1300,'escuro')],rad=5)
salva(im[316:1816],'base-hackathon.png')
