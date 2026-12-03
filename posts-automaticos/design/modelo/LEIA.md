# Modelo de arte em camadas

Cada slide é uma página HTML em camadas, que o `ferramentas/exportar.mjs` fotografa em PNG 1080 x 1350 (o tamanho 4:5 do Instagram). No projeto, esta pasta fica em `design/modelo/`. Quem usa é o Claude, pela skill `design-alto-padrao`; você só aprova e corrige.

**O estilo é o seu, não o do modelo.** O modelo é uma ferramenta: ele desenha o que a sua ficha de estilo manda (`estilo/visual.md`, medida nas suas referências). Os valores de partida são neutros; enquanto ninguém preencher o `estilo.css`, a arte não tem a sua cara.

## Os arquivos

| Arquivo | O que é |
| --- | --- |
| `estilo.css` | **O seu estilo**: a ficha de estilo em código (as fontes, as cores, os tamanhos, as margens), uma variável `--ed-*` por linha, comentada. A receita 07 escreve a partir da ficha. |
| `modelo.css` | O motor visual. No começo, o bloco do **estilo clássico** (cores e fontes dos tipos `capa`, `miolo` e `chamada`). |
| `modelo.html` | A página. O `<link>` das fontes do estilo clássico fica aqui (as do seu estilo ficam no `estilo.css`). |
| `modelo.js` | O motor: monta os slides, alinha os textos às letras da palavra grande, liga e desliga efeitos por etapa, avisa se uma fonte não carregou. |
| `conteudos/<nome>.js` | Um arquivo por post: os textos, as posições e as imagens. `exemplo-editorial.js` é o exemplo do estilo da pessoa (copie este); `exemplo.js`, o do estilo clássico. |
| `exemplo/` | A foto do exemplo (uma mão já recortada). |

As imagens dos posts (fotos, recortes) ficam em `design/imagens/`. No conteúdo, basta o nome do arquivo.

## Comandos (no terminal, na pasta do projeto)

```
node ferramentas/exportar.mjs exemplo-editorial --etapa 1     etapa 1: o mínimo, sem efeito e sem textura
node ferramentas/exportar.mjs exemplo-editorial --etapa 3     etapa 3: com efeitos, sem textura
node ferramentas/exportar.mjs exemplo-editorial               final: posts/exemplo-editorial/arte/01.png ... e a prévia
node ferramentas/exportar.mjs exemplo-editorial --zoom 1,300,200,480,360    recorte ampliado para conferir
node ferramentas/exportar.mjs exemplo-editorial --camadas 1   cada camada da capa num PNG
node ferramentas/exportar.mjs lado-a-lado <ref1> <ref2> <capa> --altura 700 --saida <arquivo>   a capa ao lado das referências
node ferramentas/teste-de-estilo.mjs <capa.png> estilo/referencias                            a capa ao lado das referências, medida item por item
node ferramentas/exportar.mjs grade|cores|fontes ...          medir as referências (a ficha de estilo)
node ferramentas/recortar.mjs <foto>                          tirar o fundo de uma foto, de graça
```

Para ver um slide no navegador: abra `modelo.html?c=exemplo-editorial&s=1&etapa=1` (troque o número do slide e a etapa).

## Os dois sistemas

### O estilo da pessoa (o padrão): `capa-editorial` e `miolo-editorial`

Sem janela, sem selo, sem cartão, sem trilho. Só o que a ficha tem. A cara vem do `estilo.css`.

**`capa-editorial`**

