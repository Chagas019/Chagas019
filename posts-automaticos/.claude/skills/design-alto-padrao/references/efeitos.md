# Efeitos: cada um, quando usar e quando não

Efeito entra na etapa 3 e só com motivo. O primeiro motivo é **as referências têm**: se nenhuma referência da pessoa tem luz em volta do recorte, a arte dela não tem. Depois vêm as perguntas da técnica: **de onde vem a luz? o que está perto ou longe da câmera? onde a luz bate? isso liga um card ao outro?** Sem resposta, o efeito não entra.

## No estilo da pessoa (tipos editoriais)

| Efeito | Onde fica | Quando |
| --- | --- | --- |
| Degradê na palavra grande | `--ed-palavra-cor` → `--ed-palavra-cor-2` no `estilo.css` (ou `cor2`/`degrade` no conteúdo) | É tipografia, entra na etapa 1, se as referências têm (a palavra clareando no fim, por exemplo). |
| Degradê nas frases de apoio | `--ed-apoio-cor-2` | Idem. |
| Sombra suave do recorte | `assunto.sombra` (`{ x, y, blur, forca }`) e `--ed-sombra` | O objeto recortado em fundo liso, quando as referências mostram o objeto "pousado" no fundo. Sombra projetada, suave, para o lado oposto da luz. Nunca contorno. |
| Véu sobre a foto inteira | `fundo.veu` (`{ cor, forca, de }`) | Foto inteira com texto por cima, quando o texto não se lê. Se as referências escurecem a foto embaixo do texto, faça igual. |
| Foto do fundo desfocada | `fundo.desfoque` | Só se as referências têm o fundo desfocado atrás do objeto nítido. |
| Grão | `--ed-grao`, `--ed-grao-modo` | Etapa 5, na força que as referências mostram (amplie a referência: grão se vê de perto). Sem grão nas referências: `0`. |
| Meio-tom | `--ed-meio-tom` | Etapa 5, só se as referências têm a trama de pontinhos. |

### Profundidade e luz (valem nos tipos editoriais e nos clássicos)

Estes efeitos são do modelo, não de um estilo. Cada um só entra se a ficha de Chagas_catolico tem (seção "Profundidade, luz e acabamento" do `estilo/visual.md`), com o valor que está em "A profundidade em código". Como fazer cada um direito: `profundidade.md`. Todos entram na etapa 3 (na etapa 1, o modelo mostra as imagens nítidas, sem sombra e sem luz).

| Efeito | Onde fica | Quando |
| --- | --- | --- |
| Desfoque pela distância | `z` em cada item do `panorama` e da `travessia` | A ficha tem planos (campo "Foco e desfoque"). O que está longe e o que está perto da lente saem de foco com a mesma conta. O plano do texto fica nítido. |
| Elemento perto da lente | Item da `travessia` com `z` de 0.6 a 0.9 e `acima: true` | As referências têm algo grande e desfocado passando na frente. Um só, num canto, cortado pela borda. |
| Aviso fora de foco | `{ vidro: true, ... }` na `travessia` | As referências têm uma peça de interface desfocada (aviso, botão, tela), ou a ficha pede. A borda some e o que está atrás borra junto. Não é para ler. |
| Bola de luz e ponto de luz | `{ halo: true, ... }` e `{ luz: true, ... }` | A ficha tem luz com fonte (campo "Luz"). A bola fica atrás do assunto, do lado de onde a luz vem. Em fundo claro, `mistura: 'overlay'`. |
| Luz de contorno | `contorno: '#cor'` no elemento | O elemento está em contraluz e há uma fonte de luz atrás dele. |
| Sombra do elemento | `sombra: true` (ou `{ x, y, blur, op }`) | Só no que está perto de uma superfície. Cai para o lado oposto ao da luz. O que voa ou sai pela borda fica sem. |
| Sombra em degradê no elemento | `escurece: { de, forca }` | O elemento entra por um lado escuro da cena e precisa escurecer para a ponta. |
| Rastro | `rastro: { px, angulo }` | O desfoque num eixo só, de algo fotografado enquanto passava. Só se as referências têm. |
| Vinheta | `vinheta: { forca, de, cor, mistura }` no slide | A folha mediu vinheta nas referências. Na mesma força. No carrossel infinito, igual em todos os cards. |
| Cantos desfocados | `cantos: { blur, de }` no slide | As referências perdem o foco nos cantos. |
| Anotação à mão | `anotacoes: [...]` no slide | A ficha tem (campo "Anotações e detalhes"). Pequena, num vazio, na letra e na opacidade das referências. |

