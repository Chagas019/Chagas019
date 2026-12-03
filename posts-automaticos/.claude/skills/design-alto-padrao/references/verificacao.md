# Verificação: as listas de cada fase e de cada etapa

Só avance quando tudo estiver marcado. O que falhar, conserte antes e confira de novo. Escreva na resposta quais itens você conferiu (no automático, no card).

## Como conferir com zoom

O olho perdoa no tamanho pequeno o que o feed não perdoa no celular. Amplie sempre as áreas de risco:

```
node ferramentas/exportar.mjs <slug> --zoom <slide>,<x>,<y>,<largura>,<altura> [--etapa 1|3]
```

Sai ampliado 2x em `posts/<slug>/conferir/`. Leia o arquivo e olhe de verdade. Onde ampliar:

| Área | O que procurar |
| --- | --- |
| A palavra grande | a fonte certa (sem letra trocada por outra fonte), o itálico, o degradê; letra legível; nada de letra dupla; no clássico, o floreio por cima e inteiro |
| Onde o assunto cruza a palavra | a palavra ainda se lê; nenhum texto atrás do assunto |
| As frases de apoio e os micro textos | alinhados como na capa-base; nada encostando no cabelo ou no objeto; o negrito na parte certa |
| A borda do recorte (cabelo, orelhas, ombros) | sem furo, sem serrilhado, sem franja da cor do fundo antigo, sem contorno claro |
| Mãos, dedos, óculos, brinco, piercing | dedos certos, óculos inteiros, só os detalhes que existem na pessoa |
| A marca tracejada e o rótulo | em cima do detalhe da tese, traço inteiro, rótulo legível (no clássico: o selo com a ponta na palavra certa) |
| Textos pequenos (notificação, rótulos, rodapé) | legíveis, sem corte |
| Uma área lisa do fundo (etapa 5) | a textura na força das referências (amplie uma referência no mesmo lugar e compare), nada sujo |
| A última linha de cada título e de cada frase | nenhuma palavra sozinha, nenhum artigo pendurado |
| Cada divisa do carrossel infinito (abra a `conferir/larga.png`) | a emenda casa; nenhum corte reto de recorte à vista; nenhuma lasca de elemento na borda de um card |
| O elemento perto da lente e o aviso fora de foco | borda mole, sem contorno nítido; o que está atrás borra junto |

Regiões de partida para a capa: a palavra `--zoom 1,100,150,880,470`; o meio `--zoom 1,250,400,600,500`; a parte de baixo `--zoom 1,100,950,880,360`. A borda do recorte, antes de montar: `node ferramentas/recortar.mjs conferir <recorte.png>`.

## Verificação 0: a ficha de estilo (antes da primeira arte)

- [ ] `estilo/visual.md` tem a ficha de cada referência, o padrão comum, a capa-base com a estrutura em px e a lista "O que NÃO aparece".
- [ ] Cada fonte foi testada lado a lado com a referência (as folhas em `estilo/medidas/`).
- [ ] Cada cor foi medida com o conta-gotas.
- [ ] Cada referência tem a folha de medida (`estilo/medidas/<nome>-folha.jpg`, do `ler-referencia.mjs`).
- [ ] A seção "Profundidade, luz e acabamento" está preenchida com o que as referências fazem (ou "não tem"): planos, foco e desfoque, luz, vinheta e textura, acabamento do título, elementos com a quantidade, continuidade, anotações, a chamada. Ficha antiga, sem essa seção: complete antes da primeira peça com profundidade (`ler-referencias.md`). Sem ela, a arte sai sem profundidade nenhuma, que é o lado seguro.
- [ ] `design/modelo/estilo.css` tem os valores da ficha (não os de partida) e as fontes no `@import`; o exportar não deu "AVISO: a fonte ... não carregou".
- [ ] A pessoa confirmou a ficha.

## Mapas e conferência (antes de mostrar qualquer peça)

```
node ferramentas/exportar.mjs <slug> --mapas          todos os mapas, em posts/<slug>/conferir/mapas/
node ferramentas/exportar.mjs <slug> --mapas margens,luz     só esses
node ferramentas/conferir.mjs <slug>                  a conferência (o relatório sai em posts/<slug>/conferir/conferencia.md)
node ferramentas/conferir.mjs <slug> --so 1,3         só alguns slides
```

Cada mapa é uma tira com todos os cards. Leia cada arquivo e responda a pergunta dele:

