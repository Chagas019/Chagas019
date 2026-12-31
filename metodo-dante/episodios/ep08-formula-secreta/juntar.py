# Junta os trechos com fusão curta entre lugares e tempos diferentes; gera base_completa.mp4 e edicao_completa.json
import cv2,numpy as np,subprocess,json
A,B,C='bruto_A_pendrive.mp4','bruto_B.mp4','bruto_C.mp4'
SEG=[(A,0,145),(C,0,118),(A,145,361),(C,118,209),(C,209,289),(B,0,73),(B,73,146),(B,146,361)]
N=8; f=24.
cmd=['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','24','-i','-']
fl=[]
for k,(a,i,j) in enumerate(SEG):
    cmd+=['-i',a]; ult=k==len(SEG)-1; dur=(j-i)/f
    fl.append(f'[{k+1}:a]atrim={i/f:.6f}:{j/f:.6f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur={dur+(0 if ult else N/f):.6f}[s{k}]')
p='s0'
for k in range(1,len(SEG)):
    fl.append(f'[{p}][s{k}]acrossfade=d={N/f:.6f}:c1=qsin:c2=qsin[x{k}]'); p=f'x{k}'
cmd+=['-filter_complex',';'.join(fl),'-map','0:v','-map',f'[{p}]','-c:v','libx264','-preset','veryfast','-crf','12','-pix_fmt','yuv420p','-c:a','aac','-b:a','320k','base_completa.mp4']
pr=subprocess.Popen(cmd,stdin=subprocess.PIPE); ult=None; ini=[];n=0
for a,i,j in SEG:
    ini.append(n); c=cv2.VideoCapture(a); c.set(cv2.CAP_PROP_POS_FRAMES,i)
    for q in range(j-i):
        ok,x=c.read(); assert ok
        y=x
        if ult is not None and q<N:
            t=(q+1)/(N+1); y=cv2.addWeighted(x,t,ult,1-t,0)
        pr.stdin.write(y.tobytes()); n+=1
    ult=x
pr.stdin.close(); assert pr.wait()==0
print(n,ini)
d=361/f; L=[]
for l in json.load(open('edicao.json'))['legendas']:
    s=(0 if l['ini']<6 else 118/f) if l['ini']<d else 650/f-d
    l['ini']=round(l['ini']+s,2); l['fim']=round(l['fim']+s,2); L.append(l)
def c(a,b,t,**k):
    s=(145 if a<4.9 else 361)/f; L.append(dict(ini=round(a+s,2),fim=round(b+s,2),texto=t,**k))
for x in [(.42,.85,"PAI"),(1.0,2.3,"VOU TRANCAR A FACULDADE"),(2.68,3.24,"NÃO VAI"),(3.26,3.8,"FILHA"),(3.92,4.8,"EU DOU UM JEITO"),(5.4,6.16,"NÃO ENTENDO"),(6.16,7.05,"NADA DISSO, LUCAS"),(7.22,8.3,"EU TE ENSINO"),(9.4,10.85,"NÃO POSSO DESISTIR"),(11.24,11.95,"É POR ELA")]: c(*x)
c(9.05,11.6,"SEMANAS DEPOIS",y=.065,tamanho=92)
json.dump(dict(saida="A-Formula-Secreta-Completa.mp4",clipes=[dict(arquivo="base_completa.mp4",ini=0,fim=None)],legendas=L),open('edicao_completa.json','w'),ensure_ascii=False,indent=1)
