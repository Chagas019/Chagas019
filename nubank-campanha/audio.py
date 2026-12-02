# Procedural soundtrack: 120 BPM, 20 s, synced to scene cuts (4/8/12/16 s) and light burst (13.8 s).
import numpy as np, wave
SR=48000; D=20.0; N=int(SR*D); t=np.arange(N)/SR
L=np.zeros(N); R=np.zeros(N)
def env(t0,a,d,dur=None):
    x=t-t0; e=np.where(x<0,0,np.minimum(1,x/max(a,1e-4))*np.exp(-np.maximum(0,x-a)/d))
    return e
def hz(n): return 440*2**((n-69)/12)
rng=np.random.default_rng(3)
def lp(x,k):  # one-pole lowpass, k in 0..1 (array or scalar)
    y=np.zeros_like(x); k=np.broadcast_to(k,x.shape); acc=0.0
    for i in range(len(x)): acc+=k[i]*(x[i]-acc); y[i]=acc
    return y
# pad: Dm9 then Bbmaj9 then resolve; detuned sines w/ harmonics
def pad(notes,t0,t1,g):
    m=(t>=t0-1)&(t<t1+1.5); tt=t[m]
    e=np.clip((tt-t0)/1.2,0,1)*np.clip((t1+1.5-tt)/1.5,0,1)
    sL=np.zeros(m.sum()); sR=np.zeros(m.sum())
    for n in notes:
        f=hz(n)
        for det,(pl,pr) in [(-0.12,(1,.4)),(0.12,(.4,1)),(0,(.7,.7))]:
            ff=f*2**(det/12); w=np.sin(2*np.pi*ff*tt)+.3*np.sin(4*np.pi*ff*tt)+.1*np.sin(6*np.pi*ff*tt)
            sL+=w*pl; sR+=w*pr
    L[m]+=sL*e*g; R[m]+=sR*e*g
pad([50,53,57,60,64],0.0,8.0,.016)
pad([46,50,53,57,62],8.0,12.0,.016)
pad([50,53,57,60,64],12.0,16.0,.016)
pad([46,53,57,62,65,69],16.0,20.5,.017)
# kick 4..15.5 and 16 accent
for b in np.arange(4.0,15.5,0.5):
    x=t-b; m=(x>=0)&(x<.4); xx=x[m]
    ph=2*np.pi*(45*xx+ (110/30)*(1-np.exp(-30*xx)))
    k=np.sin(ph)*np.exp(-xx*9)*.55; L[m]+=k; R[m]+=k
# hats offbeat 8..15.5
noise=rng.standard_normal(N)
hp=noise-lp(noise,.35)
for b in np.arange(8.25,15.5,0.5):
    e=env(b,.001,.03)*.09; L+=hp*e*.8; R+=hp*e
# bass pluck 8..15.5 (D2 / Bb1 pattern)
for i,b in enumerate(np.arange(8.0,15.5,0.5)):
    n=38 if (b<10 or b>=12) else 34
    x=t-b; m=(x>=0)&(x<.5); xx=x[m]
    s=np.tanh(2.5*np.sin(2*np.pi*hz(n)*xx))*np.exp(-xx*6)*.13; L[m]+=s; R[m]+=s
# arp sparkles in S2/S3
arp=[74,77,81,84,81,77]
for i,b in enumerate(np.arange(4.0,12.0,0.25)):
    if i%2: continue
    n=arp[(i//2)%len(arp)]; x=t-b; m=(x>=0)&(x<.6); xx=x[m]
    s=np.sin(2*np.pi*hz(n)*xx)*np.exp(-xx*7)*.035; pan=.5+.4*np.sin(i)
    L[m]+=s*(1-pan); R[m]+=s*pan
# risers / whooshes before cuts
nz=rng.standard_normal(N)
for (a,b,g) in [(2.9,4.0,.22),(7.0,8.0,.18),(11.2,12.0,.18),(13.0,13.8,.2),(15.2,16.0,.12)]:
    m=(t>=a)&(t<b+.25); x=(t[m]-a)/(b-a)
    k=np.clip(.02+.5*np.clip(x,0,1)**2,0,.6)
    s=lp(nz[m],k)*np.clip(x,0,1)**2*np.where(x>1,np.exp(-(x-1)*20),1)*g*3
    L[m]+=s; R[m]+=s*.9
# impacts
def impact(t0,g):
    x=t-t0; m=(x>=0)&(x<2.5); xx=x[m]
    sub=np.sin(2*np.pi*(38*xx+30*(1-np.exp(-8*xx))/8))*np.exp(-xx*1.8)
    ns=lp(nz[m],.25)*np.exp(-xx*5)*2
    s=(sub*.6+ns*.4)*g; L[m]+=s; R[m]+=s
impact(4.0,.35); impact(8.0,.25); impact(12.0,.25); impact(13.8,.6); impact(16.4,.35)
# logo bell chime
for i,n in enumerate([74,81,86,89]):
    b=16.6+i*.12; x=t-b; m=(x>=0); xx=x[m]
    s=(np.sin(2*np.pi*hz(n)*xx)+.4*np.sin(2*np.pi*hz(n)*2.76*xx)*np.exp(-xx*3))*np.exp(-xx*1.4)*.06
    L[m]+=s*(1-i*.2); R[m]+=s*(.4+i*.2)
# simple reverb (multi-tap feedback-free)
def verb(x):
    y=x.copy()
    for d,g in [(.031,.35),(.047,.3),(.071,.25),(.113,.2),(.173,.15),(.251,.1),(.37,.07)]:
        n=int(d*SR); y[n:]+=x[:-n]*g
    return y
L,R=verb(L)*.8+verb(R)*.2, verb(R)*.8+verb(L)*.2
fade=np.clip((D-t)/0.6,0,1)*np.clip(t/0.15,0,1); L*=fade; R*=fade
mx=max(abs(L).max(),abs(R).max()); L=np.tanh(L/mx*1.3)*.89; R=np.tanh(R/mx*1.3)*.89
pcm=(np.stack([L,R],1)*32767).astype('<i2')
w=wave.open('soundtrack.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print('ok')
