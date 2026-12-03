# Recorte: tirar o fundo da foto (e conferir a borda)

Quando as referências têm o objeto **atravessando a palavra** (a mão na frente das letras, o frasco na frente do título), a foto precisa estar sem fundo: um PNG transparente. Sem recorte, a palavra fica toda atrás da foto ou toda na frente, e a profundidade some.

Antes de recortar, pergunte: as referências recortam? Se elas usam a **foto inteira** com o texto por cima, não recorte: use a foto inteira (`fundo: { foto }`). Se elas têm a foto inteira e o objeto passando na frente da palavra (a mão na frente do "Unhas"), use as duas: a foto inteira no fundo e o recorte da mesma foto por cima (`assunto: { arq, cobrir: true }`).

## Os caminhos, do grátis ao pago

| Caminho | Custo | Quando |
| --- | --- | --- |
| `ferramentas/recortar.mjs` (no computador) | Grátis. A foto não sai do computador. | O padrão. Funciona no Windows e no Mac, sem placa de vídeo. |
| Magnific (receita 09), ferramenta de remover fundo | Créditos do plano (uns 3 por imagem quando o kit foi escrito) | Quem já assina e quer o recorte junto da geração da imagem. |
| Paint do Windows 11 (botão de remover fundo, no grupo Imagem) ou Mac (Finder, botão direito > Ações Rápidas > Remover Fundo) | Grátis | Último recurso: a borda costuma sair pior. Confira com zoom. |

### Primeira vez com a ferramenta grátis

Diga à pessoa, com o "pode?":

> Para a mão passar na frente da palavra, eu preciso tirar o fundo da foto. Dá para fazer de graça, no seu computador, sem mandar a foto para lugar nenhum. Vou instalar dois programas pequenos (onnxruntime e sharp, licenças livres) e, na primeira foto, baixar o "cérebro" que acha o objeto (uns 930 MB, uma vez só). Pode?

Com o ok:

1. `npm install onnxruntime-node sharp` (no Windows, se der erro de scripts desabilitados, `npm.cmd install onnxruntime-node sharp`).
2. `node ferramentas/recortar.mjs --checar` (confere o que falta).
3. Computador com pouca memória (8 GB) ou muito lento: use `--leve` (modelo de uns 215 MB, um pouco menos preciso no cabelo).

### Recortar

```
node ferramentas/recortar.mjs design/imagens/<foto>.jpg design/imagens/<foto>-recorte.png
```

Leva de 20 a 60 segundos por foto no processador (uns 10 com `--leve`). Sai um PNG transparente do **mesmo tamanho** da foto, com a cor da borda limpa (sem a franja do fundo antigo). O original nunca é apagado.

Foto de celular em HEIC (iPhone): peça para a pessoa mandar em JPG, ou exportar como JPG antes.

## Os recortes que não usam o modelo (não baixam nada)

O recorte normal acha "o assunto" da foto. Em três casos ele não serve, e o `recortar.mjs` tem um comando próprio. Os três só precisam do `sharp` (que já veio no `npm install onnxruntime-node sharp`).

| O caso | O comando | Quando usar |
| --- | --- | --- |
| Um objeto com outra imagem dentro (um quadro com moldura, um cartaz, a tela de um celular), fotografado ou gerado sobre **fundo liso** | `node ferramentas/recortar.mjs fundo-liso <imagem> <saida.png>` | O recorte normal confunde: recorta a pessoa de dentro do quadro e fura o quadro. Este sai da borda da imagem e vai tirando o fundo até bater no objeto. O que está dentro do objeto nunca sai. |
| Um recorte com **várias peças soltas** (três flores, um jogo de talheres) | `node ferramentas/recortar.mjs separar <recorte.png> <pasta> <prefixo>` | Vira um PNG por peça (`<prefixo>-1.png`, `<prefixo>-2.png`...), na ordem de leitura. Assim cada peça ganha o seu lugar, o seu giro e a sua distância na arte. |
| Um braço, um caule ou uma haste que **acaba num corte reto** (a foto acabou ali) | `node ferramentas/recortar.mjs esticar <recorte.png> <saida.png> <px> <x> <y>` | Continua a peça para ela sair pela borda do slide em vez de terminar no ar. É o conserto do corte reto à vista no carrossel infinito (`carrossel-infinito.md`, regra 2). |

