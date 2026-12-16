import wave,sys,subprocess
from piper import PiperVoice, SynthesisConfig
v=PiperVoice.load('voz/pt_BR-cadu-medium.onnx')
L=[(0.05,6.4,"Novo Ingresso para Acampamentos: inscrições, seleção, pagamentos, camisetas e tchéquin, numa só plataforma."),
   (6.6,12.2,"Tenha mais controle: veja quem foi selecionado, quem já pagou e quem chegou ao acampamento."),
   (12.5,16.7,"Tudo isso na mesma ficha, da pré-inscrição até a chegada."),
   (17.0,20.7,"Novo Ingresso. Sua ficha conectada, sua equipe conferindo cada etapa."),
   (21.0,24.4,"Publicidade. Mande VÍDEO no direct e veja a demonstração.")]
for i,(a,b,t) in enumerate(L):
  for ls in [0.92]:
    f=f'voz/l{i}.wav'
    with wave.open(f,'wb') as w: v.synthesize_wav(t,w,syn_config=SynthesisConfig(length_scale=ls,noise_scale=0.6,noise_w_scale=0.8))
    # trim silence edges
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse',f'voz/c{i}.wav'])
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'voz/c{i}.wav'],capture_output=True,text=True).stdout)
    if d<=b-a: break
  print(i,ls,round(d,2),'janela',round(b-a,2))
