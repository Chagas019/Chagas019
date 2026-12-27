# recupera a logo branca da Sacralis (branco 254/253 sobre 255) em PNG transparente
import cv2,numpy as np
a=cv2.imread('/root/.claude/uploads/280b453a-49d4-5e53-824c-14c18f8030d0/efbb66c3-image.jpg').astype(np.float32);d=255-a.mean(2)
m=(cv2.GaussianBlur((d>0).astype(np.float32),(0,0),1.3)>.30).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats(m);m=np.isin(l,[i for i in range(1,n) if s[i,4]>110]).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats(1-m);m[np.isin(l,[i for i in range(1,n) if s[i,4]<22])]=1
u=cv2.resize(m.astype(np.float32),None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC);u=np.clip((cv2.GaussianBlur(u,(0,0),4.2)-.5)*5+.5,0,1)
y,x=np.nonzero(u>.1);u=u[y.min():y.max()+1,x.min():x.max()+1];o=np.full((*u.shape,4),255,np.uint8);o[...,3]=u*255;cv2.imwrite('sac.png',o);print(o.shape)