Detalhes de cada um:

- **`fundo-liso`** não serve para fundo de foto, com textura ou com degradê forte: aí é o recorte normal. Sobrou fundo em volta: `--tolerancia 30`. Comeu um pedaço do objeto: `--tolerancia 8`. O PNG sai cortado rente ao objeto.
- **`separar`** ignora sujeira pequena. Se uma peça pequena de verdade ficou de fora, diminua o `--minimo` (o padrão é 1500 pontos).
- **`esticar`** só trabalha no canto de **cima à direita** do recorte (para outro canto, vire a imagem antes e desvire depois). `<px>` é quanto a imagem cresce. `<x> <y>` é o ponto de onde o leque abre: o lugar onde as duas bordas do braço se encontrariam se você as continuasse para dentro do recorte. Braço que quase não alarga: um ponto bem longe, para baixo e para a esquerda (por exemplo `-3000` e a altura mais `3000`). A parte nova não tem detalhe: serve para o pedaço que fica fora do slide, na borda dele ou desfocado. Confira com zoom.

Depois de qualquer um dos três, confira a borda do mesmo jeito (a seção abaixo).

## Conferir a borda (sempre)

```
node ferramentas/recortar.mjs conferir design/imagens/<foto>-recorte.png --fundo "#<cor do fundo da arte>"
```

Sai `<foto>-recorte-conferir.png`: o recorte inteiro no escuro, no claro e na cor do fundo da arte, e as 3 partes da borda com mais detalhe ampliadas 3 vezes. Leia o arquivo e procure:

- **Halo:** um fio claro ou escuro em volta (cor do fundo antigo). No escuro aparece o halo claro; no claro, o escuro.
- **Furo:** pedaço do objeto que sumiu (entre dedos, no cabelo, num anel, na ponta da unha).
- **Sobra:** pedaço do fundo antigo que ficou (entre os dedos, embaixo do braço).
- **Serrilhado:** borda em degrau.
- **Ponta comida:** unha, dedo, fio de cabelo ou alça cortados.

Quer ampliar um lugar específico (a ponta da unha, um anel)? `--caixa x,y,largura,altura` em px da foto.

### Se falhou

| Problema | O que fazer |
| --- | --- |
| Halo fino | Rode de novo com `--encolher 4` (a borda entra mais um pouco). |
| Sobra do fundo entre os dedos | A foto tem fundo parecido com o objeto: peça uma foto com fundo liso e contrastante, ou use o Magnific. |
| Furo no objeto | Rode sem `--leve`. Se continuar, a foto não serve para recorte: use a foto inteira (sem atravessar a palavra). |
| Cabelo com furinhos | No conteúdo, `limpar: true` no assunto (o filtro do modelo fecha furos pequenos). |

Depois de montar a capa, confira de novo, agora na arte: `node ferramentas/exportar.mjs <slug> --zoom 1,<x>,<y>,480,360 --etapa 1` nos lugares onde o objeto encosta na palavra e na borda.

## Antes de recortar uma foto difícil: olhe os planos

Se você não sabe o que a foto tem na frente e no fundo, rode `node ferramentas/profundidade.mjs mapa <foto> --planos 3` (precisa do modelo de profundidade, 99 MB, uma vez só; peça "pode?"). O mapa mostra em claro o que está perto. Com os planos separados em PNG, dá para pôr a palavra **entre** o fundo e o assunto da mesma foto sem recortar na mão. E `node ferramentas/profundidade.mjs foco <foto> --ponto x,y` faz o desfoque de lente (o assunto nítido, o resto desfocado pela distância). O uso completo está em `profundidade.md`, parte 8.

## Gerar ou pedir a foto já pensando no recorte

- **Um elemento por imagem**, inteiro dentro do quadro, sem texto. Vários objetos numa foto só: recorte e depois `separar`.
- **Fundo liso e contrastante com o objeto:** claro para objeto escuro, escuro para objeto claro. Objeto com outra imagem dentro (quadro, tela): fundo liso de uma cor só, para o `fundo-liso`.
- **A peça que vai atravessar uma divisa precisa de comprimento.** Peça a foto com o braço, o caule ou o cabo indo até a borda da imagem, para o corte reto ficar fora do slide.