| Campo | O que é |
| --- | --- |
| `fundo` | Sem nada: o fundo liso (ou com luz suave) do `estilo.css`. `{ cor, luz, borda }` muda as cores. `{ foto, posicao, zoom, desfoque }` põe uma foto inteira. `veu: { cor, forca, de: 'baixo'|'cima'|'todo' }` escurece para o texto se ler. |
| `micro` | Os micro textos de revista: `[{ onde, texto, nome }]`. `onde`: `topo-esq`, `topo-centro`, `topo-dir`, `base-esq`, `base-centro`, `base-dir` (ou `x`, `y`). `nome: true` = o nome espaçado em caixa alta. |
| `palavra` | A palavra grande: `{ texto, y, largura, tam, alinha, x }`. `largura: 0.8` = ocupa 80% do slide (o tamanho da letra se ajusta). `alinha`: `centro`, `esquerda` (com `x`), `direita` (com `x`). Pode ter `<br>` (duas linhas) ou ser uma lista de palavras. Muda só nela: `fonte`, `peso`, `italico`, `caixa` (`alta`, `baixa`, `normal`), `espaco`, `ajustes`, `altura`, `cor`, `cor2`, `degrade` (onde o degradê começa, em %; `false` = lisa), `angulo`, `contorno` (`'3px #fff'` = só o contorno), `sombra`, `op`, `frente` (`true` = na frente do assunto). |
| `acima`, `abaixo` | As frases de apoio: `{ texto, alinha, distancia, recuo, palavra }`. `alinha` (`centro`, `esquerda`, `direita`) é em relação às **letras** da palavra grande; `distancia` é o espaço até elas (px). `<b>` = negrito; `<em>` = destaque na fonte da palavra. Com `x` e `y`, fica onde você mandar. Também aceitam `fonte`, `tam`, `peso`, `espaco`, `cor`. |
| `assunto` | O recorte (PNG sem fundo): `{ arq, x, y, w, rot, espelhar, sombra, limpar, cobrir }`. Passa na frente da palavra. `sombra: false` tira a sombra suave; `{ x, y, blur, forca }` muda. `limpar: true` fecha furinhos no cabelo. `cobrir: true` = o recorte da MESMA foto do `fundo.foto`, no mesmo lugar (a foto inteira atrás, o recorte por cima, a palavra no meio). |
| `marca` | O quadrado tracejado que aponta um detalhe: `{ x, y, w, h, rotulo, rotuloLado, traco, cor, espessura, raio }`. `rotuloLado`: `cima-esq`, `cima-dir`, `baixo-esq`, `baixo-dir`. `traco`: `'8 6'` (tracejado), `'liso'`, `'1 6'` (pontilhado). Pode ser uma lista. |
| `elementos` | O que mais as referências tiverem: `[{ tipo, ... }]` com `tipo` `texto` (assinatura, script por cima, @), `etiqueta` (tag, preço, adesivo; `texto`, `fonte`, `tam`, `peso`, `cor`, `fundo`, `raio`, `respiro`, `borda`; sem `fonte`, usa a dos textos de apoio, e a letra de mão da ficha entra com `fonte: 'Caveat'`, por exemplo), `linha` (`w`, `espessura`, `cor`, `traco`), `forma` (`estrela`, `brilho`, `coracao`, `circulo`, `seta`, `rabisco`, `sublinhado`; `tam`, `cor`, `contorno`), `imagem` (`arq`, monograma ou logo), `moldura` (fio em volta), `marca`. Todos aceitam `x`, `y`, `rot`, `op` e `camada: 'atras'` (atrás da palavra e do assunto; o padrão é na frente). |

**`miolo-editorial`**: o slide de dentro, no mesmo sistema tipográfico, sem cartão. `rotulo` (o texto pequeno de cima), `titulo` (na fonte da palavra grande; `<em>` destaca), `texto` (na fonte de apoio; `<b>` negrito), `lista: { itens: [{ t, sub, marcador }], numerada }` (número na fonte da palavra, fio fino entre os itens), `alinha` (`esquerda`, `centro`, `direita`), `y`, `x`, `largura`, `tituloTam`, `textoTam`, e os mesmos `fundo`, `micro`, `assunto`, `marca`, `elementos` da capa.

**A chamada** (o último slide) é uma `capa-editorial` com a PALAVRA do "Comenta" no lugar da palavra grande.

**Exceção num post:** `estilo: { '--ed-fundo': '#...' }` no conteúdo (ou num slide) muda as variáveis só ali; `fontes: 'family=...'` traz fontes do Google Fonts só para aquele conteúdo. Para o dia a dia, o estilo fica no `estilo.css`.

### O estilo clássico (opcional): `capa`, `miolo`, `chamada`

