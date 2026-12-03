# Ler as referências: a ficha de estilo da pessoa

O estilo é **da pessoa** e sai das referências dela (os prints que ela mandou, os posts dela que funcionaram, as capas que ela ama). Não é o estilo de quem escreveu este kit. O modelo de arte é só a ferramenta que reproduz o que você mediu aqui.

A meta não é "parecido". É: **alguém que segue esses perfis olha a capa e diz que é do mesmo perfil.** Para isso você mede cada detalhe, como um designer que vai refazer a peça do zero, e escreve tudo numa ficha. Leva tempo. Vale cada minuto: a ficha errada estraga todas as artes que vêm depois.

A leitura tem duas metades, e as duas são obrigatórias: **a medida** (o que a ferramenta mede sozinha: cores, margens, onde está nítido, os planos, a luz, a vinheta, o grão) e **o olho** (o que só você vê: que letra é, o que cada plano é, quantos elementos, se o carrossel continua de um card para o outro). Medida sem olho vira número solto. Olho sem medida vira chute.

## Quando usar

- Na receita 03 (meu estilo), parte do visual: a primeira leitura.
- Na receita 07 (design), se `estilo/visual.md` ainda não tem a seção "A ficha em código".
- Quando a ficha é de uma versão antiga do kit e não tem a seção "Profundidade, luz e acabamento": faça só o Passo 0, a tabela "O acabamento do título" do item 1.1 e os itens 1.4 a 1.11 (as cores do 1.9 já estão na ficha), e **acrescente no fim** as seções "Profundidade, luz e acabamento" e "A profundidade em código". Não apague nem refaça o que a pessoa já confirmou.
- Quando a pessoa mandar referências novas ou disser "isso não parece comigo".

## O que você precisa

- As referências em `estilo/referencias/`: **de 5 a 8 capas, de um estilo só, em print de boa resolução** (o roteiro do que pedir está logo abaixo, em "O que pedir à pessoa"). Com 3 ou 4 dá para começar, mas avise que a ficha fica mais fraca. Menos de 3: peça mais. Se vierem de outro perfil, são referência de estilo, nunca para copiar texto, foto ou marca.
- **Pelo menos um carrossel inteiro** de uma das referências (todos os cards, na ordem). Só a capa não mostra se o carrossel é uma cena contínua nem como é o último card. Peça: "me manda os prints de todos os cards de um carrossel que você ama, na ordem". Salve em `estilo/referencias/carrossel-<nome>/` (`01.png`, `02.png`...). Se a pessoa não tiver, siga sem e marque os campos "Continuidade" e "A chamada" como "não deu para ver: só tenho capas".
- As ferramentas, no terminal, na pasta do projeto:

| Ferramenta | O que faz | O que precisa (peça "pode?" antes de instalar) |
| --- | --- | --- |
| `ferramentas/ler-referencia.mjs` | A folha de medida de cada referência | `npm install onnxruntime-node sharp`. Para os planos, também o modelo de profundidade (99 MB, uma vez só): `node ferramentas/profundidade.mjs --baixar` |
| `ferramentas/exportar.mjs grade`, `cores`, `fontes`, `lado-a-lado` | A grade de 100 em 100 px, o conta-gotas, o teste de fonte, as imagens lado a lado | `npm install puppeteer` |

A pessoa não quer baixar o modelo de profundidade? Tudo funciona sem ele: rode com `--sem-planos` e leia os planos só no olho (escreva na ficha "planos lidos no olho, sem medida").

O `ler-referencia.mjs` precisa do `ler-texto.mjs` ao lado dele, em `ferramentas/` (é o que acha o texto e mede a letra). Sem ele, a folha sai sem a parte "Texto": copie do kit.

## O que pedir à pessoa (o roteiro das referências)

A referência ruim é a causa número um de "não parece comigo". Antes de medir qualquer coisa, peça assim (com estas palavras, pode ajustar o exemplo ao nicho dela):

> Agora me manda as suas referências. É delas que sai toda a sua arte, então capricha:
> - **De 5 a 8 capas** que você queria que fossem suas: suas que deram certo, ou de outros perfis.
> - **1 carrossel inteiro** que você ama: todos os cards, na ordem.
> - **De um estilo só.** Se você ama dois jeitos bem diferentes (um escuro e chique, outro colorido e divertido), escolha um agora. Misturando, a arte sai com a cara de nenhum dos dois.
> - **Print limpo, nunca foto da tela.** Abra o post no celular, sem zoom, e tire o print (ou salve a imagem). Nada menor que 1080 px de largura: print de print, imagem que passou pelo WhatsApp e foto da tela de outro aparelho apagam o grão e a letra fina.
> - **Não mande:** capa de Reels, post só de texto (se o seu estilo não é esse), capa com marca d'água ou com a tela do Instagram por cima (curtidas, legenda, botões), e arte que você acha bonita mas não postaria.
>
> Pode arrastar as imagens aqui. (ex.: "6 capas de um perfil de confeitaria que eu amo e o carrossel do bolo de pote")

Salve as capas em `estilo/referencias/` (`01-....png`, `02-....png`) e o carrossel em `estilo/referencias/carrossel-<nome>/` (`01.png`, `02.png`...). Link de post: abra no Chrome (se conectado), tire o print da capa e salve.

### Conferir antes de medir (você, antes de seguir)

Rode o Passo 0 e, com a folha de cada uma na mão, confira cada referência:

