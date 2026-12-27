import cv2,numpy as np
Z=2.5;P=cv2.imread('rrr.png',-1);R0=P[...,:3].copy();h,w=P.shape[:2];t=cv2.imread('tcat.png')
A=(153,270,1135,1283);f=600/446;Q=[(186,A[0]),(835,A[1]),(835,A[1]+(A[3]-A[1])*f),(186,A[0]+(A[2]-A[0])*f)]
g=cv2.GaussianBlur(cv2.cvtColor(R0,6),(0,0),.8);s=(g<9).astype(np.uint8);s[1100:,186:834]=0
n,l=cv2.connectedComponents(s,connectivity=4);bz=(l==l[240,500]);sc=np.zeros((h,w),np.uint8);sc[:,186:835]=1;poly=np.zeros((h,w),np.uint8);cv2.fillPoly(poly,[np.int32([(186,150),(400,185),(640,232),(835,270),(835,1350),(186,1350)])],1);sc&=poly;sc[bz]=0
k,l,st,_=cv2.connectedComponentsWithStats(sc,connectivity=4);sc=(l==1+st[1:,4].argmax()).astype(np.uint8);sc=cv2.morphologyEx(sc,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
W,H=int(w*Z),int(h*Z);b=R0.astype(np.float32);b[cv2.dilate(sc,np.ones((3,3),np.uint8))>0]=2
b=cv2.resize(b,(W,H),interpolation=cv2.INTER_LANCZOS4);b+=(b-cv2.GaussianBlur(b,(0,0),2.5))*.6
a=cv2.GaussianBlur(cv2.resize(sc.astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC),(0,0),2.4);a=np.clip((a-.5)*3+.5,0,1)[...,None]
M=cv2.getPerspectiveTransform(np.float32([(0,0),(t.shape[1],0),(t.shape[1],t.shape[0]),(0,t.shape[0])]),np.float32(Q)*Z);c=cv2.warpPerspective(t,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
al=cv2.GaussianBlur(cv2.resize(P[...,3],(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255,(0,0),1.2)
cv2.imwrite('instacat.png',np.dstack([b*(1-a)+c*a,np.clip((al-.5)*1.8+.5,0,1)*255]).clip(0,255).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,1])
