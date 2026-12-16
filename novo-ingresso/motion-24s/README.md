# Motion design — Novo Ingresso para Acampamentos (33 s, com narração)

Recriação fiel da estrutura, dos movimentos e da tipografia do motion de referência, com a identidade do kit (azuis #092D89/#007FC6, fonte Outfit em 200–700, logos Novo Ingresso). Dois formatos: em pé 1080×1920 e deitado 1920×1080 (`?h` no index.html), 60 fps, com desfoque de movimento. Ritmo mais lento que a referência para dar tempo de ler.

**Narração (voz neural Kokoro pt-BR "pm_santa", original):** segue os mesmos tempos e a mesma construção da narração da referência.
1. "Novo Ingresso para Acampamentos: inscrições, seleção, pagamentos, camisetas e check-in, numa só plataforma."
2. "Tenha mais controle: veja quem foi selecionado, quem já pagou e quem chegou ao acampamento."
3. "Tudo isso na mesma ficha, da pré-inscrição até a chegada."
4. "Novo Ingresso. Sua ficha conectada, sua equipe conferindo cada etapa."

**Trilha:** música original a 123 BPM + efeitos (whooshes, pops, cliques de digitação, sino no check, impacto no logo), tudo sintetizado em `audio/trilha.py`. Nada da voz ou da música do vídeo de referência foi usado.

Arquivos:
- `motion-novo-ingresso-em-pe.mp4` / `motion-novo-ingresso-deitado.mp4` — com música original.
- `*-sem-musica.mp4` — só voz + efeitos, para colocar no Instagram/CapCut uma música da biblioteca licenciada.
- `index.html` — animação (cenas escritas no tempo da referência e esticadas para caber a narração).
- `audio/narracao.py` (Kokoro), `audio/narracao/k0–k3.wav`, `audio/trilha.py` (`sem-musica` gera a versão sem trilha).
- `fontes/` — Outfit 200–700 (OFL).

Regerar: `DUR=33 node gravar.js . quadros 60 (deitado: HZ=1)`; `python audio/trilha.py audio/narracao mix.wav`;
`ffmpeg -framerate 60 -i quadros/f%04d.png -i mix.wav -vf "tmix=frames=2" -af loudnorm=I=-14:TP=-1 -c:v libx264 -pix_fmt yuv420p -crf 17 -c:a aac -shortest motion-novo-ingresso.mp4`.

Diferenças obrigatórias pelo kit: sem promessa de economia (no lugar do "35%" entra "Quem foi selecionado · 84 de 120", números marcados como exemplo); no fim, "Mande VÍDEO no direct" em vez de endereço de site; aviso de publicidade na tela o tempo todo e na fala.