| Conferir | Como ver | Se falhar |
| --- | --- | --- |
| Tamanho | A folha avisa "A referência é pequena" (menos de 1080 px de largura) | Peça o print do post aberto no celular. Se não tiver outro, siga, mas escreva na ficha "grão, micro texto e desfoque leve: medida fraca nesta referência" |
| Print limpo | Olhe a imagem: reflexo, moiré (ondinhas), cantos do aparelho, imagem torta = foto da tela | Peça o print. Foto da tela não entra na conta das cores nem do grão |
| Sem a tela do Instagram | Barra de curtidas, legenda, botões, a moldura do Reels | Recorte só a arte (se der sem perder nada) ou peça outra |
| Sem marca d'água | Logo de banco de imagem ou de outro app por cima | Peça outra: a marca d'água vira "elemento" na ficha |
| Um estilo só | Compare as folhas: metade clara e metade escura, ou paletas que não se cruzam, ou letras de classes opostas (serifa fina num grupo, letra grossa arredondada no outro) | Pergunte qual dos dois ela quer, mostrando os dois grupos (ex.: "As 01, 02 e 05 são escuras com serifa fina; a 03 e a 04 são claras e coloridas. Qual desses dois jeitos você quer agora?"). As do outro jeito saem da pasta (para `estilo/referencias/fora/`) |
| É capa | Reels, post só de texto (se o estilo dela não é esse), story | Peça uma capa no lugar |

**Se uma referência atrapalha, diga qual e por quê, e peça outra. Não siga em silêncio.** Exemplo:

> A 03 é foto da tela do computador (dá para ver o reflexo): a letra fina e o grão somem nela. Consegue me mandar o print dela, do post aberto no celular? Se não tiver, eu sigo, mas uso a 03 só para a composição.

Com menos de 3 referências boas no fim, não faça a ficha: peça mais. Sem referência nenhuma, siga a parte "Se ela não tiver nenhuma referência" da receita 03.

## Passo 0. A folha de cada referência (a medida vem antes do olho)

```
node ferramentas/ler-referencia.mjs estilo/referencias --saida estilo/medidas
node ferramentas/ler-referencia.mjs estilo/referencias/carrossel-<nome> --saida estilo/medidas/carrossel-<nome>
```

Para cada imagem saem dois arquivos em `estilo/medidas/`: `<nome>-folha.jpg` (para olhar) e `<nome>.json` (os números). Leia a folha de cada referência (você enxerga imagens). Nela:

| Parte da folha | O que mostra | Vai para qual campo da ficha |
| --- | --- | --- |
| A referência com a grade de 10 em 10% e a caixa rosa | A caixa que contém o texto e o assunto, e a distância dela até cada borda, em px (na largura de 1080) e em % | Composição (as margens) |
| As caixas de texto (azul, amarela, lilás) e as linhas "Texto", "Título", "Apoio" e "Micro textos" | Onde há texto, sem ler as palavras: a **margem do texto** (a que vale quando a foto vai até a borda), a altura da letra do título (px e % da largura), quantas linhas, onde ele fica, o alinhamento, e a letra dele (peso, contraste do traço, itálico, caixa alta, cor, degradê); o apoio (e se tem faixa ou caixa atrás); os micro textos e onde ficam | Palavra grande, frase de apoio, micro textos, hierarquia, composição. **Confira cada caixa**: se ela está em cima de algo que não é texto (dedos, unhas, um tecido), ignore aquela medida |
| NITIDEZ | Cada bloco da imagem pintado: nítido, quase nítido, desfocado ou liso | Foco e desfoque |
| PROFUNDIDADE | A imagem em cinza: claro é perto, escuro é longe. O número é o plano | Planos e profundidade |
| PALETA | As 6 cores que mais ocupam, a cor de fundo e a de destaque | Cores |
| As frases embaixo | Tom, nitidez, vinheta, luz (o lado mais claro e se há um ponto de luz forte), grão, margens e planos | Luz; Vinheta e textura; e as outras |

**Onde a folha engana** (ela mesma avisa na linha "atenção"; confira no olho):

- Cor lisa e degradê suave saem como "liso", não como desfocado. Letra nítida por cima de foto desfocada conta como nítida: para saber do fundo, olhe os blocos sem letra.
- Com grão forte, só o desfoque grande aparece. Print de tela e JPG muito comprimido apagam o grão fino: a folha diz "sem grão" e a peça original tinha.
- A luz é "o lado mais claro". Um título claro em cima também puxa. Veja junto a parte "no fundo liso".
- Se a foto vai até a borda, a caixa rosa pega a foto. Use a **margem do texto** (a linha "Texto"). Se o texto saiu como "não medi", meça na grade.
- O texto é achado pela forma, não lido. Letra fina com degradê que some no fundo, cursiva bem solta e texto por cima de textura podem ficar de fora (a folha avisa quando o maior texto achado é pequeno: aí a palavra grande ficou de fora; meça na grade). Uma fileira de dedos ou de unhas pode virar uma caixa amarela: ignore.
- "Não medi" na letra do título (peso, contraste do traço, caixa) quer dizer que a letra está por cima de foto ou ligada (cursiva): leia no olho e teste a fonte (Passo 3).
- A cor de destaque nunca é tom de pele: a cor da mão numa foto não é a cor da marca. A folha avisa a cor de pele que pulou.
- A nitidez e o foco dos planos são contados sem os blocos de texto (a letra nítida não faz a foto de trás parecer nítida). Os blocos com texto aparecem apagados no mapa.
- Em arte chapada (só texto e formas sobre cor lisa) os planos não querem dizer nada. Escreva "arte chapada: um plano só".
- Referência pequena (menos de 1080 px de largura) é medida do tamanho que é.

