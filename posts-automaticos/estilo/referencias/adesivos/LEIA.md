# Adesivos (referência de Chagas_catolico, 03/12/2026)

Pedido dele: "Salve esse adesivo pra vc usar tbm quando eu pedir". Use quando ele pedir adesivo, sticker, selo ou
"aquele adesivo". É referência de ESTILO: nunca copiar os adesivos, os textos nem a marca de quem fez (01 é de outro
estúdio). Os desenhos e as frases são sempre novos, do tema do post (fé, Pascom, foto).

## Pedido de 03/12/2026: usar ESTES adesivos, não fazer outros

Chagas_catolico pediu para usar os mesmos adesivos das imagens, e não um kit novo. O 01 é um produto à venda
(@sandstudio.co, "Buy Now"); o 02 não tem autor visível. Para pôr em post público: só com os arquivos comprados/licenciados
(PNG em boa resolução) salvos em `design/imagens/adesivos/`. O print serve de referência, não de arte (baixa resolução,
fundo junto). Enquanto os arquivos não chegam, perguntar antes de usar.

## 01-kit-claro.jpg (fundo claro)
- **Corte com borda branca grossa** em volta de tudo (12 a 18 px), como adesivo de verdade, com sombra bem leve.
- Formas: oval azul com frase em serifa + palavra em letra de mão; etiqueta "HELLO, I'M" (crachá vermelho com nome
  escrito à mão); coração com ícone; mão em "paz e amor" com contorno grosso escuro e cor pastel; globo com olhinhos;
  fogo; selo redondo com texto em círculo; pílula com contorno; etiqueta amarela com fonte pixel; "I ♥ ..." em serifa preta.
- Mistura de fontes no mesmo kit: serifa, letra de mão, grotesca, pixel. Cores chapadas: azul, vermelho, rosa, amarelo
  limão, lilás, verde água.
- Os adesivos se sobrepõem um pouco, girados de -15° a +15°.

## 02-kit-holografico.jpg (fundo escuro)
- Mesmo corte, mas a borda é **holográfica** (prata furta-cor) ou **neon** (verde, rosa, laranja, azul).
- Formas: círculo com número, retângulo prata com emoticon em texto, rádio/antena azul com ondas, sol amarelo de pontas
  com carinha em `{ }`, balão de fala com estrela, celular com tela em degradê, avião em mapa de calor com brilho.
- Aqui degradê e brilho são do próprio adesivo (foil). Na arte do post continua valendo a ficha: o resto chapado.

## Como fazer no modelo
- Adesivo de texto: `etiqueta` com `borda: '6px solid #fff'` + `filter: drop-shadow` leve, ou letra com contorno
  branco (`-webkit-text-stroke` + `paint-order: stroke fill`, como o "VOCÊ PRECISA SABER DISSO." do post erros-foto-missa).
- Adesivo de desenho: SVG próprio (mão, coração, câmera, vela, cruz, pomba, terço...) salvo em `design/imagens/adesivos/`
  como PNG com a borda branca grossa (contorno do SVG em branco por fora + sombra leve), e entra como `elementos`
  `{ tipo: 'imagem', arq, x, y, w, rot }`.
- No máximo 2 a 4 adesivos por capa (regra da ficha: miudeza espalhada é efeito proibido). Um kit cheio só quando ele
  pedir "um post de adesivos" ou um card de apresentação.

## Recortes prontos (03/12/2026)

Chagas_catolico foi avisado do direito autoral e da resolução baixa e pediu "usa mesmo assim". Recortados do print
(fundo tirado por cor, sem modelo de IA) em `design/imagens/adesivos/`: `mao-paz-verde.png`, `mao-paz-lilas.png`,
`fogo.png`, `olhos.png`, `globo-olhos.png`, e os kits inteiros (`kit-claro-inteiro.png`, `kit-holografico-inteiro.png`).
São pequenos (140 a 210 px): usar com no máximo uns 170 px de largura na arte, senão ficam moles.
No modelo: `{ tipo: 'imagem', arq: '../imagens/adesivos/olhos.png', x, y, w, rot }`. Exemplo de uso: `erros-foto-missa.js`.