| Mapa | O que mostra | A pergunta |
| --- | --- | --- |
| `margens.jpg` | A margem do estilo (a linha tracejada) e a distância de cada texto até a borda, com o número: verde está dentro, vermelho está fora ou colado | Tem alguma distância em vermelho? |
| `construcao.jpg` | O esqueleto: a caixa de cada texto e de cada elemento na cor do plano dele, os terços, o centro, as bordas alinhadas e o que atravessa cada divisa | O olho tem um caminho? As peças principais se alinham a alguma coisa? |
| `profundidade.jpg` | Cada elemento num cinza pela distância: mais claro é mais perto da lente | O tamanho de cada elemento combina com a distância dele? |
| `desfoque.jpg` | Cada elemento num cinza pelo desfoque: branco é nítido | O texto e o assunto estão brancos? O que está perto e o que está longe estão escuros? |
| `luz.jpg` | As luzes, a vinheta e para onde cai cada sombra | A luz vem de um lugar só? As sombras caem para o lado oposto? |

**A conferência** mede o que o olho deixa passar e termina com erro quando há erro.

| Erro (reprova) | O que quer dizer | O conserto |
| --- | --- | --- |
| `texto-colado-na-borda` | Um texto a menos da metade da margem do estilo, ou saindo do quadro | Mova ou diminua o texto. Se a palavra das referências sai pela borda de propósito: `conferencia: { palavraSangra: true }` |
| `texto-pequeno` | Texto para ler com menos de 26 px | Aumente. Micro texto de revista e rótulo viram só aviso (`legenda-pequena`) |
| `texto-coberto` | Um elemento cobre mais de 15% de um texto (ou mais de 50% da palavra grande) | Mova o elemento ou o texto |
| `contraste-baixo` | Não dá para ler o texto contra o que está atrás | Mova o texto, use o véu, troque o fundo |
| `imagem-ampliada` | A imagem aparece com mais de 1,5 vez o tamanho do arquivo (fica mole) | Use um arquivo maior ou diminua na arte |
| `fatia-fina` | Menos de 6% de um elemento aparece num card: uma lasca na divisa | Mova o elemento para a divisa cortar mais perto do meio dele |
| `emenda` | Os dois lados de uma divisa do carrossel infinito não casam | Fundo liso e a mesma vinheta em todos os cards (`carrossel-infinito.md`, regra 3) |
| `titulo-em-bloco` | As linhas do título têm larguras diferentes (só quando o estilo pede bloco) | Ajuste o tamanho de cada linha |
| `fonte-nao-carregou` | O texto sairia com outra letra | Corrija o `@import` do `estilo.css` |
| `imagem-nao-encontrada` | O arquivo de uma imagem não foi achado | Confira o nome e a pasta (`design/imagens/`) |

Os **avisos** (`texto-fora-da-margem`, `perto-e-nitido`, `fundo-nitido`, `foco-desfocado`, `tamanhos-no-mesmo-plano`, `elementos-demais`, `sombras-opostas`, `legenda-pequena`, `medida-nao-confere` e os casos no limite) são para olhar: cada um se conserta ou se explica em uma frase, com a ficha na mão. O `medida-nao-confere` aparece com fonte de tamanho óptico (Bodoni Moda, Playfair e outras): confira no olho o alinhamento das frases de apoio com a palavra grande.

A lista completa, com os números de cada regra e o que a conferência não vê, está em `design/modelo/LEIA.md`, parte "Conferência e mapas".

Regras de uso:

- [ ] **Zero erro antes de mostrar a peça.** No automático, zero erro antes de mover o card.
- [ ] Cada aviso foi consertado ou explicado (escreva a explicação na resposta; no automático, no card).
- [ ] Os números da conferência só mudam no conteúdo (`conferencia: { ... }`) quando **o estilo da pessoa pede** (a palavra que sai pela borda, o título em bloco, um elemento só por card), com o motivo no comentário. Nunca para esconder um erro. Se um ajuste vale para todas as peças dela, ele vai para o `estilo.css` (`--conf-margem-min`, `--conf-texto-min`, `--conf-titulo-bloco`, `--conf-elementos-max`) e para a ficha.
- [ ] A conferência não vê tudo. Continuam com você: a palavra sozinha na última linha, o corte reto de um recorte, se o elemento tem a ver com o assunto, se a imagem é a certa, e a capa ao lado da referência.

## Lado a lado com as referências (na revisão da etapa 1 e na final)

