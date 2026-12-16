import torch, numpy as np, wave, time, difflib, re, unicodedata, json
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer
from faster_whisper import WhisperModel
M="parler-tts/parler-tts-mini-multilingual-v1.1"
m=ParlerTTSForConditionalGeneration.from_pretrained(M);tok=AutoTokenizer.from_pretrained(M);dtok=AutoTokenizer.from_pretrained(m.config.text_encoder._name_or_path)
wm=WhisperModel("small",device="cpu",compute_type="int8")
DESC="A female speaker delivers a warm, confident and expressive speech in Brazilian Portuguese at a moderate pace, like a professional advertising narrator. The recording is of very high quality, clear and close up, with no background noise."
L=["Tá organizando um acampamento e quer cuidar de cada inscrição?","Então você chegou no lugar certo.","Novo Ingresso para Acampamentos.",
"Inscrições, pré-inscrição com seleção, e pagamento.","Tudo numa só plataforma, com os dados da ficha, lista de participantes e check-in,",
"pra deixar a sua equipe ainda mais tranquila.","E o melhor: a equipe confere quem foi selecionado, e quem já pagou.","Organização, praticidade e confiança.","Tecnologia para quem acolhe."]
def nz(s):
  s=unicodedata.normalize('NFD',s.lower());s=''.join(c for c in s if unicodedata.category(c)!='Mn')
  s=s.replace('esta ','ta ').replace('para ','pra ');return re.sub(r'[^a-z ]',' ',s).split()
sr=m.config.sampling_rate;res={}
for i,txt in enumerate(L):
  best=(-1,None,None)
  for seed in range(5):
    torch.manual_seed(seed)
    a=m.generate(input_ids=dtok(DESC,return_tensors="pt").input_ids,prompt_input_ids=tok(txt,return_tensors="pt").input_ids).cpu().numpy().squeeze().astype(np.float32)
    import scipy.signal as ss
    a16=ss.resample_poly(a,16000,sr).astype(np.float32)
    hyp=''.join(s.text for s in wm.transcribe(a16,language="pt")[0])
    r=difflib.SequenceMatcher(None,nz(txt),nz(hyp)).ratio()
    print(i,seed,round(r,3),round(len(a)/sr,2),hyp,flush=True)
    if r>best[0]: best=(r,a,hyp)
    if r>=0.97: break
  with wave.open(f'parler/f{i}.wav','wb') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(best[1],-1,1)*32767).astype(np.int16).tobytes())
  res[i]=[best[0],best[2]]
json.dump(res,open('parler/res.json','w'),ensure_ascii=False);print('FIM')
