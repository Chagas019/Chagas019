# Motion "Tecnologia para quem acolhe" — Novo Ingresso para Acampamentos

Tipografia cinética no estilo da referência (palavra a palavra, desfoque, cortes branco/preto, cartões e ícones 3D),
com a identidade do kit: azul #092D89 / #007FC6, branco e preto; só Outfit Regular e Outfit Bold; logos originais
(02 Orgânica "para acampamentos" e logo Novo Ingresso, sem alteração).

| Arquivo | Formato |
|---|---|
| motion-apple-em-pe.mp4 | 1080×1920, 60 fps, 29,5 s |
| motion-apple-deitado.mp4 | 1920×1080, 60 fps, 29,5 s |
| *-sem-musica.mp4 | só voz + efeitos (para usar música da biblioteca do Instagram) |

- Narração: voz feminina sintética (Kokoro, voz pf_dora), sem clonagem de nenhuma voz real. Texto e tempos em `audio/palavras.json`.
- Trilha e efeitos: sintetizados em `audio/trilha.py` (nenhum sample de terceiros), com ducking sob a voz e loudness em -14 LUFS.
- Só funções documentadas no kit: inscrições, pré-inscrição com seleção, pagamento, dados da ficha, lista de participantes e check-in. Não há telas do sistema: os cartões são ilustrativos.
- "Publicidade | Parceria com o Novo Ingresso" aparece na tela o tempo todo (não é falado).

Renderizar: `DUR=29.5 node gravar.js . <pasta> 60` (horizontal: `HZ=1`), depois ffmpeg com `audio/trilha.py narracao.wav mix.wav`.