Duas partes, nesta ordem: **a medida** (o teste de estilo) e **o olho** (o que a medida não vê). Não se dê nota no olho: comece pela medida.

### A medida: o teste de estilo

```
node ferramentas/teste-de-estilo.mjs posts/<slug>/conferir/etapa-1/01.png estilo/referencias --saida posts/<slug>/conferir/etapa-1   (etapa 1)
node ferramentas/teste-de-estilo.mjs posts/<slug>/arte/01.png estilo/referencias                                                   (final; grava em posts/<slug>/conferir/)
```

Ele mede a capa e cada referência do mesmo jeito e compara, item por item: o tamanho, a largura, as linhas e o lugar do título; a caixa, o itálico, o peso, o contraste do traço e a cor da letra do título; o tom, o contraste, a paleta e a cor de fundo; as quatro margens do texto; os níveis de tamanho de texto e os micro textos; o grão e a vinheta. Cada item sai como:

| Resultado | Quer dizer | O que fazer |
| --- | --- | --- |
| **bate** | a capa está dentro da faixa que as referências ocupam | nada |
| **perto** | um pouco fora da faixa | conserte se for fácil; se é escolha, diga por quê |
| **longe** | bem fora da faixa | conserte (etapa 1 se é título, tom, fundo, paleta ou margem; 3 se é efeito; final se é grão) ou explique em uma frase por que é escolha (ex.: "o título é 20% menor porque a palavra tem 14 letras; a ficha deixa") |
| **não medi** | o leitor não conseguiu medir na capa ou nas referências | confira esse item no olho, na folha |

Leia a folha (`teste-de-estilo.jpg`): primeiro **confira as caixas de texto** (azul = título). Se a caixa azul não está no título da capa ou de uma referência, os itens do título daquela imagem estão errados: diga isso e confira no olho. Depois leia "Ajustar primeiro" e conserte nessa ordem.

**Não é nota de aprovação.** Não existe "passou com X itens". É um espelho: "bate" em tudo não garante que a capa tem a cara da pessoa, e um "longe" explicado pode ser a escolha certa. A faixa vem das referências da própria pessoa: se elas variam muito entre si (umas claras, outras escuras), quase tudo "bate" e o teste diz pouco. Nesse caso, a ficha precisa da capa-base (compare só com ela e com as mais parecidas: `node ferramentas/teste-de-estilo.mjs <capa> estilo/referencias/02-....png estilo/referencias/03-....png`).

Na resposta (no automático, no card), escreva o resumo ("X batem, Y perto, Z longe") e, para cada "longe", o que você fez.

### O olho: o que a medida não vê

```
node ferramentas/exportar.mjs lado-a-lado estilo/referencias/<ref1> estilo/referencias/<ref2> ... posts/<slug>/arte/01.png --altura 700 --saida posts/<slug>/conferir/capa-x-referencias.png
```

Leia a folha como alguém que segue esses perfis. Os itens que o teste já mediu (tamanho, lugar, cores, margens, grão, vinheta) você só confirma; os outros são seus. Para cada item, sim ou não. **Um "não" e a capa volta** (à etapa 1 se for estrutura ou letra; à 3 se for efeito; à 5 se for textura), antes de mostrar à pessoa.

- [ ] **Mesmo perfil?** Quem segue esses perfis diria que a capa é de um deles?
- [ ] **Tipografia igual?** A mesma classe de letra (didone, grotesca, script...) na palavra grande, no apoio e nos micro textos.
- [ ] **Peso igual?** Fina onde a referência é fina, pesada onde é pesada.
- [ ] **Caixa, itálico e espaço iguais?** Caixa alta só se a referência tem; itálico só se tem; letras juntas ou abertas como lá.
- [ ] **Tamanho igual?** A palavra grande ocupa a mesma fração da largura; os micro textos do mesmo tamanho relativo.
- [ ] **Hierarquia igual?** O mesmo número de níveis de texto, na mesma ordem de leitura.
- [ ] **Composição igual?** O mesmo eixo; o objeto no mesmo lugar e atravessando a palavra do mesmo jeito; o mesmo respiro e a mesma margem.
- [ ] **Elementos iguais?** Os da capa-base estão lá (micro textos, nome espaçado, quadrado tracejado, rótulo...), do mesmo tamanho e no mesmo lugar.
- [ ] **Cores iguais?** O fundo, a palavra e o texto com os hex da ficha; o degradê na mesma direção.
- [ ] **Acabamento do título igual?** Chapado onde a referência é chapada, degradê onde é degradê; pontas nítidas ou desfocadas como lá; contorno e sombra só se lá tem.
- [ ] **Profundidade igual?** O mesmo número de planos; nítido o que lá é nítido, desfocado o que lá é desfocado; nada perto da lente se lá não tem.
- [ ] **Luz igual?** Vem do mesmo lado; com fonte se lá tem fonte; chapada se lá é chapada. A vinheta na mesma força (ou nenhuma).
- [ ] **A mesma quantidade de elementos?** Nem mais cheia, nem mais vazia que a referência.
- [ ] **Textura igual?** O grão ou o meio-tom na mesma força (ou nenhum).
- [ ] **Nada que as referências não têm?** Nenhum item da lista "O que NÃO aparece" (janela, selo, cartão, notificação, caixa alta condensada, halo, trilho, emoji, seta...).
- [ ] **E é da pessoa, não cópia?** O texto, a foto e o nome são dela; nada copiado de outro perfil.
- [ ] **As regras dos ajustes dela valem?** Cada linha de "Regras que vieram dos seus ajustes" (no fim do `estilo/visual.md`) está respeitada na capa (meça na grade ou na folha do teste de estilo).

