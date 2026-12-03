# Lições de design

Leia antes de começar e confira no fim de cada peça. São duas partes:

1. **As lições de base**: o que um dono de agência corrigiu, do básico ao detalhe, em revisões reais de capas e carrosséis. Cada correção virou uma regra. **Elas são técnica, não estilo.** Legibilidade, alinhamento, recorte limpo, intenção de cada elemento, regra das 5 etapas e conferir com zoom valem para qualquer marca. O que é do visual daquela agência (selo com cursor, floreio, palavra condensada, notificação, janela, trilho, luz de recorte) vale **só** quando as referências de Chagas_catolico têm algo equivalente: essas lições estão marcadas com (clássico).
2. **As lições desta marca**: o que Chagas_catolico corrigir ou aprovar. Começa vazia e cresce a cada revisão. **Quando uma lição desta marca contradiz uma de base, vale a desta marca.**

## Parte 1. Lições de base

### O estilo é da pessoa

| O erro | A regra |
| --- | --- |
| A capa de uma nail designer saiu com a cara da agência que fez o kit (janela, selo, cartões, palavra condensada) e "não tem NADA A VER com a referência". | O estilo sai das referências da pessoa, medido numa ficha (`ler-referencias.md`). O modelo é ferramenta. Nada que as referências não têm entra na arte. |
| As referências viraram "inspiração" e só as cores e as fontes mudaram. | A primeira arte reproduz a **estrutura** da capa-base: onde fica cada texto, o tamanho da palavra, o objeto atravessando, os micro textos, o detalhe marcado. |
| Fonte "parecida" escolhida de cabeça. | Fonte testada lado a lado com a referência (`exportar.mjs fontes`): a forma das letras, o contraste, o peso e o itálico iguais. |
| Cor "aproximada". | Cor medida com o conta-gotas (`exportar.mjs cores --pontos`). |
| A capa foi mostrada sem comparar com as referências. | Toda capa passa pelo teste de estilo (`teste-de-estilo.mjs`, a medida) e pela lista "Lado a lado" (`verificacao.md`, o olho) antes de ir para a pessoa. Falhou um item, refaz. |
| Recorte com fio claro em volta da mão (halo do fundo antigo). | Recortar com `recortar.mjs` (limpa a cor da borda) e conferir a borda ampliada no escuro e no claro (`recortar.mjs conferir`). |

### Capa e título

| O erro | A regra |
| --- | --- |
| Sombra mal feita: um contorno escuro em volta do recorte. | Sombra é **projetada** no fundo (a silhueta, desfocada e deslocada), nunca contorno em volta do assunto. |
| Título torto, sem alinhamento. | Título num **eixo** só. Texto de apoio alinhado a alguma coisa (a borda da palavra grande). |
| Muita informação na capa: textinhos, rabiscos, lápis, vidro. | Só o que a capa-base tem. No clássico: palavra grande, assunto, **uma** prova e o selo. O resto polui. |
| (clássico) Desfoque errado: tudo borrado, ou um corte seco entre nítido e borrado. | Desfoque **progressivo** nas pontas da palavra, crescendo aos poucos, com o centro nítido. |
| (clássico) Desfoque com letra dupla (uma cópia nítida e outra borrada cruzadas). | O desfoque cresce aos poucos, com brilho onde a palavra se desfaz. Nunca duas cópias cruzadas. |
| (clássico) O mascote da marca como assunto da capa ficou feio. | O assunto é quem a marca definiu (a pessoa ou o objeto da tese). O mascote vive no selo e no vocativo. |
| (clássico) Flare solto, sem sentido nenhum ali. | Luz só **com fonte**: luz de fundo em modo tela atrás do assunto. |
| (clássico) Capa "minimalista demais", sem vida. | No fim, meio-tom fraco (2 a 3%) e grão; e, se tiver motivo, um elemento voando desfocado na frente. No estilo da pessoa: a textura e os elementos que as referências têm, nada além. |
| Efeito de vidro translúcido ficou feio. | Nada de cartão de vidro para ler na capa. Bloco por cima da foto é **sólido** (material do iOS). O aviso fora de foco (`vidro: true`) é outra coisa: uma placa desfocada perto da lente, que não é para ler. |
| (clássico) Visual frio, cara de modelo pronto. | Misturar interface moderna (notificação no estilo iOS) com textura de impressão e foto humana: natural e humano. |
| (clássico) A letra de floreio ficou atrás da palavra. | O floreio vai **por cima** da palavra condensada, com sombra para se ler sobre a letra clara. |
| (clássico) A letra de floreio ficou cortada ou feia. | Fonte cursiva bonita, com folga em volta. **Teste a letra no contexto** antes de escolher: tem fonte linda que esconde a letra. |
| (clássico) O selo ficou largado num canto. | A **ponta do cursor** do selo fica na palavra que importa, como se estivesse apontando. Nunca no rosto. |
| (clássico) A notificação de um app com ícone genérico. | Notificação com o **ícone real** do app citado. |
| A capa ficou com a frase pela metade. | A capa se lê como **uma frase inteira**: linha de cima + palavra grande + linha de baixo. |
| Linha de apoio desalinhada, "sem sentido", fora do centro. | Linhas de apoio **alinhadas à palavra grande**, do jeito da capa-base (o modelo mede as letras e alinha). |
| O logo gigante no fundo: poluição. | Nada de símbolo gigante de fundo. Elemento atrás da pessoa só se contar a tese e não poluir. |
| (clássico, aprovado) "Luz de recorte, top. Desfoque na palavra, top." | O que foi aprovado também vira regra: manter a luz de recorte com fonte e o desfoque progressivo no título. |

