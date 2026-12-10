# 09. Magnific e a sua foto com o rosto idêntico

## Para você

Esta receita é para quem **já assina o Magnific**. Você vai ligar o Magnific ao Claude (um "conector") e o Claude passa a gerar, editar e recortar imagens na sua conta. O principal: **a sua foto nas capas, num estilo criativo, com o rosto idêntico ao seu**. Rosto quase igual fica estranho: olho, nariz, boca e testa precisam bater. Por isso o método é sempre editar uma foto real sua, nunca criar você do zero. Cada imagem gasta créditos do seu plano: o Claude avisa o custo antes. Leva uns 20 minutos.

Tenha à mão **5 fotos reais suas**, nítidas: de frente, de três quartos, sorrindo, de meio corpo e na pose que você mais usa.

## Para o Claude

Você vai conectar o Magnific, montar a ficha de identidade da pessoa, gerar uma foto dela para uma capa com o rosto idêntico, conferir lado a lado, recortar e conferir com zoom, e ensinar tudo isso à skill `design-alto-padrao`.

Regras desta receita:

- Os cliques no app do Claude e no site do Magnific são **da pessoa**. Explique um passo por vez, com o nome do botão, e espere "feito".
- **Créditos:** antes de cada geração ou recorte, diga o custo (use a ferramenta de simular custo do conector, se existir; ela não cobra) e pergunte "pode?". No fim, diga quanto gastou.
- Fotos da pessoa são pessoais: ficam em `design/referencias/eu/` e no Magnific dela. Só servem para as peças dela.
- Nunca use o rosto de outra pessoa como assunto.
- **Nunca use realce automático de pele** (ferramenta de "skin enhancer"): alisa demais e muda o rosto.
- Pergunte uma coisa por vez. Grave tudo em arquivos.

### Passo 1. Conectar o Magnific

Primeiro confira se as ferramentas do Magnific já estão disponíveis para você (por exemplo, uma ferramenta de listar os modelos de imagem do Magnific). Se estiverem, pule para o passo 2.

Se não, guie a pessoa, um passo por vez:

1. Na barra lateral do app do Claude, clique em **Personalização** (em inglês, *Customize*) e depois em **Conectores** (*Connectors*).
2. Clique no **+** ao lado de Conectores para abrir a lista de conectores e procure **Magnific**.
3. Clique no Magnific e em **Conectar** (*Connect*). Entre na conta do Magnific e permita o acesso. Quem lê e aceita a tela de permissão é a pessoa.
4. Se o Magnific não aparecer na lista: **+** > **Adicionar conector personalizado** (*Add custom connector*), nome "Magnific", endereço `https://mcp.magnific.com`, **Adicionar** (*Add*), e depois **Conectar**.
5. Depois de conectar, diga: "Abra uma sessão nova (botão **Criar**) com a pasta do projeto e arraste o `09-magnific.md` de novo. Numa sessão nova eu já enxergo o Magnific." O Claude só enxerga um conector novo numa sessão nova.
6. Nessa sessão nova, no **+** da caixa de mensagem, em **Conectores**, a pessoa confere se o Magnific está ligado.

Para confirmar, liste os modelos de imagem do Magnific (não gasta crédito) e procure o **Google Nano Banana Pro**. Atenção à armadilha de nome: o "Nano Banana 2" é outro modelo, mais simples. Quando este kit foi escrito, o identificador do Nano Banana Pro no Magnific era `imagen-nano-banana-2` (e o do Nano Banana 2 era `imagen-nano-banana-2-flash`). Confira na lista e use o nome que aparecer como **Nano Banana Pro**.

### Passo 2. As fotos reais

1. Se as fotos já estão em `design/referencias/eu/` (a receita 07 pode ter pedido), use as mesmas. Se não, crie a pasta se faltar, abra para a pessoa (Windows: `start "" "design\referencias\eu"`; Mac: `open design/referencias/eu`) e diga: "Arraste as 5 fotos para dentro dessa pasta e me diga **pronto**." Se as fotos estão no celular, sugira passar para o computador por e-mail ou pelo Google Fotos (pelo WhatsApp, mandar como documento, para não perder a nitidez). Com o "pronto", olhe cada foto e dê nomes claros: `01-frente.jpg`, `02-tres-quartos.jpg`, `03-sorriso.jpg`, `04-meio-corpo.jpg`, `05-pose.jpg` (se a foto vier em outro formato, mantenha a extensão original e troque só o nome).
2. Pergunte se pode criar no Magnific uma pasta (projeto) "Fotos de referência" e subir as 5 fotos lá. Com o ok, suba (o conector tem ferramenta para enviar arquivo do computador) e anote o identificador de cada uma.
3. Para cada foto, escreva para que ela serve (rosto de frente: apoio de identidade em toda geração; sorriso: chamada e convite; meio corpo com roupa social: autoridade; casual: bastidor).