Escreva na resposta (no automático, no card) cada item com sim ou não.

## Verificação 1: a ficha da capa (antes de gerar ou montar)

- [ ] A tese cabe numa frase.
- [ ] Cada item da ficha tem um motivo ligado à tese. "Ficou bonito" não é motivo.
- [ ] A ficha da capa parte da estrutura da capa-base; o que mudou tem motivo escrito.
- [ ] **Referência antes da imagem:** a linha "Referências olhadas" cita um post da pessoa que foi bem e as referências de fora, com o que se tira de cada uma. Nenhuma imagem foi escolhida ou gerada antes disso.
- [ ] Os planos da peça estão escritos (só os que a ficha tem), com a distância de cada elemento e de onde vem a luz.
- [ ] A quantidade de elementos é a da ficha, e cada um tem um motivo e um lugar.
- [ ] Carrossel: a ficha diz se é contínuo. Se é, cada divisa tem escrito o que atravessa e por quê.
- [ ] O fundo é um dos da ficha, escolhido pela tese.
- [ ] A pose e a expressão contam a mesma coisa que o título.
- [ ] A capa se lê como uma frase só (frase de cima + palavra + frase de baixo).
- [ ] Os fundos do miolo seguem a ficha e a chamada fecha onde a capa abriu.
- [ ] Cada slide de dentro tem um assunto e uma prova; todo número é real e tem fonte.
- [ ] Nada na capa sem função, e nada da lista "O que NÃO aparece".

## Verificação 2: a imagem do assunto (antes de montar)

- [ ] A imagem mostra o assunto do post sem precisar de explicação, e foi escolhida depois de olhar referência (`capa-intencional.md`, "Antes da imagem").
- [ ] Partiu de uma foto real da pessoa (edição, não criação).
- [ ] Lado a lado com a foto real (`exportar.mjs lado-a-lado`): olho, nariz, boca, testa e queixo iguais.
- [ ] Cor dos olhos, tamanho da testa, cabelo, barba, pintas e marcas como na foto real.
- [ ] Só os acessórios que existem (óculos, piercing, brinco: nem a mais, nem a menos, no lado certo).
- [ ] Pele sem espinha e sem mancha, com poros (nada de pele de plástico).
- [ ] Pose, expressão, roupa e fundo da ficha (fundo liso e contrastante, para recortar).
- [ ] Escolhida a mais fiel entre as geradas, não a mais bonita.
- [ ] Depois do recorte, a folha `recortar.mjs conferir`: sem halo no escuro nem no claro, sem furo, sem sobra do fundo, pontas inteiras (unha, dedo, cabelo).
- [ ] Na dúvida sobre o rosto: mostrar à pessoa antes de montar.

## Etapa 1: o mínimo (olhe cada slide inteiro)