O estilo de uma agência: janela arredondada, palavra condensada em caixa alta com floreio, selo com cursor, cartões, notificação de celular, trilho. **Só quando as suas referências têm algo parecido.** As cores e fontes dele ficam no começo do `modelo.css` e no `<link>` do `modelo.html`.

- **capa**: `titulo` (`pre`, `script` opcional, `condensada`, `tam`, `y`, `foco`, `pos`), `assunto` (foto `arq` ou `forma: 'celular'`), `luz`, `notificacao`, `voando`, `selo`.
- **miolo**: `rotulo` (ou o vocativo, com `vocativo: true`), `titulo` com uma palavra em `<span class="serifa">`, `texto` e **uma** `prova`: `conversa`, `numeros`, `lista`, `notificacoes` ou `print`.
- **chamada**: `titulo` (`pre: 'comenta'`, `condensada: 'PALAVRA'`), `assunto`, `blocos` (o que a pessoa recebe), `selo`.
- Temas: `marca`, `escuro`, `claro`. O `conteudos/exemplo.js` mostra todos, comentados.

## As camadas (de baixo para cima)

| Camada | No estilo da pessoa | No estilo clássico |
| --- | --- | --- |
| 0 fundo | fundo liso, com luz ou foto inteira; o véu | cor do tema, degradê, luz de fundo, vinheta |
| 1 imagem | elementos com `camada: 'atras'` | imagem atrás do título (só com motivo) |
| título de trás | a palavra grande | a palavra grande e as linhas de apoio |
| 2 assunto | a sombra suave e o recorte | a foto recortada ou o celular, com sombra projetada |
| 3 frente | frases de apoio, marca tracejada, elementos, palavra com `frente: true` | notificação, bloco sólido, elemento voando |
| 4 acabamento | micro textos | janela, cabeçalho, selo, trilho |

Por cima de tudo, só na etapa 5: grão e meio-tom, na força da ficha (no estilo clássico, meio-tom de 3% e grão de filme).

O modelo alinha sozinho as frases de apoio às letras da palavra grande (ele mede onde a tinta das letras está, não a caixa da fonte) e, no estilo clássico, a ponta do selo na palavra que importa: não ajuste isso na mão. Se uma fonte não carregar, o `exportar.mjs` mostra um AVISO: conserte antes de seguir, ou o PNG sai com outra letra.

## Carrossel infinito e profundidade (`larga.js`)

O carrossel infinito é **uma tela só, larga, cortada em fatias de 1080 px**. O que está nela continua de um card para o outro, e a emenda casa no pixel. Quem faz é o `larga.js`, que o `modelo.js` chama depois de montar cada slide. Vale nos tipos editoriais e nos clássicos. Um conteúdo sem estas opções sai igual a antes.

O exemplo é o `conteudos/exemplo-infinito.js` (4 cards, no estilo do `exemplo-editorial`). Para exportar:

```
node ferramentas/exportar.mjs exemplo-infinito              os 4 cards e a larga.png (a tela inteira, para conferir a emenda)
node ferramentas/exportar.mjs exemplo-infinito --so 2,3     refaz só os cards 2 e 3 (e a larga.png, com os outros que já estão na pasta)
node ferramentas/exportar.mjs exemplo-infinito --etapa 1    a composição: tudo nítido, sem sombra, sem aviso, sem luz
```

### No conteúdo, ao lado de `slides` (coordenadas da tela larga)

Na tela larga, x vai de 0 a 1080 vezes o número de cards (o card k começa em `(k - 1) * 1080`; a divisa entre o 1 e o 2 é x = 1080) e y vai de 0 a 1350.

| Campo | O que é |
| --- | --- |
| `panorama: [...]` | A cena contínua **atrás** do conteúdo (por cima do fundo). No estilo clássico, passa por dentro das janelas. Slide que não quer: `semPanorama: true`. |
| `travessia: [...]` | O que atravessa de um card para o outro, **na frente** do conteúdo. Com `acima: true`, por cima de tudo (só a textura da etapa 5 fica por cima). Slide que não quer: `semTravessia: true`. |

Num conteúdo de **um slide só** (uma capa), `travessia` e `panorama` também servem para pôr um **desenho em código** (`svg`) que os `elementos` não têm, como o doce desenhado embaixo da capa: `travessia: [{ svg: '<svg viewBox=...>', x, y, w, z: 0 }]`.

