import cv2,numpy as np
B=cv2.imread('cachuva2.jpg');x0,y0,x1,y1=380*4,595*4,622*4,930*4
c=B[y0:y1,x0:x1];s=cv2.resize(c,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);H,W=s.shape[:2]
hv=cv2.cvtColor(s,cv2.COLOR_BGR2HSV);h,S,V=cv2.split(hv)
red=(((h<8)|(h>170))&(S>130)&(V>45));blue=((h>98)&(h<125)&(S>110)&(V>35))
yy,xx=np.mgrid[:H,:W]
P=lambda p:cv2.fillPoly(np.zeros((H,W),np.uint8),[np.array([((x-380)*2,(y-595)*2) for x,y in p],np.int32)],1)>0
cab=P([(428,625),(455,612),(485,618),(500,640),(500,668),(488,700),(470,712),(445,690),(420,690),(415,650)])
fora=~P([(404,625),(430,605),(490,605),(512,640),(520,652),(560,652),(585,690),(596,750),(608,775),(606,820),(578,850),(575,917),(528,917),(526,890),(505,922),(440,922),(442,885),(462,850),(392,828),(390,775),(420,765),(428,700),(404,700)])
m=np.full((H,W),3,np.uint8);m[~(red|blue|cab)]=2;m[red|blue]=1;m[cv2.erode(cab.astype(np.uint8),np.ones((25,25)))>0]=1;m[fora]=0
bg,fg=np.zeros((1,65)),np.zeros((1,65));cv2.grabCut(s,m,None,bg,fg,6,cv2.GC_INIT_WITH_MASK)
a=((m==1)|(m==3)).astype(np.uint8);pe=cv2.morphologyEx(((h<9)|(h>168))&(S>105)&(V>38),cv2.MORPH_CLOSE,np.ones((9,9))) if 0 else cv2.morphologyEx((((h<9)|(h>168))&(S>105)&(V>38)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9)));a[566:]&=cv2.dilate(pe,np.ones((5,5)))[566:];a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((3,3)))
n,l,st,_=cv2.connectedComponentsWithStats(a);a=(l==1+st[1:,4].argmax()).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(1-a)
for i in range(1,n):
    if st[i,4]<250:a[l==i]=1
A=cv2.resize(cv2.GaussianBlur(a.astype(np.float32),(0,0),1.6),(c.shape[1],c.shape[0]),interpolation=cv2.INTER_CUBIC);A=np.clip((A-.42)/.3,0,1)
cv2.imwrite('caspi.png',np.dstack([c,(A*255).astype(np.uint8)]))
o=lambda k:(c*A[...,None]+np.array(k)*(1-A[...,None])).astype(np.uint8)
cv2.imwrite('z.png',np.hstack([c,o((190,205,215)),o((60,200,60))]))

cv2.imwrite('caspi_a.png',(A*255).astype(np.uint8));q=cv2.resize(c,(484,670),interpolation=cv2.INTER_AREA);q[...,::-1].tofile('up/s.raw');print(c.shape)
