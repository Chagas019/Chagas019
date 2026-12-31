import cv2,numpy as np,subprocess
from PIL import Image,ImageDraw,ImageFont
import sys
FONT=sys.argv[1]; P='/tmp/claude-0/s/894052413895/scratchpad/v8/'
c=cv2.VideoCapture('bruto_A.mp4'); fr=[]
while 1:
    ok,f=c.read()
    if not ok: break
    fr.append(f)
a,b=217,288
def quad(f):
    h=cv2.cvtColor(f,cv2.COLOR_BGR2HSV); m=((h[...,2]>185)&(h[...,1]<60)).astype(np.uint8)*255
    m[:750]=0; m[1250:]=0
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    k=max(cs,key=cv2.contourArea); r=cv2.minAreaRect(k); q=cv2.boxPoints(r)
    s=q[np.argsort(q[:,0])]; l=s[:2][np.argsort(s[:2,1])]; t=s[2:][np.argsort(s[2:,1])]
    return np.float32([l[0],t[0],t[1],l[1]]),cv2.contourArea(k)
Q=[];A=[]
for i in range(a,b):
    q,ar=quad(fr[i]); Q.append(q);A.append(ar)
Q=np.array(Q); print(min(A),max(A)); print(Q[0].round(),Q[35].round(),Q[-1].round(),np.abs(np.diff(Q,axis=0)).max())
pad=np.pad(Q,((2,2),(0,0),(0,0)),'edge'); Qs=np.mean([pad[i:i+len(Q)] for i in range(5)],0).astype(np.float32)
W,H=900,int(900*np.linalg.norm(Q[20][3]-Q[20][0])/np.linalg.norm(Q[20][1]-Q[20][0]))
im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im)
for t,cy in(("FÓRMULA",.31),("SECRETA",.70)):
    d.text((W/2,H*cy),t,font=ImageFont.truetype(FONT,int(H*.36)),fill=255,anchor='mm')
T=np.float32(im)/255
Z=1.5
for n,i in enumerate(range(a,b)):
    M=cv2.getPerspectiveTransform(np.float32([[0,0],[W,0],[W,H],[0,H]]),Qs[n])
    # amplia antes de escrever, para o texto sair nitido
    cx,cy=Qs[n].mean(0) if False else Qs[8:].mean((0,1))
    x0=np.clip(cx-540/Z,0,1080-1080/Z); y0=np.clip(cy-900/Z,0,1920-1920/Z)
    S=np.array([[Z,0,-Z*x0],[0,Z,-Z*y0],[0,0,1]],np.float64)
    g=cv2.warpPerspective(fr[i],S,(1080,1920),flags=cv2.INTER_LANCZOS4)
    m=cv2.warpPerspective(T,S@M,(1080,1920),flags=cv2.INTER_AREA); m=cv2.GaussianBlur(m,(3,3),0)[...,None]*.92
    fr[i]=(g*(1-m)+np.float32([35,25,25])*m).clip(0,255).astype(np.uint8)
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','24','-i','-','-i','bruto_A.mp4','-map','0:v','-map','1:a','-c:v','libx264','-preset','veryfast','-crf','12','-pix_fmt','yuv420p','-c:a','copy','bruto_A_pendrive.mp4'],stdin=subprocess.PIPE)
for f in fr: p.stdin.write(f.tobytes())
p.stdin.close(); p.wait()
cv2.imwrite(P+'p.jpg',cv2.hconcat([cv2.resize(fr[i],(540,960)) for i in(217,222,250,287)]))
cv2.imwrite(P+'n.jpg',fr[185][900:1500])
