# Motion "Tecnologia para quem acolhe" — Novo Ingresso para Acampamentos

Tipografia cinética no estilo da referência (palavra a palavra, desfoque, cortes branco/preto, cartões e ícones 3D),
com a identidade do kit: azul #092D89 / #007FC6, branco e preto; só Outfit Regular e Outfit Bold; logos originais
(02 Orgânica "para acampamentos" e logo Novo Ingresso, sem alteração).

| Arquivo | Formato |
|---|---|
| motion-apple-em-pe.mp4 | 1080×1920, 60 fps, 33 s |
| motion-apple-deitado.mp4 | 1920×1080, 60 fps, 33 s |

Versão 2: sem o selo de publicidade na tela, sem o trecho "Manda VÍDEO no direct", ritmo mais lento
(narração com pausas naturais, mapeada em `audio/warp.json`) e só voz + efeitos: a música entra na hora de postar,
pela biblioteca do Instagram.

- Narração: voz feminina sintética (Kokoro, voz pf_dora), sem clonagem de nenhuma voz real. Texto e tempos em `audio/palavras.json`.
- Trilha e efeitos: sintetizados em `audio/trilha.py` (nenhum sample de terceiros), com ducking sob a voz e loudness em -14 LUFS.
- Só funções documentadas no kit: inscrições, pré-inscrição com seleção, pagamento, dados da ficha, lista de participantes e check-in. Não há telas do sistema: os cartões são ilustrativos.

Renderizar: `DUR=33 node gravar.js . <pasta> 60` (horizontal: `HZ=1`), depois ffmpeg com `audio/trilha.py narracao.wav mix.wav` (`com-musica` para incluir a trilha sintetizada).

### Versão com a música do teaser do Novo Ingresso
`motion-apple-em-pe-musica-teaser.mp4` / `motion-apple-deitado-musica-teaser.mp4`: música do teaser oficial
(`NovoIngresso_teaser_16x9.mp4`, enviado pela parceria), estendida até 33 s por `audio/mix_teaser.py`
(repete um compasso do meio com cruzamento curto; o fade original do teaser fecha o vídeo no logo), com a música mais baixa sob a voz.

### Versão 3 (atual)
- Elementos mais limpos, no padrão "de sistema" da referência: cores chapadas, sombras leves, sem degradês e brilhos 3D.
- Mais lento: 38,5 s, com pausas maiores entre as frases (`audio/warp.json` mapeia o tempo do vídeo para a animação).
- Áudio: narração + música do teaser do Novo Ingresso (`audio/mix_teaser.py ... 38.5`). Os arquivos são só
  `motion-apple-em-pe.mp4` e `motion-apple-deitado.mp4`.

### Versão 4 (atual, 40,5 s)
- 3D: perspectiva real nas cenas, carrossel em coverflow, palavras virando em 3D ao entrar, ícones e selos com espessura,
  objetos flutuando, câmera em aproximação contínua e transições em chicote com desfoque de movimento.
- Voz nova: Parler-TTS mini multilingual v1.1 (licença Apache 2.0), voz feminina descrita por texto, sem clonar ninguém.
  Várias tomadas por frase; fica a que a transcrição automática confirma palavra por palavra (`audio/narracao_parler.py`).
- Áudio: narração + música do teaser (música segura mais baixa durante as frases) + efeitos discretos nas viradas:
  `mix_teaser.py teaser.wav voz.wav saida.wav 40.5 efeitos.wav .2`.

### Versão 3 em 3D (atual: `index.html`, `motion-apple-em-pe.mp4`, `motion-apple-deitado.mp4`, 38,5 s)
Mesma versão 3 (voz, música, tempo e textos iguais), só com os elementos em 3D de verdade: cartões, ícones,
selos, botões de alternância, balões e linhas da lista ganham espessura (camadas em profundidade com a lateral
na mesma cor, mais escura), giram levemente no espaço e o carrossel passa em coverflow.
A versão 4 (voz Parler, câmera com chicotes) ficou em `index-v4.html` e `motion-apple-v4-*.mp4`.