Selfie de espelho é espelhada: o lado esquerdo da pessoa aparece do lado esquerdo da imagem. Anote isso para conferir brinco, piercing e cabelo do lado certo.

### Passo 3. A ficha de identidade

Olhe as 5 fotos com atenção e escreva a lista do que **tem que bater 100%**:

- formato do rosto; olhos (formato); nariz; boca e sorriso (dentes, se aparecem); testa (tamanho real); queixo e maxilar;
- cabelo (cor, comprimento, volume, linha do cabelo); barba ou não; sobrancelhas;
- óculos (formato, cor e espessura do aro) ou sem óculos;
- brincos, piercings (quantos, em qual orelha, em qual parte: lóbulo ou cartilagem de cima), tatuagens visíveis;
- pintas, sinais e marcas que ficam;
- tom de pele.

Depois pergunte, numa mensagem só:

> Confere a sua ficha? E duas perguntas: de que cor são os seus olhos de verdade? (a luz e o reflexo da lente enganam nas fotos) E tem algum detalhe que as fotos não mostram bem (piercing, brinco, cicatriz) ou algo que você não quer que apareça (espinha, mancha)?

Corrija a ficha com as respostas. Grave em `.claude/skills/design-alto-padrao/SKILL.md`, na seção **Foto da pessoa** (no lugar do texto que está lá): a ficha, a tabela das fotos reais (arquivo, identificador no Magnific, para que serve) e as regras dos passos 4 a 6 em resumo.

### Passo 4. Como gerar (o método)

Primeiro a ficha da capa (`references/capa-intencional.md` da skill): cor, pose, expressão, roupa, ambiente e luz. Mostre a ficha à pessoa. Depois:

1. **Edite uma foto real, não crie do zero.** A primeira referência é a foto real mais perto da pose da ficha; a de frente e mais uma entram só para segurar o rosto. Criar do zero aumentou a testa e trocou o rosto.
2. **Modelo:** Nano Banana Pro (o mais fiel). 4:5, 2K, 2 variações.
3. **Fundo e luz:** os das referências da pessoa (a ficha de estilo). Para recortar, estúdio liso e contrastante com o cabelo e a roupa. Nunca cabelo escuro em fundo escuro: o recorte sai serrilhado e furado. Luz de recorte vinda de trás só se as referências têm.
4. **Pele:** sem espinha e sem mancha, **com poros e textura**. Peça isso no texto. Nada de pele de plástico, nada de realce automático.
5. **Não descreva traço que não está na foto.** Escrever "green eyes" porque o reflexo parecia verde deu olho verde. Descreva só o que a ficha confirmou.
6. **Pose nova:** se a tese pede uma pose que não existe nas fotos, peça à pessoa uma foto nessa pose (selfie serve). Mudar muito a pose a partir de outra foto muda o rosto. Mudança pequena (mão, olhar) pode, com conferência dobrada.
7. **Custo:** simule e diga antes (quando este kit foi escrito, o Nano Banana Pro em 2K custava 75 créditos por imagem no Magnific e o recorte, 3 créditos; confira na simulação). Pergunte "pode?".

O pedido base (em inglês, que os geradores seguem melhor; troque o que está entre colchetes pela ficha):

```
Edit the first reference photo. Keep the person exactly as they are in it: identical face shape, eyes, nose, mouth, [smile, teeth,] jaw, forehead size, hairline, hair, [glasses,] [beard,] moles, expression, head angle and pose. Do not change any facial proportion. Eyes are [real eye color]. [Real details, e.g.: Exactly one small piercing in the upper cartilage of the left ear and no earring on the earlobe.] The other reference photos are the same person, use them only to keep the face faithful. Skin: clear and healthy, remove only pimples, acne marks, redness and blotchy spots; keep the natural pores and skin texture, no airbrushing, no plastic look. Hair neat and tidy, no flyaway strands. Change the setting and the light: replace the [original setting] with a seamless plain [theme color] studio backdrop that fades to [darker shade] at the edges, a [warm] rim light from behind outlining the hair, ears and shoulders, and a soft flattering key light on the face. Clean sharp edges around the hair and body against the backdrop. Cinematic color grade. Keep the [clothes and the object in the hand]. Add empty backdrop space above the head. No text.
```

Não ponha no pedido: "ultra high contrast", "crisp skin texture" (marcam a pele e deixam cara de cansada), nem traços que a ficha não confirmou.

### Passo 5. Conferir lado a lado (antes de montar)