### Assunto e foto

| O erro | A regra |
| --- | --- |
| O rosto gerado ficou diferente do real (olho, nariz, boca, testa). | Sempre **editar uma foto real** no modelo mais fiel. Nunca criar a pessoa do zero. |
| O olho saiu de outra cor; a testa ficou enorme. | Nunca descrever um traço que não está na foto (o reflexo da lente vira "olho verde"). Conferir testa, olhos e proporções lado a lado. |
| A geração inventou brinco e piercing a mais. | Listar os detalhes reais (piercing, óculos, pintas, marcas) no pedido e conferir **um por um**. |
| Pele com cara de cansada. E depois: suavizou demais e mudou o rosto. | Pele **sem espinha e sem mancha, com poros e textura**. Pedir isso no prompt; nada de realce automático de pele. |
| Recorte ruim: furos no cabelo, borda serrilhada, franja da cor do fundo antigo. | Gerar em **fundo liso e contrastante** (nunca cabelo escuro em fundo escuro). Recortar com `recortar.mjs` e conferir a borda ampliada. O filtro de recorte do modelo (`limpar: true`) fecha furos pequenos. |
| Cor, pose, expressão, roupa e ambiente escolhidos sem pensar. | **Ficha da capa** com o motivo de cada item, antes de gerar. |
| Texto escondido atrás do cabelo; floreio cortado pela cabeça. | Nenhum texto atrás do assunto. Se encostar, mova o assunto ou diminua a linha. |
| Braço cortado reto no meio do slide. | Quando o corpo é cortado pela imagem, a foto vai **até a borda** da janela. |

### Slides de dentro

| O erro | A regra |
| --- | --- |
| Um padrão chato, ocupando muito espaço, com pouca margem. | Um assunto e **uma prova** por slide, com a margem da ficha (no clássico, centralizado, 150 px de cada lado, fundos alternando com intenção). |
| Flares embaixo de cada card, que não se conectam de um card para o outro. | Sem efeito decorativo no miolo. O que liga os cards é o que as referências usam (nome no topo, número da página); no clássico, o **trilho**. |
| "5 camadas" quebrou em duas linhas. | A palavra em destaque do título **nunca quebra**. |
| Um diagrama de números (4, 3, 2, 1, 0) ficou confuso e jogado. | **Mostre a coisa real** (as camadas reais da capa, empilhadas com o mesmo espaço, o nome ao lado ligado por uma linha), sem números soltos. |

### Textura

| O erro | A regra |
| --- | --- |
| (clássico) Meio-tom com pontos espaçados; ruído fino. | Meio-tom com pontos **juntos** (a cada 4 px, também dentro das letras) e grão **graúdo**. |
| Textura forte demais. | De longe (a prévia pequena), a textura quase não se nota. De perto, existe. |

