# Animação 2D do personagem

Projeto de animação com rig 2D em SVG + JavaScript, feito a partir da folha de modelo em `ref/model-sheet.jpg`.

Abra `index.html` no navegador. Abas:

- **Apresentação**: parado, respirando, piscando, olha para os lados, sorri e acena.
- **Caminhada**: ciclo completo em perfil, com joelho/tornozelo articulados, braços em oposição, balanço do corpo e bolsa com movimento secundário. O chão acompanha o pé de apoio, então não há deslizamento.
- **Expressões**: neutra, sorriso, gargalhada, surpresa, séria e desconfiada, com transições suaves (clique para escolher).
- **Sequência completa**: as três em sequência.

Controles: pausar, reiniciar, velocidade, e "Mostrar rig" para ver os ossos.

## Rig

Hierarquia (vista frontal e de perfil): raiz → pernas (coxa → canela → pé), tronco (camiseta, colar, alça, bolsa) → braços (braço → antebraço → mão; mão fechada/aberta) → cabeça (orelhas, cabelo, traços do rosto). O rosto é controlado por parâmetros: sobrancelhas (altura e ângulo de cada uma), abertura dos olhos, direção do olhar, largura/curva/abertura da boca, dentes e língua.

## Vídeos

`videos/` tem gravações MP4 de cada animação: `intro.mp4`, `walk.mp4`, `faces.mp4`, `all.mp4`.

Para gravar só o palco: `index.html?clean&tab=walk` (tabs: intro, walk, faces, all).
