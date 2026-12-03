import cv2,numpy as np
R='/home/user/Chagas019/posts-automaticos/'
im=cv2.imread(R+'estilo/referencias/09-telefone-mao.jpg')
# trabalha 4x maior para o recorte ficar fino
big=cv2.resize(im,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC)
b,g,r=[big[...,i].astype(int) for i in range(3)]
nb=(((b-np.maximum(r,g))<85)|((r+g+b)<330)).astype(np.uint8)
Y=((r>150)&(g>140)&(b<130)).astype(np.uint8)
ray=cv2.morphologyEx(Y,cv2.MORPH_OPEN,np.ones((41,41),np.uint8))
ray=cv2.dilate(ray,np.ones((7,7),np.uint8))
glyph=(nb>0)&(ray==0)
band=np.zeros(nb.shape,np.uint8)
cv2.fillPoly(band,[np.array([(180,88),(690,140),(690,215),(180,150)])],1)   # staying in touch is hard!
cv2.fillPoly(band,[np.array([(170,660),(650,560),(660,625),(175,725)])],1)  # so pick up your phone :)
m=((band>0)&(ray==0)).astype(np.uint8)*255
m=cv2.dilate(m,np.ones((13,13),np.uint8))
patch=big[220:500,0:130]
ph,pw=patch.shape[:2]
tile=np.tile(patch,(big.shape[0]//ph+1,big.shape[1]//pw+1,1))[:big.shape[0],:big.shape[1]]
tile=np.roll(tile,(37,91),(0,1))
alpha=(cv2.GaussianBlur(m,(0,0),2.5)/255.)[...,None]
out=(big*(1-alpha)+tile*alpha).astype(np.uint8)
# tela: o texto "call more often"
sm=cv2.resize(out,(327,453),interpolation=cv2.INTER_AREA)
L=cv2.cvtColor(sm,cv2.COLOR_BGR2GRAY)
mm=np.zeros(L.shape,np.uint8); mm[214:324,175:259]=((L[214:324,175:259]<110)*255).astype(np.uint8); mm[255:324,166:175]=((L[255:324,166:175]<110)*255).astype(np.uint8)
mm=cv2.dilate(mm,np.ones((5,5),np.uint8))
# volta pro tamanho final direto do 4x para não perder nitidez
mm4=cv2.resize(mm,(1308,1812),interpolation=cv2.INTER_NEAREST)
out=cv2.inpaint(out,mm4,11,cv2.INPAINT_TELEA)
fin=cv2.resize(out,(1080,1496),interpolation=cv2.INTER_AREA)[73:1423]
cv2.imwrite(R+'design/imagens/porta/base-telefone.png',fin)
cv2.imwrite('/tmp/claude-0/-home-user-Chagas019/b4a6bfe0-76bd-5bd8-9fab-8f92513e7867/scratchpad/c.png',cv2.resize(fin[:700],(720,467)))
cv2.imwrite('/tmp/claude-0/-home-user-Chagas019/b4a6bfe0-76bd-5bd8-9fab-8f92513e7867/scratchpad/m.png',cv2.resize(m,(654,906)))