Para medir um ponto exato (a cor de uma letra, o tamanho de um texto), continuam valendo:

```
node ferramentas/exportar.mjs grade estilo/referencias/*.png --saida estilo/medidas
        cada referência com 1080 px de largura e uma grade a cada 100 px: mede margem, tamanho e posição
node ferramentas/exportar.mjs cores estilo/referencias/<ref>.png --saida estilo/medidas/cores-<ref>.png [--pontos "x,y x,y"]
        as cores que mais aparecem (hex e %) e a cor exata nos pontos que você escolher (o conta-gotas)
node ferramentas/exportar.mjs fontes "<palavra da ref>" --ref estilo/referencias/<ref>.png --caixa x,y,l,a --fontes "A|B|C" [--italico] [--peso 400] [--caixa-alta] [--ajustes "'opsz' 30"] [--espaco -0.03em] --saida estilo/medidas/fontes-<nome>.png
        o trecho da referência em cima e a mesma palavra em cada fonte do Google Fonts embaixo
```

Não chute medida que dá para medir.

## Passo 1. Olhar cada referência inteira, devagar

Abra cada imagem, a folha e a grade dela. Antes de anotar, descreva em voz alta (na resposta) o caminho do olho: o que se vê primeiro, segundo e terceiro. Depois preencha a ficha da referência (modelo no fim deste arquivo), item por item. Nenhum item fica em branco: se não tem, escreva "não tem". "Não tem" é uma informação tão importante quanto "tem": é ela que impede você de pôr na arte o que a pessoa não usa.

### 1.1 Tipografia (para cada texto da peça: palavra grande, frase de apoio, micro textos, rótulos, assinatura)

| O que medir | Como |
| --- | --- |
| Classe da letra | Didone (serifa fina de contraste alto, como Bodoni), serifa clássica (Garamond), serifa grossa ou egípcia, grotesca (sem serifa neutra, como Inter), geométrica (redonda e larga, como Montserrat), humanista, condensada (alta e estreita, como Anton), arredondada, script (de mão, cursiva), mono (máquina de escrever), display (decorativa). |
| Peso | Fina (100 a 300), normal (400), média (500 a 600), negrito (700), pesada (800 a 900). Compare a grossura do traço com a altura da letra. |
| Caixa | Como escrito, CAIXA ALTA, caixa baixa, ou mista (uma palavra em caixa alta). |
| Itálico | Sim ou não. Itálico de verdade (as letras mudam de forma, o "a" vira de um andar) ou só inclinado. |
| Contraste | A diferença entre o traço grosso e o fino: alto (fios quase somem), médio, baixo (traço igual). |
| Largura | Estreita, normal, larga. |
| Espaço entre as letras | Junto (negativo), normal, aberto, muito aberto (L A I S, nome espaçado). Estime em em: -0.04em, 0, 0.2em, 0.5em. |
| Tamanho | Na grade: a altura das maiúsculas em px e a largura da palavra. Escreva a largura como fração do slide ("a palavra ocupa 65% da largura"). |
| Cor | Medida com `cores --pontos` em cima da letra (um ponto no começo e um no fim, se tiver degradê). |
| Alinhamento | Centro, esquerda, direita; alinhado a quê (ao centro do slide, à borda da palavra grande, à margem). |
| Fonte equivalente | Ver o Passo 3. |

**O acabamento do título** (amplie o título da referência e responda cada linha; é um campo próprio da ficha):

| Pergunta | Respostas possíveis |
| --- | --- |
| A cor é chapada ou muda? | Chapada (uma cor só); degradê (de que cor para que cor, em que direção, onde começa); duas palavras em cores diferentes. |
| As pontas são nítidas? | Todas nítidas; uma ponta se desfaz (qual, quanto); a palavra inteira um pouco fora de foco. |
| Tem contorno? | Não; só contorno (letra vazada); contorno e preenchimento. |
| Tem sombra? | Não; sombra suave embaixo; sombra dura deslocada (para que lado, de que cor). |
| Tem textura na letra? | Não; grão; foto dentro da letra; falha de impressão. |
| Algo passa na frente dela? | Não; o objeto cobre a base de umas letras (quais). |
| As linhas têm a mesma largura? | Uma linha só; duas linhas do mesmo comprimento (em bloco); linhas de tamanhos diferentes. |

Escreva **exatamente o que a referência faz**. Se o título dela é uma cor chapada e nítida, a ficha diz "chapado, nítido, sem contorno, sem sombra", e a arte sai assim. Não acrescente degradê, brilho nem desfoque só para enfeitar: acabamento inventado é o jeito mais rápido de a arte deixar de parecer com a pessoa.

### 1.2 Hierarquia

- Quantos níveis de texto existem (ex.: 3: palavra grande, frase de apoio, micro textos)?
- O que se lê primeiro, segundo, terceiro?
- Onde fica cada nível, na grade (y de cima e de baixo).
- A capa se lê como uma frase? Qual ("Quais os malefícios de uma / Remoção incorreta")?
- Uma parte da frase de apoio em negrito ou em outra cor? Qual parte (a palavra que importa, o fim da pergunta)?

