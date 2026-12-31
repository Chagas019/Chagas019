# Versão grátis: reaproveita cenas prontas dos episódios 6 e 7
import cv2,numpy as np,subprocess,json,wave
SR=48000; F=24
X='../ep06-a-ancora/bruto_A.mp4'; Y='../ep07-2k/bruto_A.mp4'
# arquivo, quadro inicial, final, lentidão, zoom, usa som
SEG=[(X,299,335,1,1.12,1),(Y,95,116,1,1.0,1),(Y,133,144,3,1.0,0),(Y,151,173,1,1.0,1),(Y,270,281,3,1.06,0),(Y,69,90,1,1.0,1)]
K=[.06,.26,.46]   # batidas no vidro
def som(a,i,j):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(i/F),'-t',str((j-i)/F),'-i',a,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).copy()
amb=som(Y,133,144); fr=[]; au=[]; ini=[]; n=0
for a,i,j,l,z,s in SEG:
    ini.append(n/F); c=cv2.VideoCapture(a); c.set(1,i); q=[c.read()[1] for _ in range(j-i)]
    tot=(j-i)*l
    for t in range(tot):
        u=t/l; k=int(u); m=u-k; x=q[k]
        if m>0 and k+1<len(q): x=cv2.addWeighted(q[k],1-m,q[k+1],m,0)
        zz=z+.03*t/tot; dx=dy=0
        if n<36:
            for b in K:
                d=n/F-b
                if d>=0: zz+=.10*np.exp(-d*14); dy+=26*np.exp(-d*12)*np.sin(d*70)
        if zz>1.001 or dy:
            zz=max(zz,1.04 if n<36 else 1); M=np.float32([[zz,0,540*(1-zz)],[0,zz,860*(1-zz)+dy]]); x=cv2.warpAffine(x,M,(1080,1920),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
        fr.append(x); n+=1
    N=int(tot/F*SR); w=som(a,i,j) if s else np.tile(np.concatenate([amb,amb[::-1]]),6)
    w=np.pad(w,(0,max(0,N-len(w))))[:N]; e=int(.02*SR); w[:e]*=np.linspace(0,1,e); w[-e:]*=np.linspace(1,0,e); au.append(w)
w=np.concatenate(au); rng=np.random.default_rng(1)
for b in K:
    t=np.arange(int(.16*SR))/SR; h=.55*np.exp(-t*45)*(np.sin(2*np.pi*310*t)+.6*np.sin(2*np.pi*860*t)*np.exp(-t*40))+.12*rng.normal(size=len(t))*np.exp(-t*160)
    p=int(b*SR); w[p:p+len(h)]+=h
w=np.clip(w,-1,1); o=wave.open('/tmp/claude-0/s/894052413895/scratchpad/v9/a.wav','wb'); o.setparams((1,2,SR,0,'NONE','')); o.writeframes((w*32000).astype(np.int16).tobytes()); o.close()
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','24','-i','-','-i','/tmp/claude-0/s/894052413895/scratchpad/v9/a.wav','-c:v','libx264','-preset','veryfast','-crf','12','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','base.mp4'],stdin=subprocess.PIPE)
for f in fr: p.stdin.write(f.tobytes())
p.stdin.close(); p.wait(); fim=n/F; print(ini,fim)
L=[]
def T(a,b,t,y=.78,z=62): L.append(dict(ini=round(a,2),fim=round(b,2),texto=t,y=y,tamanho=z))
T(0,ini[1],"NÃO PASSA!",.10,150)
T(ini[1],ini[2],"VOCÊ ME AJUDA A CHEGAR",.78,66)
T(ini[2],ini[3],"EM 500",.74,150);T(ini[2],ini[3],"SEGUIDORES?",.82,110)
T(ini[3]+.1,ini[4],"COMPARTILHA",.78,80);T(ini[3],ini[5],"SEGUE AQUI",.09,150)
T(ini[5],fim,"OBRIGADO!",.78,80);T(ini[5],fim,"META: 500",.055,120)
json.dump(dict(saida="Nao-Passa-Gratis.mp4",clipes=[dict(arquivo="base.mp4",ini=0,fim=None)],legendas=L),open('edicao.json','w'),ensure_ascii=False,indent=1)