Cada item das duas listas é um destes:

**Imagem ou forma**: `{ arq, x, y, w, ... }` (uma imagem; só o nome procura em `design/imagens/`) ou `{ svg: '<svg viewBox=...>...</svg>', x, y, w, ... }` (uma forma em código).

| Opção | O que faz |
| --- | --- |
| `x`, `y`, `w`, `h` | Onde fica e a largura (sem `w`, a largura da tela inteira; a altura acompanha). |
| `rot`, `espelho` | Giro em graus, em volta do meio; `espelho: true` vira de lado. |
| `z` | **A distância**: -1 (fundo, longe), 0 (o plano do foco, o do texto), 1 (colado na lente). O desfoque sai dele, com a mesma conta para todos: 0,35 = 6 px; 0,6 = 14; 0,9 = 30; no fundo, -1 = 10. |
| `blur` | Manda no desfoque na mão (px), no lugar da conta do `z`. |
| `luz`, `sat`, `matiz` | A cor do elemento, para ele entrar na cena: brilho (1 = igual), saturação (1 = igual), giro do matiz em graus. |
| `op`, `mistura` | Opacidade e modo de mesclagem (`multiply`, `screen`, `overlay`...). No panorama, mistura com o fundo. |
| `sombra` | **Não tem por padrão.** `true` = a sombra pela distância; `{ x, y, blur, op }` muda. Só para o que está perto de uma superfície. |
| `contorno` | `'#cor'`: a luz de contorno na borda (contraluz). |
| `escurece` | A sombra em degradê por cima do próprio elemento: `true` (vem de baixo) ou `{ de, forca, ate }`, com `de` igual a `'baixo'`, `'cima'`, `'esquerda'`, `'direita'` ou `'bordas'` (a vinheta no próprio elemento). A direção é a da tela, mesmo com o elemento girado. |
| `rastro` | O desfoque num eixo só, de quem passou voando: `{ px, angulo }`. |
| `limpar` | `true` = passa o recorte limpo (como no `assunto`). |

**Aviso fora de foco**: `{ vidro: true, x, y, w, h, rot, titulo, texto, icone, tom, ... }`. Uma placa perto da lente, inteira fora de foco: a borda some, o conteúdo fica borrado (dá para adivinhar, não é para ler) e **o que está atrás dela borra junto**.

| Opção | O que faz |
| --- | --- |
| `titulo`, `texto` | Até duas linhas. Sem as duas, a placa é só o ícone (um quadrado). |
| `icone` | Um `'<svg ...>'`, um emoji ou o caminho de uma imagem (o ícone do app citado). Sem `icone`, não tem ícone. `iconeFundo: '#cor'` pinta o quadradinho; `false` tira. |
| `tom` | `'claro'` (placa branca, texto escuro; o padrão) ou `'escuro'` (placa escura, texto branco). `fundo` e `tinta` trocam as cores na mão. |
| `desfoque`, `borda`, `dentro` | O desfoque do que está atrás (16), a moleza da borda (26) e o desfoque do conteúdo (6). |
| `raio`, `brilho`, `op` | O canto, o brilho do que está atrás e a opacidade. |

**Luz**: `{ halo: true, x, y, d, cor, borda, blur, op, mistura }` é a bola de luz (x e y no centro, `d` o diâmetro, `cor` o centro, `borda` a cor em volta). `{ luz: true, x, y, r, blur, cor, op, mistura }` é o ponto de luz (`r` o raio do núcleo; o brilho vai até 5 vezes ele). As duas entram em modo `screen`; em fundo claro a luz some: use `mistura: 'overlay'` ou `'normal'`. Na travessia, a luz acende o que está embaixo dela. A luz **atrás** de um elemento vai no panorama.

### No slide (coordenadas do slide, 1080 x 1350)