Os efeitos abaixo são do **estilo clássico** (o de uma agência). No estilo da pessoa, só entram se uma referência tiver algo equivalente, e com a referência citada no comentário do conteúdo.

## Os efeitos do estilo clássico

### Luz de fundo (modo tela)
- **O que é:** um brilho redondo atrás do assunto, somado ao fundo em modo tela (`luz: { x, y, r }`).
- **Quando:** sempre que o assunto tem luz de recorte (a borda clara no cabelo, nos ombros, na borda do celular). A luz de fundo é a **fonte** dessa luz.
- **Quando não:** num canto vazio, longe do assunto; em slide sem assunto; duas luzes brigando.
- **Conferir:** a parte mais clara do fundo fica atrás do assunto, do lado de onde vem o recorte de luz da foto.

### Luz de recorte (na foto)
- **O que é:** a borda clara que contorna o cabelo e os ombros, vinda de trás.
- **Quando:** na foto gerada, pedida no prompt ("rim light from behind"), sempre com a luz de fundo na capa explicando de onde ela vem.
- **Quando não:** sem fonte na capa (luz sem origem parece colagem).

### Sombra projetada
- **O que é:** a silhueta do assunto, escura, **desfocada e deslocada** no fundo (`sombraX`, `sombraY`). Dá chão e distância.
- **Quando:** assunto recortado ou objeto na frente de um fundo liso.
- **Quando não:** **nunca como contorno escuro em volta do recorte.** Contorno parece adesivo mal recortado.
- **Conferir:** a sombra cai para o lado oposto da luz; é suave; não suja o título.

### Halo
- **O que é:** um brilho suave colado em volta do assunto, da cor da luz de fundo.
- **Quando:** para separar o assunto do fundo quando a luz vem de trás.
- **Quando não:** como contorno fino e claro (vira adesivo); no fundo claro (vira mancha).

### Desfoque progressivo no título
- **O que é:** o fim da palavra grande se desfaz **aos poucos**, crescendo até a ponta, com brilho onde se desfaz (`titulo.foco`). O centro fica nítido.
- **Quando:** para dar profundidade (a palavra fica fora do plano de foco do assunto). Use nas pontas: na direita, na esquerda ou nas duas, com o centro focado.
- **Quando não:** **nunca duas cópias cruzadas** (uma nítida e uma borrada por cima): dá letra dupla. Nunca corte seco entre nítido e borrado. Nunca a ponto de a palavra deixar de se ler.
- **Conferir:** com zoom, a passagem é contínua; a letra nunca aparece duas vezes.

### Desfoque no que está perto da câmera
- **O que é:** desfoque crescente numa direção do assunto (`assunto.foco`): a mão estendida, o celular na frente, a base do objeto.
- **Quando:** quando uma parte do assunto está claramente mais perto da lente que o rosto.
- **Quando não:** no rosto; no que está no mesmo plano do rosto; em tudo ao mesmo tempo.

### Elemento voando desfocado na frente
- **O que é:** algo que passa entre a câmera e o assunto, bem desfocado (`voando`: pétalas, folha, coração, papel).
- **Quando:** quando o elemento tem a ver com a tese e a capa ficou "minimalista demais". Um ou dois, nos cantos de baixo.
- **Quando não:** decorativo, em todo slide, cobrindo texto ou rosto, nítido (nítido na frente parece erro).

### Brilho onde a luz bate
- **O que é:** um realce suave na parte do título ou do objeto que fica de frente para a fonte de luz.
- **Quando:** com uma fonte de luz clara na cena.
- **Quando não:** espalhado, sem fonte.

### Vinheta
- **O que é:** as bordas do fundo um pouco mais escuras, para puxar o olho para o centro. O modelo já põe, leve, em todos os temas.
- **Quando não:** forte a ponto de parecer moldura suja.

## Textura (etapa 5)

