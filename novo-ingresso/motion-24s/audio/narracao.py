import numpy as np, wave, sys
from kokoro_onnx import Kokoro
VOZ=sys.argv[1] if len(sys.argv)>1 else 'pm_santa'
k=Kokoro('kok/model.onnx','kok/voices.npz')
L=["Novo Ingresso para Acampamentos: inscrições, seleção, pagamentos, camisetas e check-in, numa só plataforma.",
   "Tenha mais controle: veja quem foi selecionado, quem já pagou e quem chegou ao acampamento.",
   "Tudo isso na mesma ficha, da pré-inscrição até a chegada.",
   "Novo Ingresso. Sua ficha conectada, sua equipe conferindo cada etapa."]
for i,t in enumerate(L):
  a,sr=k.create(t,voice=VOZ,speed=0.95,lang='pt-br')
  nz=np.where(np.abs(a)>0.01)[0]; a=a[max(0,nz[0]-200):nz[-1]+2400]
  with wave.open(f'voz/k{i}.wav','wb') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(a,-1,1)*32767).astype(np.int16).tobytes())
  print(i,round(len(a)/sr,2))
