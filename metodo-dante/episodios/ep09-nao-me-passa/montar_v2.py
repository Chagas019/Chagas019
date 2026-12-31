# Versão 2 grátis: um trecho contínuo do ep07 (3,75 a 11,75 s), falas inteiras, só com batidas no vidro no começo
import cv2,numpy as np,subprocess,json,wave
SR=48000;F=24;Y='../ep07-2k/bruto_A_sombra.mp4';A,B=90,282;K=[.04,.20,.36];W='/tmp/claude-0/s/894052413895/scratchpad/v9/b.wav'
r=subprocess.run(['ffmpeg','-v','error','-ss',str(A/F),'-t',str((B-A)/F),'-i',Y,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
w=np.frombuffer(r,np.float32).copy(); rng=np.random.default_rng(1); e=int(.02*SR); w[:e]*=np.linspace(0,1,e); g=int(.15*SR); w[-g:]*=np.linspace(1,0,g)
for b in K:
    t=np.arange(int(.14*SR))/SR; h=.4*np.exp(-t*50)*(np.sin(2*np.pi*310*t)+.5*np.sin(2*np.pi*860*t)*np.exp(-t*40))+.08*rng.normal(size=len(t))*np.exp(-t*160)
    p=int(b*SR); w[p:p+len(h)]+=h
o=wave.open(W,'wb');o.setparams((1,2,SR,0,'NONE',''));o.writeframes((np.clip(w,-1,1)*32000).astype(np.int16).tobytes());o.close()
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','24','-i','-','-i',W,'-c:v','libx264','-preset','veryfast','-crf','12','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','base2.mp4'],stdin=subprocess.PIPE)
c=cv2.VideoCapture(Y);c.set(1,A)
for n in range(B-A):
    ok,x=c.read(); assert ok
    s=n/F
    if s<1.6:
        z=1+.16*(1-min(1,s/1.5))**2; dy=0
        for b in K:
            d=s-b
            if d>=0: z+=.05*np.exp(-d*14); dy+=18*np.exp(-d*12)*np.sin(d*70)
        x=cv2.warpAffine(x,np.float32([[z,0,540*(1-z)],[0,z,800*(1-z)+dy]]),(1080,1920),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    p.stdin.write(x.tobytes())
p.stdin.close();p.wait()
o=A/F;L=[]
def T(a,b,t,y=.78,z=62): L.append(dict(ini=round(a-o,2),fim=round(b-o,2),texto=t,y=y,tamanho=z))
T(4.0,4.66,"VOCÊ ME AJUDA");T(4.66,5.95,"A CHEGAR EM 10 MIL?");T(6.5,7.2,"COMPARTILHA");T(7.36,8.0,"E COMENTA 2027");T(9.45,10.02,"QUE EU TE MANDO");T(10.02,10.68,"O PASSO A PASSO");T(10.68,11.6,"COMPLETO!")
T(3.75,4.75,"NÃO PASSA!",.055,130);T(4.8,6.0,"PRIMEIRO: 500 AQUI",.055,92);T(6.1,8.9,"SEGUE AQUI",.09,140);T(8.95,11.72,"FALTA VOCÊ!",.09,130)
json.dump(dict(saida="Nao-Passa-v2.mp4",clipes=[dict(arquivo="base2.mp4",ini=0,fim=None)],legendas=L),open('edicao_v2.json','w'),ensure_ascii=False,indent=1)