### Meio-tom
- **O que é:** uma trama de pontos bem fraca por cima de tudo (cerca de 3%), com pontos juntos (a cada 4 px), também dentro das letras. É a textura de impressão.
- **Quando:** na peça final do estilo clássico; no estilo da pessoa, só se as referências têm.
- **Quando não:** forte (passou de uns 5%, suja), com pontos espaçados (parece erro de impressão), antes da etapa 5.

### Grão de filme
- **O que é:** ruído graúdo, de baixa frequência, como filme fotográfico. Deixa a peça natural e humana.
- **Quando:** na peça final, na força das referências (no clássico, sempre, mais forte no escuro que no claro).
- **Quando não:** grão fino e chiado (parece imagem comprimida); forte a ponto de sujar o rosto.

### Contraste
- **O que é:** o ajuste final: o título bem destacado do fundo, o assunto separado.
- **Conferir:** a prévia pequena (como no feed): o título se lê de longe.

## Os proibidos, em qualquer estilo (e o porquê)

Além destes, tudo o que a ficha lista em "O que NÃO aparece".

| Efeito | Por que não |
| --- | --- |
| Flare solto num canto, em cada slide | Luz sem fonte. Não liga um card ao outro e denuncia efeito sem intenção. Luz só com fonte: luz de fundo em modo tela atrás do assunto. |
| Vidro translúcido (cartão de vidro, "glassmorphism") | Em cima de foto perde a leitura e fica feio. Bloco por cima da foto é **sólido**, como o material do iOS. Não confunda com o aviso fora de foco (`vidro: true`): aquele é uma placa desfocada perto da lente, que não é para ler. |
| Elemento desfocado com a borda nítida, por cima de um fundo nítido | Parece adesivo. O que é desfocado desfoca também o que está atrás dele (`profundidade.md`, parte 3). |
| Elemento claro e desfocado lá no fundo | Puxa o olho para longe do assunto. O que está longe fica mais escuro; o claro vem para a frente. |
| Brilho geral por cima de tudo | Luz sem fonte. Poucas luzes, cada uma com origem. |
| Miudeza espalhada, ou a mesma peça repetida em fila | Poluição e cara de carimbo. Elemento é complemento: poucos, cada um com um motivo e um lugar. |
| Contorno claro em volta do recorte | Cara de adesivo. |
| Contorno escuro fazendo papel de sombra | Sombra é projetada no fundo, desfocada e deslocada. |
| Símbolo ou logo gigante no fundo | Poluição. Elemento atrás da pessoa só se contar a tese e não poluir. |
| Textinhos, rabiscos, lápis, setas de enfeite na capa | Muita informação. A capa tem o que a capa-base tem (no clássico: palavra, assunto, uma prova e o selo). Anotação à mão só entra se a ficha tem, uma por card, discreta. |
| Bokeh decorativo (bolinhas de luz soltas) | Sem fonte e sem motivo. |
| Efeito repetido em todo card do miolo | Não conecta nada; vira ruído. O que liga os cards é o trilho. |
| Duas cópias do título cruzadas (nítida + borrada) | Letra dupla. O desfoque bom é progressivo. |
| Réguas, grades e marcações de "design" sem motivo | Enfeite. Só se o post for sobre medida ou grid. |
| Realce automático de pele (botão de "skin enhancer") | Alisa demais e muda o rosto. Pele limpa se pede no prompt, sem alisar. |

## Os números do modelo (para ajustar com motivo)

| No conteúdo | O que faz | Valor de partida |
| --- | --- | --- |
| `luz: { x, y, r }` | posição e tamanho da luz de fundo | atrás do assunto, `r` de 900 a 1000 |
| `titulo.foco: { esq, dir, centro }` | desfoque máximo em px na ponta esquerda e direita; trecho nítido | `{ esq: 0, dir: 14, centro: [0.3, 0.68] }` |
| `assunto.foco: { angulo, de, ate, max }` | direção (180 = de cima para baixo), onde começa, onde chega ao máximo, máximo em px | `{ angulo: 180, de: 0.7, ate: 1, max: 5 }` |
| `assunto.sombraX/sombraY` | deslocamento da sombra projetada | 30 e 24 |
| `voando: [{ ..., blur }]` | desfoque do elemento da frente | 14 a 20 |

No começo do `modelo.css`: `--meio-tom` (0.03), `--meio-tom-passo` (4px), `--grao-claro` (0.5), `--grao-escuro` (0.65).