### Imagem e referência

| O erro | A regra |
| --- | --- |
| A imagem da capa foi escolhida de cabeça e precisou de explicação para fazer sentido. A peça foi refeita do zero. | **Referência antes da imagem.** Antes de escolher ou gerar, olhar um post da própria pessoa que foi bem e referências de fora parecidas com o estilo dela. A ficha da capa diz o que se tira de cada uma. Escolher a imagem errada é o erro mais caro. |
| A imagem era uma metáfora esperta, que ninguém entendia sem ler a legenda. | A imagem mostra o assunto do post sem precisar de explicação. |
| A referência foi copiada (o mesmo texto, a mesma foto). | Referência dá direção: a ideia, a luz, o enquadramento. O texto, a foto e a marca são da pessoa. |
| O título ganhou degradê e brilho que as referências não tinham. | O acabamento do título é o que a ficha mediu: chapado onde é chapado, degradê onde é degradê. Exatamente como a referência, sem inventar. |

### Profundidade, foco e luz

| O erro | A regra |
| --- | --- |
| Tudo no mesmo plano, cada coisa com um desfoque escolhido no olho. | Pensar a peça em **planos**: fundo, elemento de fundo, título, assunto, o que está perto da lente. Cada elemento tem uma distância (`z`), e o desfoque sai dela, com a mesma conta para todos. |
| Um objeto pequeno e desfocado na frente, que parecia sujeira. Ou um grande e nítido na frente, que parecia erro. | O que está perto da lente é **grande e desfocado**, e só um pedaço aparece. |
| Uma mancha clara e desfocada no fundo puxava o olho para longe do assunto. | O que está desfocado no fundo fica **mais escuro**. O claro vai para a frente. |
| Duas peças iguais e nítidas, uma com o dobro do tamanho da outra: uma parecia gigante. | No mesmo plano, tamanhos de verdade. Um nítido de cada coisa; as outras mudam de distância e desfocam. |
| Um aviso desfocado com a borda certinha por cima de um fundo nítido: cara de adesivo. | O que é desfocado **desfoca também o que está atrás dele**. O aviso fora de foco (`vidro: true`) some na borda e borra o fundo junto. |
| Um brilho geral por cima da peça, sem origem. | **Luz com fonte**: dá para dizer de onde vem. Poucas luzes, a principal atrás do assunto. Nunca brilho geral. |
| Sombra em quem estava no ar; duas sombras caindo para lados opostos. | Sombra só no que está perto de uma superfície, e todas para o lado oposto ao da luz. |
| A arte ganhou profundidade, luz e vinheta, e as referências eram chapadas. | A profundidade é a das referências. Se a ficha diz "um plano só, tudo nítido", a arte é assim. |

### Elementos

| O erro | A regra |
| --- | --- |
| Muitas coisinhas espalhadas pela peça. | **Elemento é complemento, não foco.** Nada de miudeza espalhada. Um elemento grande e bem colocado vale mais que dez pequenos. |
| A peça ficou vazia demais depois da limpeza. | Nem excesso nem falta: a quantidade é a das referências. Na dúvida, um por divisa. |
| A mesma peça repetida em fila. | Nada repetido igual. Se precisa de mais de uma, cada uma num tamanho, num giro e numa distância. |
| Um objeto solto que não tinha nada a ver com o assunto. | Cada elemento tem um motivo e um lugar que se diz em uma frase, e vem do mundo do post. |
| Um aviso de celular com texto para ler voando no meio do card. | Peça de interface com texto ou é uma prova nítida num lugar certo, ou é o aviso fora de foco. |

### Carrossel infinito

| O erro | A regra |
| --- | --- |
| O braço que atravessava a divisa acabava num corte reto no meio do card vizinho. | O que atravessa a divisa **chega até o fim**: sai pela borda do slide ou o recorte é mais comprido (`recortar.mjs esticar`). Nenhum corte reto à vista. |
| Só uma lasca do objeto aparecia num dos cards. | O que atravessa aparece **o bastante dos dois lados**. |
| A emenda tinha um degrau de cor entre dois cards. | Fundo liso e a mesma vinheta em todos os cards. Abrir a `larga.png` e olhar cada divisa com zoom. |
| O card do meio não se entendia sozinho. | Cada card funciona sozinho. A continuidade é um extra para quem arrasta. |