### 1.3 Composição

- **Foto:** foto inteira ocupando a capa, ou objeto recortado em fundo liso? Foto clara ou escura? Close ou aberta?
- **O objeto atravessa a palavra?** Passa na frente de quais letras, cobrindo quanto (só a base, metade, uma letra inteira)? Isso exige recorte (`recorte.md`).
- **Onde fica o assunto** na grade (x, y, quanto do slide ocupa) e onde ele é cortado pela borda.
- **Eixo:** tudo no centro, tudo à esquerda, ou misto (palavra no centro, apoio à direita).
- **Margens:** a distância do texto até cada borda, em px. Parta da caixa rosa da folha e confira na grade (se a foto vai até a borda, a caixa rosa não serve). A margem de cima é igual à dos lados, maior ou menor?
- **Respiro:** o espaço entre os textos (px) e quanto do slide fica vazio.

### 1.4 Planos e profundidade

Pense na referência como uma cena com camadas, da mais longe para a mais perto. Use a parte PROFUNDIDADE da folha (claro é perto) e o seu olho para dar nome a cada camada:

| Plano | O que procurar |
| --- | --- |
| O fundo | Cor lisa, degradê, foto, textura. |
| O elemento de fundo | Algo atrás do título: um objeto, uma forma, uma foto menor. Tem? Está nítido ou desfocado? Mais escuro que o resto? |
| O título | Fica atrás do assunto, na frente dele, ou os dois (o assunto cobre só a base)? |
| O assunto | A pessoa, a mão, o produto. É o plano nítido. |
| Perto da lente | Algo grande e desfocado num canto, passando entre a câmera e o assunto (uma folha, um objeto, um aviso). Tem? De que tamanho? |

Escreva: **quantos planos**, **o que fica em cada um** e **o que está perto da lente**. Arte chapada (texto sobre cor, tudo no mesmo plano): escreva "um plano só" e não invente profundidade na arte.

### 1.5 Foco e desfoque

Use a parte NITIDEZ da folha e o zoom.

- **O que é nítido?** (o assunto, o título, tudo)
- **O que é desfocado, e quanto?** Leve (ainda dá para ver o que é), médio (dá para adivinhar), forte (vira uma mancha de cor). Onde fica: no fundo, perto da lente, nas pontas do título, nos cantos.
- **O desfocado do fundo é mais escuro que o que está em foco?** (quase sempre é)
- **Algum elemento desfocado tem texto ou borda?** (um aviso, uma tela, um cartão fora de foco: note que a borda dele some e o que está atrás borra junto)
- Tudo nítido, sem desfoque nenhum? Escreva "tudo nítido". É um estilo, e a arte respeita.

### 1.6 Luz

Use a frase "Luz:" da folha e o olho.

- **De onde vem?** De cima, de um lado, de trás (contraluz), de frente (luz de estúdio, sem sombra).
- **Tem fonte visível?** Uma janela, um abajur, o sol, uma bola de luz atrás do assunto. Ou a luz é geral, sem origem aparente.
- **Ponto de luz:** um lugar bem mais claro que o resto (a folha diz se achou e onde).
- **Contraluz:** a borda do assunto acesa (um fio claro no cabelo, nos ombros, na borda do objeto), com a luz vindo de trás.
- **Para onde caem as sombras?** (têm de cair para o lado oposto ao da luz)
- Luz chapada, sem direção? Escreva "luz chapada, sem fonte". A arte não ganha luz que as referências não têm.

### 1.7 Elementos gráficos

Marque cada um que aparece, com posição, tamanho, cor e o que ele faz: micro textos nos cantos (o que dizem, quantas linhas, tamanho), nome ou @ espaçado, linha de cima e linha de baixo repetidas, molduras ou fios, quadrado tracejado (marca um detalhe? tem rótulo?), rótulos pequenos, faixa atrás do texto, monograma ou logo, assinatura, script por cima da palavra, palavra fantasma gigante no fundo, setas, estrelas, adesivos, etiquetas de preço, ícones, números grandes, rodapé com nome e registro (CRM, CNPJ), selo, cartão, janela, objetos soltos (flores, folhas, ferramentas do ofício).

Depois responda, para a peça inteira (é um campo próprio da ficha):

- **Quantos elementos por peça?** Conte só os que não são texto nem o assunto. Uma capa pode ter zero, um, três.
- **De que tipo?** Objetos de verdade (foto recortada), formas desenhadas, peças de interface (aviso, botão), enfeites de revista.
- **Onde ficam?** Nos cantos, na divisa entre dois cards, atrás do título, em volta do assunto.
- **Nítidos ou desfocados?** Quantos de cada.
- **O que eles têm a ver com o assunto?** (a flor num post de floricultura tem tudo a ver; uma estrela solta é enfeite)

### 1.8 Anotações e detalhes

- **Escrita à mão:** tem? Com que letra (caneta fina, pincel, giz), de que tamanho, de que cor, com que opacidade (forte ou quase apagada), reta ou inclinada?
- **Setas, círculos, sublinhados à mão:** tem? Apontam para o quê?
- **Micro textos soltos** (números de página, datas, coordenadas, palavras pequenas de enfeite): tem? Onde?
- Sem nada disso? Escreva "não tem". Anotação à mão só entra na arte de quem usa.

### 1.9 Cores (medidas, nunca de cabeça)