| Campo | O que é |
| --- | --- |
| `vinheta` | `{ forca, de, centro, cor, mistura }`: escurece o fundo e o panorama para as bordas. `de` (0 a 1) é onde começa; `centro: '50% 50%'`. O texto e o que está na frente não escurecem. Em fundo claro, uma cor quente com `mistura: 'multiply'` (preto puro suja). |
| `cantos` | `{ blur, de }`: desfoque nos cantos. O fundo, a palavra e o assunto desfocam do meio para fora; o texto da frente continua nítido. |
| `anotacoes` | `[{ texto, x, y, rot, tam, fonte, cor, op, blur, mistura, larg, alinha, seta, atras }]`: o recado à mão, pequeno e discreto. `seta`: `'direita'`, `'esquerda'`, `'cima'`, `'baixo'` ou graus. `atras: true` = atrás da palavra e do assunto. |

**A letra da anotação** é a do estilo da pessoa: a variável `--ed-fonte-anotacao` no `estilo.css` (com a fonte no `@import` de lá), ou `fonte: 'Nome'` na anotação (com a fonte no `fontes:` do conteúdo). Sem as duas, sai em Caveat, que o `modelo.html` já carrega. Sem `mistura`, a anotação escolhe sozinha: multiplica em fundo claro, tela em fundo escuro.

### O que conferir (vale para qualquer estilo)

- **O que atravessa a divisa chega até o fim.** Abra a `larga.png` e olhe o card vizinho: o corte reto do recorte (o fim do braço, do caule) não pode aparecer em card nenhum. Ou a peça sai pela borda do slide, ou o recorte é mais comprido.
- **A distância manda no foco.** No plano do texto (`z: 0`), nítido. Perto da lente, grande e bem desfocado (`acima: true`). No fundo, pequeno, desfocado e mais escuro (`luz` abaixo de 1). Dois elementos nítidos no mesmo plano têm tamanhos de verdade parecidos.
- **Elemento é complemento.** Um por divisa, a maioria fora de foco. Pode cobrir o fim de um texto, desde que dê para entender.
- **O desfoque do aviso só aparece onde há o que desfocar.** Ponha a ponta dele por cima de uma caixa, de uma foto ou de um texto. Ele fica inteiro num card, encostado na divisa: o desfoque do fundo não continua de um card para o outro.
- **Fundo que não emenda.** No estilo editorial, a luz do fundo é de cada card. Num carrossel infinito, deixe o fundo liso (`--ed-fundo-luz` e `--ed-fundo-borda` iguais ao `--ed-fundo`) e use a mesma `vinheta` em todos os cards.
- **No estilo clássico**, o panorama fica dentro da janela e a travessia passa por cima da margem. O texto do `miolo` fica na camada de acabamento: a travessia passa atrás dele; com `acima: true`, na frente.
- **Etapas.** Na 1, as imagens entram sem desfoque e sem sombra, e não há aviso, luz, vinheta, cantos nem anotação. Da 3 em diante, tudo.

## Conferência e mapas (`ferramentas/conferir.mjs` e `mapas.js`)

A conferência mede a peça e diz, com número, o que está errado. Os mapas mostram a mesma medida em desenho. As regras são de **técnica** e valem para qualquer estilo; a margem que elas cobram é a do **seu** estilo (as variáveis `--ed-margem-x` e `--ed-margem-y` do `estilo.css`). Rode antes de mostrar qualquer peça: **só mostre com zero erro**. Não precisa instalar nada além do que o exportador já usa.

```
node ferramentas/conferir.mjs exemplo-infinito            confere todos os cards; termina com erro se achar erro
node ferramentas/conferir.mjs exemplo-infinito --so 1,3   só alguns cards
node ferramentas/conferir.mjs exemplo-infinito --json     o resultado em JSON na tela
node ferramentas/exportar.mjs exemplo-infinito --mapas    os cinco mapas, cada um numa tira com todos os cards
node ferramentas/exportar.mjs exemplo-infinito --mapas margens,luz   só alguns mapas
```

O relatório sai em `posts/<conteudo>/conferir/conferencia.md` (e `conferencia.json`, com todas as medidas). Os mapas, em `posts/<conteudo>/conferir/mapas/`. A conferência só lê e mede: não muda a peça. O exportador sem `--mapas` continua igual.

### Os mapas