1. Baixe as imagens geradas para `design/imagens/`.
2. Ponha lado a lado com a foto real de frente, na mesma altura:
   ```
   node ferramentas/exportar.mjs lado-a-lado design/referencias/eu/01-frente.jpg design/imagens/<gerada-1>.png design/imagens/<gerada-2>.png
   ```
   (sai em `design/conferir/lado-a-lado.png`; leia o arquivo).
3. Confira item por item da ficha: olho, nariz, boca, testa, queixo; cor dos olhos; cabelo, barba, sobrancelhas; óculos; brincos e piercings (nem a mais, nem a menos, no lado certo); pintas; pele com poros, sem espinha e sem mancha; pose, expressão e roupa da ficha.
4. Escolha a **mais fiel**, não a mais bonita.
5. Falhou um item: gere de novo ajustando o pedido (com "pode?" e o custo), ou peça a foto certa à pessoa. Na dúvida sobre o rosto, **mostre à pessoa antes de montar**.

### Passo 6. Recorte

1. Recorte de graça no computador (o padrão): baixe a imagem escolhida para `design/imagens/<nome>.png` e rode `node ferramentas/recortar.mjs design/imagens/<nome>.png design/imagens/<nome>-recorte.png` (a primeira vez instala, com "pode?": veja `references/recorte.md` da skill de design). Ou, se a pessoa preferir, com o ok (custo do recorte), use a ferramenta de remover fundo do Magnific e baixe o PNG sem fundo para `design/imagens/<nome>-recorte.png`.
2. Confira a borda antes de montar: `node ferramentas/recortar.mjs conferir design/imagens/<nome>-recorte.png --fundo "<cor do fundo da arte>"` (sem halo, sem furo, sem sobra do fundo).
3. Ponha na capa (no conteúdo, `assunto: { arq: '<nome>-recorte.png', x, y, w }`) e exporte a etapa 1.
4. **Confira com zoom** a borda inteira, já na arte: `node ferramentas/exportar.mjs <slug> --zoom 1,<x>,<y>,500,400 --etapa 1` no cabelo, nas orelhas, nos ombros, nas mãos e nos óculos. Procure furos no cabelo (onde a luz de recorte estava), serrilhado, franja da cor do fundo antigo, contorno claro.
5. Furinhos no cabelo: `limpar: true` no assunto (o filtro do modelo fecha furos pequenos; se o cabelo da pessoa não for escuro, troque a cor de preenchimento do filtro, `flood-color` em `design/modelo/modelo.html`, pela cor do cabelo dela). Buraco grande: gere de novo com o cabelo mais arrumado.
6. A foto precisa chegar até a borda da janela quando o corpo é cortado pela imagem (nada de braço cortado reto no meio do slide).

### Passo 7. A capa de teste com a foto

Monte a capa (ou refaça a da arte de teste da receita 07) com a foto, no estilo da ficha (a capa-base), pela regra das 5 etapas da skill e com a capa ao lado das referências. Mostre à pessoa e pergunte o que ela mudaria. Toda correção vira lição em `references/licoes.md` ("Lições desta marca"), principalmente as do rosto ("meu olho é castanho", "não tenho brinco", "suavizou demais").

### Passo 8. Contar para a skill

1. Em `.claude/skills/design-alto-padrao/SKILL.md`, na tabela "A marca", troque o texto da linha "Gerador de imagem" por: "Magnific (conector), Nano Banana Pro para a foto da pessoa" e o da linha "Recorte" pelo caminho que ela escolheu (o grátis no computador ou o do Magnific). O app vai pedir licença para gravar na pasta `.claude`: avise antes e peça para a pessoa escolher a opção desta sessão.
2. Pergunte:
   > Na tarefa automática das 13h, posso gastar créditos do Magnific quando a capa pedir a sua foto? (ex.: "não", ou "sim, no máximo 2 imagens por dia")
3. Grave a resposta na linha "No automático, pode gerar imagem paga?" e no item "Imagem paga" do "Modo automático" da skill.
4. No `CLAUDE.md`, na seção `## Design`, acrescente: "Foto da pessoa: Magnific (Nano Banana Pro), editando foto real de design/referencias/eu/; conferir lado a lado e com zoom; avisar créditos antes." E marque no "Andamento das receitas": `- [x] 09 magnific (AAAA-MM-DD)`.

### Resumo

- O Magnific conectado e testado.
- As 5 fotos reais em `design/referencias/eu/` (e no Magnific).
- A ficha de identidade na skill.
- Uma foto sua, conferida lado a lado, recortada e conferida com zoom, numa capa de teste.
- Os créditos gastos nesta receita.

## O que fazer agora

Vá para o **`10-rotina.md`**: o dia inteiro no automático (radar às 7h, posts às 8h, arte às 13h).