- Parta da PALETA da folha (as 6 cores que mais ocupam, o fundo e o destaque). Depois, `cores --pontos` nos lugares que importam: o fundo (em 2 ou 3 pontos: centro, canto), a palavra grande (começo e fim), a frase de apoio, o micro texto, o destaque.
- Para cada cor: o hex e o papel (fundo, luz do fundo, borda do fundo, palavra, fim do degradê, texto, micro texto, destaque).
- O fundo é liso, tem luz (mais claro no centro), degradê, foto ou textura?

### 1.10 Vinheta e textura

- **Vinheta:** as bordas são mais escuras que o centro? A frase "Vinheta:" da folha diz quanto. Leve, média, forte, ou não tem. De que cor é o escuro (preto, um marrom, a cor do fundo mais escura)?
- **Cantos desfocados:** os cantos perdem o foco? (olhe a NITIDEZ)
- **Textura:** grão (fino ou graúdo, forte ou leve), meio-tom (pontinhos), papel, ruído na foto, nada. Amplie: textura só se vê de perto. A frase "Grão:" da folha ajuda, mas print de tela apaga o grão fino.

### 1.11 Continuidade e a chamada (olhando o carrossel inteiro)

Abra os cards do carrossel que a pessoa mandou, na ordem, lado a lado (escreva o caminho de cada card, um por um): `node ferramentas/exportar.mjs lado-a-lado estilo/referencias/carrossel-<nome>/01.png estilo/referencias/carrossel-<nome>/02.png <os outros> --altura 700 --saida estilo/medidas/carrossel-<nome>.png`.

- **O carrossel é uma cena contínua?** O fundo ou um desenho continua de um card para o outro, como uma tela larga cortada em fatias? Ou cada card é separado dos outros?
- **Algo atravessa de um card para o outro?** Um objeto cortado pela borda que continua no card seguinte, uma linha, uma faixa. O quê, em quais divisas, e quanto aparece de cada lado?
- **O que liga os cards**, se nada atravessa: o nome no topo, o número da página, a mesma margem, a mesma cor.
- **Os fundos mudam** ao longo do carrossel (claro, escuro, foto)? Onde troca?
- **A chamada (o último card):** como é? Repete a estrutura da capa? Tem a palavra do "Comenta" grande? Tem foto, seta, o @? É mais simples ou tão forte quanto a capa?

Sem o carrossel inteiro, escreva "não deu para ver" e pergunte à pessoa no Passo 5.

### 1.12 O que NÃO aparece (a parte mais importante)

Escreva a lista do que nenhuma referência tem. É ela que impede a arte de sair com a cara de outro perfil. Confira item por item: janela arredondada, selo ou cursor com nome, cartões com sombra, caixas de texto, notificação de celular, palavra condensada em caixa alta, letra cursiva por cima, trilho embaixo, luz em volta do recorte (halo), elementos voando desfocados, aviso fora de foco, anotação à mão, degradê no título, desfoque nas pontas do título, vinheta, carrossel contínuo, emoji, setas, cores fortes, foto da pessoa, fundo escuro, fundo colorido. Tudo que está nessa lista fica **proibido** nas artes desta pessoa até ela pedir.

## Passo 2. O padrão comum

Com as fichas de todas as referências lado a lado (`node ferramentas/exportar.mjs lado-a-lado estilo/referencias/*.png --altura 700 --saida estilo/medidas/referencias.png`), escreva:

1. **O que se repete** (em pelo menos metade das referências): é a regra.
2. **O que varia**: são as opções (ex.: "fundo claro em 2, escuro em 3: os dois servem; o claro para dica, o escuro para tema premium").
3. **O que aparece numa só**: é um detalhe para usar com cuidado, nunca a regra.
4. **A capa-base:** escolha a referência (ou duas muito parecidas) que melhor resume o padrão e que dá para refazer com o que a pessoa tem (as fotos dela, sem foto, com objeto). A primeira arte vai reproduzir a **estrutura** dela com o conteúdo da pessoa. Escreva a estrutura de cima para baixo, com as medidas da grade:
   ```
   y 104   micro textos: tema (esq., 2 linhas), NOME ESPAÇADO (centro), serviço (dir., 2 linhas)
   y 280   frase de apoio, centro, Montserrat 300, uma parte em negrito
   y 330   palavra grande, didone itálica, 80% da largura, degradê escuro para cinza
   y 640   frase de apoio, alinhada à direita da palavra, 2 linhas
   y 300+  o objeto recortado atravessa a base da palavra, cortado pela borda de baixo
   ```
5. **Os planos da capa-base**, de trás para a frente, com o que está nítido e o que está desfocado:
   ```
   fundo        liso, quase branco, sem vinheta
   título       nítido, atrás do assunto
   assunto      a mão recortada, nítida, com sombra suave no fundo
   perto        não tem
   luz          chapada, sem fonte
   ```

## Passo 3. A fonte de cada texto, testada

Para cada papel (palavra grande, apoio, micro, e a letra à mão, se as referências têm anotação), escolha de 3 a 5 fontes do Google Fonts da mesma classe e teste com a ferramenta `fontes`, com um trecho real da referência:

1. Na grade, ache a caixa da palavra na referência (x, y, largura, altura, em px de 1080).
2. Rode `fontes` com a mesma palavra, o mesmo itálico e peso parecido.
3. Compare forma a forma: o "a" e o "g" (de um ou dois andares), a perna do "R", o "e", a largura, o contraste, a ponta das serifas, o peso. Escolha a mais igual, não a mais bonita.
4. Se nenhuma bater: teste o peso vizinho, o eixo da fonte (`--ajustes "'opsz' 30"`, `"'wdth' 80"`), o espaço entre as letras (`--espaco`). Fonte variável do Google Fonts tem eixos: use.
5. Se a pessoa tem a fonte da marca dela (um arquivo que ela comprou ou recebeu, com licença), use o arquivo dela: ponha em `design/modelo/fontes/` e declare com `@font-face` no começo do `design/modelo/estilo.css`. O kit não traz arquivo de fonte nenhum.

Pontos de partida por classe (sempre teste; não são a resposta):

| Classe | Fontes do Google Fonts para testar |
| --- | --- |
| Didone, contraste alto | Bodoni Moda (eixo opsz), Playfair Display, Libre Bodoni, DM Serif Display, Abril Fatface |
| Serifa clássica, fina | Cormorant Garamond, Cormorant, EB Garamond, Instrument Serif, Gloock |
| Serifa display elegante | Italiana, Marcellus, Cinzel, Forum, Bellefair |
| Geométrica | Montserrat, Poppins, Outfit, Urbanist, Lexend |
| Grotesca | Inter, Manrope, DM Sans, Plus Jakarta Sans, Figtree |
| Condensada pesada | Anton, Bebas Neue, Oswald, Archivo Narrow, League Gothic |
| Arredondada, divertida | Fredoka, Baloo 2, Nunito, Quicksand, Varela Round |
| Pesada e larga (display) | Archivo Black, Rubik (900), Bricolage Grotesque (800), Dela Gothic One, Paytone One |
| Script | Great Vibes, Pinyon Script, Allura, Parisienne, Alex Brush |
| Script casual / mão | Caveat, Homemade Apple, Reenie Beanie, Nothing You Could Do |
| Mono | JetBrains Mono, Space Mono, IBM Plex Mono, DM Mono |

Se o `fontes` avisar "não carregou" numa fonte que existe, quase sempre ela não tem o peso pedido (Varela Round, Patrick Hand e Gochi Hand só têm o peso 400): refaça o teste dessa fonte com `--peso 400`, ou tire-a da lista.

Guarde as folhas de teste em `estilo/medidas/`. Na ficha, escreva a escolhida e por quê ("Bodoni Moda itálico 400, opsz 30: mesmo contraste e mesma largura; Cormorant ficou mais largo e mais mole").

## Passo 4. Gravar a ficha em `estilo/visual.md`

Use o modelo abaixo. Duas seções viram código:

- **"A ficha em código"** vai para `design/modelo/estilo.css` na receita 07: escreva os valores já prontos, uma variável por linha, com a medida que justifica.
- **"A profundidade em código"** não vai para o `estilo.css`: ela é a cola que você usa em cada conteúdo (`design/modelo/conteudos/<slug>.js`). Escreva as opções do modelo já com os valores (os nomes estão em `design/modelo/LEIA.md`, parte "Carrossel infinito e profundidade"). O que as referências não têm fica escrito "não usar".

## Passo 5. Mostrar à pessoa e confirmar (uma pergunta por vez)

1. Mostre a folha das referências lado a lado e o resumo da ficha em 8 linhas (classe da letra, acabamento do título, cores, composição, profundidade e luz, elementos, o que não aparece, a capa-base). Pergunte:
   > Li as suas referências assim. É isso que você quer para as suas capas? (ex.: "sim", ou "sim, mas não gosto do fundo escuro")