### Texto

| O erro | A regra |
| --- | --- |
| Título colado no alto e nas laterais. | As margens são as do estilo, medidas nas referências, em cima e dos lados. |
| Uma palavra sozinha na última linha do título. | A última linha nunca fica com uma palavra só. Muda a quebra, a largura ou o tamanho. |
| Um elemento tapou o meio de uma frase. | O que está por cima pode cobrir o **fim** de um texto, se ainda der para entender. Nunca o começo nem a palavra que carrega o sentido. |

### Processo

| O erro | A regra |
| --- | --- |
| A peça foi mostrada com um texto fora da margem e uma emenda aparecendo. | Antes de mostrar: os **mapas** e a **conferência com zero erro** (`exportar.mjs --mapas`, `conferir.mjs`), e a capa ao lado da referência. |
| A mesma correção foi feita duas vezes em peças diferentes. | A correção da pessoa vira lição na Parte 2 deste arquivo, na hora, com as palavras dela. |
| Efeito primeiro, ordem depois. | **Regra das 5 etapas**: mínimo bem feito, revisa, efeitos onde faz sentido, revisa, textura. |
| Elemento ou efeito sem propósito. | "Nada sem intenção, nada sem propósito." Cada efeito com o motivo dito em voz alta. Sem motivo, sai. |
| Achar que está bom sem olhar de perto. | **Conferir com zoom** em cada etapa: cabelo, mãos, óculos, bordas, títulos, textura. |
| Esquecer de olhar o todo. | Depois de cada etapa: **ver se não poluiu**, e ler a prévia em sequência. |
| Texto difícil de entender, fora do jeito da pessoa falar. | Conteúdo sempre claro, no jeito dela. Se faltar exemplo, leia mais posts dela antes de escrever. |
| Pose nova inventada a partir de outra foto. | Se a tese pede uma pose que não existe nas fotos reais, peça uma foto nessa pose. Mudança pequena (mão, olhar) pode, com conferência dobrada. |

## Parte 2. Lições desta marca

Cada correção ou aprovação de Chagas_catolico entra aqui, na hora, com as palavras da pessoa. Depois a regra vale para a peça atual e para todas as próximas.

| Data | O que a pessoa disse | A regra que fica |
| --- | --- | --- |
| | | |

### 03/12/2026: "Não está igual eu ensinei" (post erros-foto-missa)
- A 1ª versão era só tipografia no papel. As 3 referências de Chagas_catolico SEMPRE têm um objeto grande recortado (cachorro, TV em meio-tom, teclas) atravessando a base da palavra. Regra: **capa sem objeto não está no estilo**. Sem foto, desenhar o objeto do tema e passar no meio-tom (`design/imagens/camera-meio-tom.png` é o exemplo).
- Seguir a estrutura da capa-base (ref 02) ao pé da letra: frase serifada em cima com palavra itálica azul, palavra condensada azul em 2 linhas terminando em ",,", @ em serifa itálica azul com contorno branco girado, fecho "VOCÊ PRECISA SABER DISSO." em letra de gibi com contorno branco (não em caixa preta).
- Não misturar enfeites de referências diferentes na mesma capa (as pílulas da ref 01 saíram).

## 2026-12-03: identidade fixa e só as fotos dele
- Existe um manual fixo (estilo/visual.md, ref 13). Todo post usa as mesmas fontes, cores, elementos e tratamento.
  O assunto nunca muda a identidade.
- Foto: só a que ele mandou. Nunca buscar, gerar, trocar, completar ou acrescentar. Faltou foto ou texto: pedir antes.
- Não acrescentar texto que ele não pediu.

## 2026-12-03: "usa as fotos que eu mandei"
- As imagens que ele manda junto com o texto SÃO as fotos do post. Não pedir outras: usar cada uma como base, sem
  alterar, só trocando o texto original pelo texto dele, com as fontes iguais às da imagem.