| Mapa | O que olhar |
| --- | --- |
| `margens.jpg` | A linha tracejada azul é a margem do estilo. Cada texto tem a caixa da **tinta** (onde a letra pinta de verdade) e o número até a borda: verde está dentro, vermelho está fora ou colado. No rodapé, o tamanho de cada linha do título. |
| `construcao.jpg` | O esqueleto: a caixa de cada texto e de cada elemento na cor do plano dele (fundo, atrás do texto, plano do foco, perto da lente, por cima de tudo), na ordem em que são pintados, os terços, o centro, as bordas alinhadas (linha rosa) e a barra na borda do card onde um elemento atravessa a divisa. |
| `profundidade.jpg` | Cada elemento num cinza pela distância (`z`): mais claro é mais perto da lente, cinza médio é o plano do texto, escuro é o fundo. Com o número. |
| `desfoque.jpg` | Cada elemento num cinza pelo desfoque: branco é nítido, escuro é muito desfocado. Confira com o de profundidade: perto da lente e no fundo, desfocado; no plano do texto, nítido. |
| `luz.jpg` | As bolas e os pontos de luz, a vinheta, para onde cai cada sombra (a que cai para o outro lado sai em vermelho) e o que tem luz de contorno ou foi escurecido. |

Para ver um mapa no navegador: `modelo.html?c=exemplo-infinito&s=1&mapa=margens`.

### O que a conferência acusa

**Erros** (reprovam: conserte e rode de novo):

| Nome | O que é | Como conserta |
| --- | --- | --- |
| `texto-colado-na-borda` | Texto a menos da metade da margem do estilo, ou saindo do quadro. | Traga o texto para dentro da margem. |
| `titulo-em-bloco` | Linhas do título com larguras diferentes. Só vale com `tituloEmBloco: true`. | Acerte a `largura` de cada linha. |
| `texto-pequeno` | Texto para ler com menos de 26 px: some no celular. | Aumente a letra ou corte texto. |
| `texto-coberto` | Um elemento cobre mais de 50% da palavra grande ou mais de 15% de um texto. | Mova o elemento ou o texto. |
| `contraste-baixo` | Não dá para ler o texto contra o que está atrás dele. | Mude a cor, ponha um `veu` no fundo ou mova o texto. |
| `imagem-ampliada` | Imagem com mais de 1,5 vez o tamanho do arquivo: fica mole. | Use um arquivo maior ou diminua na arte. |
| `fatia-fina` | Menos de 6% de um elemento aparece num card: uma lasca na divisa. | Entre mais no card ou fique inteiro no vizinho. |
| `emenda` | Os dois lados de uma divisa do carrossel infinito não casam. | Abra a `larga.png`: o que atravessa chega até o fim; o fundo é o mesmo nos dois cards. |
| `fonte-nao-carregou`, `imagem-nao-encontrada` | A peça sairia com outra letra ou sem a imagem. | Confira o nome da fonte e o caminho do arquivo. |

**Avisos** (para olhar; a peça pode estar certa): `texto-fora-da-margem` (perto da borda, entre a metade e a margem inteira), `texto-coberto` e `contraste-baixo` no limite, `legenda-pequena`, `imagem-ampliada` (de 1,15 a 1,5 vez), `perto-e-nitido` (`z` de 0,3 para cima sem desfoque), `foco-desfocado` (`z` 0 desfocado), `fundo-nitido` (`z` de -0,5 para baixo sem desfoque), `tamanhos-no-mesmo-plano` (dois elementos da mesma espécie, nítidos, um com mais de 1,6 vez o outro), `elementos-demais` (mais de 3 nítidos num card), `sombras-opostas`, `medida-nao-confere`.

Micro texto, rótulo e anotação à mão são do estilo: não entram na regra da letra pequena. O elemento pode cruzar a palavra grande (é o estilo de muita capa): o aviso só vem com 30% dela coberta.

### Os números são do seu estilo

A margem vem do `estilo.css`. O resto tem um padrão de técnica, que o conteúdo (ou um slide) pode mudar com um bloco `conferencia`:

```
conferencia: {
  margemMin: 80,            // a margem cobrada, em px (ou { x, y })
  palavraSangra: true,      // a palavra grande pode sair pela borda (estilo de palavra cortada)
  tituloEmBloco: true,      // as linhas do título têm de ter a mesma largura
  textoMin: 26,             // a menor letra de um texto para ler
  elementosMax: 3,          // quantos elementos nítidos cabem num card
  fatiaMin: 0.06,           // a menor parte de um elemento que pode aparecer num card
  cobreTitulo: [0.3, 0.5],  // quanto da palavra grande pode ficar coberto: [aviso, erro]
  cobreTexto: [0.05, 0.15], // o mesmo para os outros textos
  emenda: false,            // cards com fundos diferentes de propósito
  ignorar: ['fundo-nitido'] // regras que este post não cobra (escreva o motivo num comentário)
}
```

Para o estilo inteiro, as mesmas escolhas vão no `estilo.css`: `--conf-margem-min: 80px`, `--conf-texto-min: 26`, `--conf-titulo-bloco: 1`, `--conf-elementos-max: 3`. No estilo clássico, que não tem margem no `estilo.css`, a conferência cobra 3% da largura da janela (só para o texto não encostar nela).

### O que ela não vê

- **Gosto.** Ela não sabe se a peça é bonita nem se parece com as suas referências: isso é a ficha de estilo e o seu olho.
- **O que a imagem tem dentro.** Recorte com halo, foto ruim, mão com seis dedos: use o `--zoom`.
- **A fonte que muda com o tamanho.** Em fonte com "tamanho óptico" (Bodoni Moda, Fraunces, Playfair e outras), o navegador mede a letra por um desenho e pinta outro. A conferência e os mapas exportados medem a tinta na imagem, então as margens deles estão certas. Mas o alinhamento automático das frases de apoio usa a medida do navegador: o aviso `medida-nao-confere` diz de quanto é a diferença. Fixar o tamanho óptico no estilo (`--ed-palavra-ajustes: 'opsz' 30`) costuma resolver.

## O editor do carrossel (`blocos-editor.js` e `ferramentas/editor-carrossel.mjs`)

Para quando falta só mudar coisa de lugar: a pessoa arrasta cada texto e cada elemento numa página, aumenta, gira, inverte, alinha, escreve uma nota em cada um e toca em **Terminei**, que copia uma mensagem pronta para colar no Claude. O passo a passo para o Claude está na skill de design ("Ajuste na mão"); a aula é a 4.5.

```
node ferramentas/editor-carrossel.mjs gerar <conteudo> --abrir            o editor: posts/<conteudo>/editor/editor.html (um arquivo só)
node ferramentas/editor-carrossel.mjs aplicar <conteudo> <mensagem.txt>   aplica (com --simular, só mostra)
node ferramentas/editor-carrossel.mjs comparar <conteudo>                 posts/<conteudo>/editor/antes-e-depois.png
```

- **O que dá para mexer** (o `blocos-editor.js` diz): a palavra grande, as frases de cima e de baixo, o assunto (com a sombra junto), as marcas, os elementos, o rótulo, o título, o texto e a lista do miolo, os micro textos, as anotações à mão e os itens da travessia e do panorama. No estilo clássico, também o selo, a notificação, os blocos e o que voa. O fundo, a luz, a vinheta, o grão e o fundo que ocupa a tela inteira ficam parados.
- **Onde os ajustes ficam:** no fim do conteúdo, num trecho entre `// >>> ajustes do Editor do carrossel` e `// <<<`, como `window.CARROSSEL.ajustes = { '<id>': { dx, dy, escala, rot, espelho, cx, cy } }`. O modelo aplica no fim do alinhamento (antes dos mapas e da conferência, que medem a peça já ajustada). Para desfazer, apague o trecho. Sem ele, o modelo desenha igual a antes.
- **Não precisa instalar nada:** o editor usa o mesmo puppeteer do exportador e abre em qualquer navegador, no computador e no celular, sem internet.
- **O editor vale para a versão que foi gerada.** Mudou o conteúdo (um bloco a mais, outra ordem na travessia)? Gere de novo.
- Na prévia do editor, um item com sombra ou desfoque no fundo mostra a sombra girando junto; e no estilo clássico o assunto aparece inteiro, mesmo onde a janela corta. Na arte exportada, vale o modelo.