2. Para cada dúvida que a medida não resolve, uma pergunta por vez, com exemplo. Exemplos:
   > As referências usam um fundo quase branco (#efefed). Você quer esse, ou puxado para o areia da sua marca (#F2E5D3)?
   > Três referências repetem os micro textos embaixo também. Quer em cima e embaixo, ou só em cima?
   > O nome espaçado no topo: o seu nome ("ANA LOURENÇO") ou o @?
   > No carrossel que você mandou, a mão começa num card e termina no outro, como uma imagem só cortada em fatias. Você quer os seus carrosséis assim, ou cada card separado? (ex.: "quero contínuo", "separado")
   > Duas referências têm um objeto grande e fora de foco num canto, bem perto da câmera. Quer isso nas suas capas ou prefere tudo nítido?
3. Se a pessoa tem cores ou fontes da marca que brigam com as referências, mostre as duas opções e deixe ela decidir. A decisão dela vale mais que a medida.
4. Grave cada resposta na ficha na hora (seção "Confirmado com a pessoa").

## Passo 6. Conferir a ficha antes de usar

- [ ] Cada referência tem a folha (`estilo/medidas/<nome>-folha.jpg`) e a ficha inteira, sem item em branco ("não tem" vale; em branco não).
- [ ] Cada cor tem hex medido (não estimado).
- [ ] Cada fonte foi testada lado a lado com a referência, e a folha está em `estilo/medidas/`.
- [ ] A capa-base está escolhida, com a estrutura de cima para baixo em px e os planos de trás para a frente.
- [ ] Os campos de profundidade estão preenchidos com o que a referência faz, sem enfeite a mais: planos, foco e desfoque, luz, vinheta e textura, acabamento do título, elementos (com a quantidade), continuidade, anotações, a chamada.
- [ ] A lista do que não aparece está completa.
- [ ] "A ficha em código" tem todas as variáveis do `estilo.css`, com valores. "A profundidade em código" tem cada opção com valor ou "não usar".
- [ ] A pessoa confirmou.

---

## Modelo da ficha (`estilo/visual.md`)

```markdown
# O visual de NOME

Base: N referências em `estilo/referencias/` (lidas e medidas em DD/MM/AAAA; folhas e medidas em `estilo/medidas/`), a entrevista e a leitura do Instagram.

## Em uma frase

[ex.: "Capa clara de revista de luxo: uma palavra enorme em serifa fina itálica que clareia no fim, uma mão recortada atravessando a palavra, micro textos nos cantos e nada mais."]

## A capa-base

Referência: `estilo/referencias/02-....png` (e 03, muito parecida). Por quê: [resume o padrão; dá para refazer com as fotos que a pessoa tem].

Estrutura, de cima para baixo (px do slide 1080 x 1350):
- y ...: ...

Planos, de trás para a frente:
- fundo: ...
- título: ...
- assunto: ...
- perto da lente: ... (ou "não tem")
- luz: ...

## Cada referência

### 01-....png (folha: `estilo/medidas/01-....-folha.jpg`)
| Item | O que tem |
| --- | --- |
| Caminho do olho | 1º ..., 2º ..., 3º ... |
| Palavra grande | classe, peso, caixa, itálico, contraste, largura, espaço, tamanho (altura das maiúsculas e % da largura), cor (hex), alinhamento |
| Acabamento do título | cor chapada ou degradê (de, para, direção); pontas nítidas ou desfocadas; contorno; sombra; textura; o que passa na frente; linhas em bloco ou não |
| Frase de apoio | idem, e a parte em negrito |
| Micro textos | onde, quantas linhas, tamanho, cor, o que dizem |
| Hierarquia | N níveis; a frase que a capa forma |
| Composição | foto inteira ou recorte; o objeto atravessa a palavra? onde; eixo; margens em px (esquerda, direita, cima, baixo); respiro |
| Planos e profundidade | quantos planos; o que fica em cada um; o que está perto da lente |
| Foco e desfoque | o que é nítido; o que é desfocado e quanto (leve, médio, forte); o desfocado do fundo é mais escuro? |
| Luz | de onde vem; tem fonte visível?; ponto de luz; contraluz; para onde caem as sombras |
| Vinheta e textura | bordas mais escuras? quanto e de que cor; cantos desfocados?; grão, meio-tom, papel |
| Elementos | quantos (fora texto e assunto); de que tipo; onde ficam; nítidos ou desfocados; o que têm a ver com o assunto |
| Anotações e detalhes | escrita à mão, setas, micro textos soltos: tem? com que letra, tamanho, cor e opacidade |
| Cores medidas | fundo #..., palavra #... → #..., texto #..., destaque #... |
| Não tem | ... |

(uma tabela por referência)

### O carrossel inteiro: carrossel-....  (folha: `estilo/medidas/carrossel-....png`)
| Item | O que tem |
| --- | --- |
| Continuidade | cena contínua ou cards separados; o que atravessa de um card para o outro, em quais divisas, quanto aparece de cada lado |
| O que liga os cards | nome no topo, número da página, a mesma margem... |
| Fundos ao longo do carrossel | um só; alterna (onde troca) |
| A chamada | como é o último card: estrutura, palavra grande, foto, seta, @ |

## O padrão comum

| Item | Regra (o que se repete) | Opções (o que varia) | Raro (usar com cuidado) |
| --- | --- | --- | --- |
| Palavra grande | | | |
| Acabamento do título | | | |
| Frase de apoio | | | |
| Micro textos | | | |
| Composição e margens | | | |
| Planos e profundidade | | | |
| Foco e desfoque | | | |
| Luz | | | |
| Vinheta e textura | | | |
| Elementos (quantos e onde) | | | |
| Anotações e detalhes | | | |
| Continuidade | | | |
| A chamada | | | |
| Cores | | | |

## Tipografia escolhida (testada lado a lado)

| Papel | Fonte do Google Fonts | Peso | Itálico | Caixa | Espaço | Ajustes | Por que esta | Teste |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Palavra grande | | | | | | | | `estilo/medidas/fontes-....png` |
| Frase de apoio | | | | | | | | |
| Micro textos | | | | | | | | |
| Letra à mão (só se as referências têm anotação) | | | | | | | | |

## Cores (medidas)

| Papel | Hex | Onde foi medida |
| --- | --- | --- |
| Fundo (centro, com luz) | | |
| Fundo (meio) | | |
| Fundo (borda) | | |
| Palavra (começo) | | |
| Palavra (fim do degradê) | | |
| Texto | | |
| Micro texto | | |

## Profundidade, luz e acabamento (o padrão das referências)

| Campo | O que as referências fazem |
| --- | --- |
| Planos e profundidade | [ex.: "3 planos: fundo liso, a palavra, a mão na frente da palavra. Nada perto da lente."] |
| Foco e desfoque | [ex.: "Tudo nítido." ou "Assunto nítido; fundo com desfoque médio e mais escuro; um objeto grande e bem desfocado num canto de baixo."] |
| Luz | [ex.: "Chapada, sem fonte." ou "Vem de trás, à direita: borda acesa no cabelo; uma bola de luz quente atrás do assunto."] |
| Vinheta e textura | [ex.: "Sem vinheta. Grão leve."] |
| Acabamento do título | [ex.: "Degradê do escuro para o cinza a partir do meio, pontas nítidas, sem contorno, sem sombra."] |
| Elementos | [ex.: "Um por capa: o quadrado tracejado com rótulo, nítido, em cima do detalhe do assunto."] |
| Continuidade | [ex.: "Cards separados; o nome no topo liga um ao outro." ou "Cena contínua: um objeto atravessa cada divisa."] |
| Anotações e detalhes | [ex.: "Não tem." ou "Um recado à mão por card, pequeno, em caneta fina, quase apagado."] |
| A chamada | [ex.: "A mesma estrutura da capa, com a palavra do Comenta no lugar da palavra grande."] |

## O que NÃO aparece (proibido nas artes até NOME pedir)

- ...

## A ficha em código (vai para `design/modelo/estilo.css`)

Fontes (`@import`): `family=...&family=...`

| Variável | Valor | De onde veio |
| --- | --- | --- |
| `--ed-fundo` | | |
| `--ed-fundo-luz` | | |
| `--ed-fundo-borda` | | |
| `--ed-fonte-palavra` | | |
| `--ed-palavra-peso` | | |
| `--ed-palavra-estilo` | | |
| `--ed-palavra-caixa` | | |
| `--ed-palavra-espaco` | | |
| `--ed-palavra-ajustes` | | |
| `--ed-palavra-cor` / `--ed-palavra-cor-2` / `--ed-palavra-degrade` | | |
| `--ed-palavra-sombra` / `--ed-contorno` | | |
| `--ed-fonte-texto` / `--ed-texto-peso` / `--ed-negrito-peso` / `--ed-texto-espaco` | | |
| `--ed-apoio-tam` / `--ed-apoio-altura` / `--ed-tinta` / `--ed-apoio-cor-2` | | |
| `--ed-micro-tam` / `--ed-micro-peso` / `--ed-micro-espaco` / `--ed-tinta-suave` | | |
| `--ed-nome-tam` / `--ed-nome-espaco` / `--ed-nome-caixa` | | |
| `--ed-margem-x` / `--ed-margem-y` | | |
| `--ed-marca-cor` / `--ed-marca-traco` | | |
| `--ed-fonte-titulo` / `--ed-titulo-estilo` / `--ed-titulo-tam` / `--ed-titulo-cor` (miolo) | | |
| `--ed-num-cor` / `--ed-divisor` (a lista do miolo) | | Se as referências só têm capas, o miolo não foi medido: escolha cores que contrastem com o fundo (a cor da palavra grande some quando é igual à do fundo, como a rosa no fundo rosa) e escreva "miolo deduzido" |
| `--ed-sombra` / `--ed-grao` / `--ed-grao-modo` / `--ed-meio-tom` | | |
| `--ed-fonte-anotacao` (só se as referências têm anotação à mão) | | |
| `--conf-elementos-max` / `--conf-titulo-bloco` / `--conf-margem-min` / `--conf-texto-min` (só se o estilo pede outro número na conferência; ex.: um elemento só por card = `--conf-elementos-max: 1`) | | |

(A lista completa, com o que cada uma faz, está no `design/modelo/estilo.css`.)

## A profundidade em código (a cola para o conteúdo de cada post)

| O que as referências fazem | Opção do modelo, com o valor | De onde veio |
| --- | --- | --- |
| Vinheta | [ex.: `vinheta: { forca: 0.2, de: 0.45, cor: '#7a5f4e', mistura: 'multiply' }` em todos os cards] ou "não usar" | |
| Cantos desfocados | [`cantos: { blur: 6, de: 0.6 }`] ou "não usar" | |
| Elemento de fundo (longe) | [`z: -0.7`, `luz: 0.9`, no `panorama`] ou "não usar" | |
| Elemento perto da lente | [`z: 0.8`, `acima: true`, na `travessia`, só um pedaço à vista] ou "não usar" | |
| Aviso fora de foco | [`{ vidro: true, ... }`] ou "não usar" | |
| Luz | [`{ halo: true, cor, borda, op }` atrás do assunto; `contorno: '#...'` no recorte] ou "não usar" | |
| Sombra do assunto | [`assunto.sombra`: suave, para baixo e para a direita] ou "não usar" | |
| Anotação à mão | [`anotacoes: [{ tam: 44, op: 0.6, rot: -5 }]`, uma por card, num vazio] ou "não usar" | |
| Carrossel contínuo | ["sim: `panorama` e `travessia`, um elemento por divisa" ou "não: cards separados"] | |
| Quantos elementos por peça | [número] | |
| A conferência, num post só (o que vale para todos vai em "A ficha em código") | [ex.: `conferencia: { palavraSangra: true }` se a palavra das referências sai pela borda] ou "padrão" | |

## Elementos do estilo clássico (janela, selo, cartões, trilho, notificação)

Desligados. [Ou: "ligado só X, porque a referência Y tem algo parecido: ..."]

## Confirmado com NOME

- DD/MM/AAAA: [o que a pessoa confirmou ou mudou, com as palavras dela]

## Três regras para a arte

1. ...
2. ...
3. ...

## Regras que vieram dos seus ajustes

(Começa vazia. Cada linha entra só com o ok de NOME, a partir de `node ferramentas/regras-do-editor.mjs <slug>` depois de um ajuste no Editor do carrossel.)
- DD/MM/AAAA: [ex.: Margem de cima do título: pelo menos 370 px (27,4% da altura). (do Editor, post ...; "gosto de mais respiro em cima")]
```
