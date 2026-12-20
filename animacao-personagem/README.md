# Animação 2D do personagem

Animação feita **só com recortes da arte original** (`ref/model-sheet.jpg`). Nenhuma parte do personagem foi redesenhada: cabeça, corpo, antebraço, coxa, canela, pé e bolsa são pedaços da própria imagem, com o fundo branco removido, articulados como num rig de recorte (cutout).

Abra `index.html` no navegador. Abas:

- **Apresentação** (vista de frente da folha): respira, pisca, inclina a cabeça para um lado e para o outro, tira a mão do bolso, acena e volta a mão ao bolso.
- **Caminhada** (vista de perfil da folha): ciclo completo com quadril, joelho e tornozelo articulados, corpo subindo e descendo pelo pé de apoio, bolsa balançando, chão acompanhando o pé (sem deslizar). As mãos ficam no bolso, como no desenho.
- **Expressões**: os 6 rostos da folha (neutra, sorriso, gargalhada, surpresa, séria, desconfiada) com transição suave, respiração e piscada.
- **Sequência completa**: tudo em sequência.

## O que foi acrescentado (não existe na folha)

- **Mão aberta do aceno**: na folha as mãos estão sempre no bolso. A mão foi desenhada nas cores e no contorno do antebraço original.
- **Olhos fechados da piscada**: pintados com a pele do próprio rosto e um traço de pálpebra.

## Arquivos

- `parts/`: camadas recortadas (PNG em 2x) e `parts.json`/`parts.js` com posições e pivôs.
- `tools/extract_parts.py`: gera as camadas a partir da folha (`python3 tools/extract_parts.py`, precisa de numpy, scipy e Pillow).
- `videos/`: `intro.mp4`, `walk.mp4`, `faces.mp4`, `all.mp4`.

Gravar só o palco: `index.html?clean&tab=walk` (tabs: intro, walk, faces, all).
