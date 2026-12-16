# Motion design — Novo Ingresso para Acampamentos (26 s, com narração)

Recriação fiel da estrutura, dos movimentos e da tipografia do motion de referência, com a identidade do kit (azuis #092D89/#007FC6, fonte Outfit em 200–700, logos Novo Ingresso). Vertical 1080×1920, 60 fps, com desfoque de movimento.

**Narração (voz sintética, original):** segue os mesmos tempos e a mesma construção da narração da referência.
1. "Novo Ingresso para Acampamentos: inscrições, seleção, pagamentos, camisetas e check-in, numa só plataforma."
2. "Tenha mais controle: veja quem foi selecionado, quem já pagou e quem chegou ao acampamento."
3. "Tudo isso na mesma ficha, da pré-inscrição até a chegada."
4. "Novo Ingresso. Sua ficha conectada, sua equipe conferindo cada etapa."
5. "Publicidade. Mande VÍDEO no direct e veja a demonstração."

**Trilha:** música original a 123 BPM + efeitos (whooshes, pops, cliques de digitação, sino no check, impacto no logo), tudo sintetizado em `audio/trilha.py`. Nada da voz ou da música do vídeo de referência foi usado.

Arquivos:
- `motion-novo-ingresso.mp4` — vídeo final (−14 LUFS, pronto para Reels).
- `index.html` — animação (cenas escritas no tempo da referência e esticadas para caber a narração).
- `audio/narracao.py` (voz Piper pt-BR "cadu"), `audio/narracao/c0–c4.wav`, `audio/trilha.py`, `audio/trilha-mix.wav`.
- `fontes/` — Outfit 200–700 (OFL).

Regerar: `DUR=26 node gravar.js . quadros 60`; `python audio/trilha.py audio/narracao mix.wav`;
`ffmpeg -framerate 60 -i quadros/f%04d.png -i mix.wav -vf "tmix=frames=2" -af loudnorm=I=-14:TP=-1 -c:v libx264 -pix_fmt yuv420p -crf 17 -c:a aac -shortest motion-novo-ingresso.mp4`.

Diferenças obrigatórias pelo kit: sem promessa de economia (no lugar do "35%" entra "Quem foi selecionado · 84 de 120", números marcados como exemplo); no fim, "Mande VÍDEO no direct" em vez de endereço de site; aviso de publicidade na tela o tempo todo e na fala.