- [ ] Margem: a da ficha (sem medida, nada importante a menos de 100 px da borda).
- [ ] Um eixo só, o da capa-base; frases de apoio alinhadas à palavra grande, nunca soltas.
- [ ] A capa se lê como uma frase inteira.
- [ ] Nenhum texto escondido atrás do assunto, nenhuma letra cortada, nenhum floreio cortado.
- [ ] (clássico) O floreio está por cima da palavra e a letra se lê.
- [ ] O assunto cruza a palavra como nas referências, e a palavra grande ainda se lê.
- [ ] A palavra em destaque dos títulos não quebra de linha; nenhuma palavra sozinha na última linha.
- [ ] (clássico) O selo aponta a palavra que importa e não cobre o rosto; a notificação ou o bloco fica em cima da roupa, nunca do rosto.
- [ ] O exportar não deu "AVISO: a fonte ... não carregou".
- [ ] O assunto cortado chega até a borda (nada de braço cortado reto no meio).
- [ ] O mapa de margens (`--mapas margens`) sem nenhuma distância em vermelho.
- [ ] O que passa por cima de um texto cobre, no máximo, o fim dele, e ainda se entende.
- [ ] Peça com planos: cada elemento no lugar e no tamanho do plano dele (perto da lente, grande e cortado pela borda; longe, pequeno).
- [ ] Carrossel infinito: na `conferir/larga-etapa-1.png`, o que atravessa aparece o bastante dos dois lados e chega até o fim (nenhum corte reto de recorte em card nenhum).
- [ ] Cada slide de dentro tem um assunto e uma prova, no sistema tipográfico da capa, com respiro.
- [ ] Cada elemento tem intenção (cubra com o dedo: fez falta?).
- [ ] Prévia da etapa 1 lida em sequência: a história fecha.
- [ ] Zoom na palavra grande, no cruzamento assunto x palavra, nas frases de apoio e na borda do recorte.
- [ ] A lista "Lado a lado", com a capa da etapa 1 ao lado das referências.
- [ ] Não poluiu.

## Etapa 3: os efeitos (para cada efeito, diga o motivo)

- [ ] Cada efeito está nas referências (cite qual) ou é técnica (a sombra suave que dá chão ao recorte).
- [ ] (clássico) Luz de fundo: é a fonte da luz de recorte do assunto? Está atrás dele?
- [ ] Desfoque: está no que fica mais perto ou mais longe da câmera (fim da palavra, mão, base do objeto, elemento da frente)? Nunca no rosto.
- [ ] Desfoque do título progressivo, sem letra dupla (zoom).
- [ ] Brilho e halo: onde a luz bate? Nada de contorno claro.
- [ ] Sombra projetada no fundo, suave, do lado oposto da luz. Nada de contorno escuro.
- [ ] Elemento voando: conta a tese? Está desfocado e longe do texto e do rosto?
- [ ] Profundidade (só se a ficha tem): o que está perto da lente é grande e desfocado; o que está longe é pequeno, desfocado e mais escuro; o plano do texto e do assunto, nítido.
- [ ] O que é desfocado na frente desfoca o que está atrás (o aviso fora de foco: borda mole, inteiro num card, com a ponta por cima de algo).
- [ ] Luz com fonte: dá para dizer de onde vem, e todas as sombras caem para o lado oposto. Sombra só no que está perto de uma superfície.
- [ ] Vinheta, cantos e anotação à mão: só se a ficha tem, na força das referências.
- [ ] Nada de flare solto, cartão de vidro para ler, símbolo de fundo, bokeh decorativo, brilho geral.
- [ ] Nenhum efeito repetido em todo card do miolo.
- [ ] Lado a lado etapa 1 x etapa 3: o efeito melhorou a leitura e a profundidade, ou só enfeitou?
- [ ] Não poluiu.

## Final: textura e contraste (amplie a 200%)

- [ ] Recorte: cabelo sem furo e sem serrilhado, sem franja da cor do fundo original, sem contorno de adesivo.
- [ ] A textura na força das referências, sem sujar a leitura nem o rosto.
- [ ] De longe (a prévia pequena), a textura quase não se nota; o título se lê.
- [ ] Os mapas abertos, um por um, e a conferência com **zero erro** (a seção "Mapas e conferência").
- [ ] Carrossel infinito: a `conferir/larga.png` com zoom em cada divisa, e a lista de `carrossel-infinito.md`.
- [ ] A última linha de cada título e de cada frase sem palavra sozinha.
- [ ] A lista "Lado a lado" com a capa final (`posts/<slug>/conferir/capa-x-referencias.png`).
- [ ] As capas extras, se pedidas, também conferidas.
- [ ] A prévia lida em sequência: a história fecha, nada se repete, a chamada está clara e a palavra é a mesma da legenda.
- [ ] Os PNGs estão em `posts/<slug>/arte/` (só os que vão para o Instagram).
- [ ] Não poluiu.
