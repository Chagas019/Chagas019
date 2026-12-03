# A regra das 5 etapas

Arte com cara de amadora quase sempre nasce do contrário: efeito primeiro, ordem depois. Brilho, desfoque e textura escondem um título torto por um segundo; no feed, o olho percebe. Por isso a ordem é fixa e vale para toda peça, até para a correção de uma peça pronta:

1. **Mínimo bem feito primeiro.** Organiza tudo e finaliza sem efeito, sem ruído, sem meio-tom.
2. **Revisa** a diagramação, a intenção do fundo e a intenção de cada elemento.
3. Ficou bom? **Efeitos onde fazem sentido.** Nunca aleatório.
4. **Revisa** se algum efeito ficou sem sentido. Tira.
5. Ficou bom? **Ruído, meio-tom e contraste.**

Se a etapa 1 não está boa, nenhum efeito salva. Efeito não conserta diagramação.

## O que é base, efeito e textura no modelo

| Tipo | No estilo da pessoa (editorial) | No estilo clássico | Entra na |
| --- | --- | --- | --- |
| Base | fundo da ficha (liso, luz, foto inteira, véu), micro textos, frases de apoio, palavra grande com a fonte, o peso e o degradê da ficha, assunto recortado, marca tracejada, elementos da ficha, as imagens do `panorama` e da `travessia` (nítidas e sem sombra, só para acertar o lugar) | fundo na cor do tema, textos, palavra grande, floreio, assunto, recorte limpo da foto, notificação, bloco sólido, selo, janela, trilho, sombra leve dos títulos | etapa 1 |
| Efeito | sombra suave do recorte; o desfoque pela distância (`z`), a sombra dos elementos, o aviso fora de foco, a bola e o ponto de luz, a vinheta, os cantos desfocados, a anotação à mão | luz de fundo, brilho do título, desfoque progressivo do título, desfoque no assunto (perto da câmera), sombra projetada, halo, elemento voando na frente | etapa 3 |
| Textura | grão e meio-tom, na força da ficha (0 = sem) | meio-tom por cima de tudo, pontinhos dentro das letras, grão de filme | etapa 5 |

O modelo esconde sozinho o que não é da etapa: `--etapa 1` mostra só a base, `--etapa 3` mostra base e efeitos, sem `--etapa` sai tudo.

## Etapa 1. O mínimo bem feito

```
node ferramentas/exportar.mjs <slug> --etapa 1
```

1. Abra **cada slide inteiro** (não só a capa) e leia como quem nunca viu.
2. Marque a lista "Etapa 1" de `verificacao.md`.
3. Amplie as áreas de risco com `--zoom ... --etapa 1`: a palavra grande, onde o assunto cruza a palavra, as frases de apoio, os micro textos, a borda do recorte (no clássico, também o floreio e o selo).
4. Leia a prévia (`conferir/previa-etapa-1.png`): a sequência conta a história? Os fundos alternam com intenção?
5. Peça com planos ou carrossel infinito: é aqui que se acerta **o lugar e o tamanho** de cada elemento, com tudo nítido. No carrossel infinito, abra a `conferir/larga-etapa-1.png` e confira cada divisa: o que atravessa aparece o bastante dos dois lados e nenhum corte reto de recorte fica à vista (`carrossel-infinito.md`).
6. Rode o mapa de margens (`node ferramentas/exportar.mjs <slug> --mapas margens,construcao`) e abra `conferir/mapas/margens.jpg`: nenhuma distância em vermelho.

## Etapa 2. Revisão da diagramação

Pergunte, slide por slide:

- **Eixo:** o título está num eixo só? O texto de apoio está alinhado a alguma coisa (a borda da palavra grande, o centro)? Nada torto, nada solto.
- **Leitura:** a capa se lê como uma frase só, de cima para baixo? Cada slide de dentro se entende na primeira leitura?
- **Hierarquia:** o que se lê primeiro, segundo e terceiro? Se dois elementos brigam pelo primeiro lugar, um diminui.
- **Intenção do fundo:** por que este fundo? É um dos da ficha? A sequência fecha onde a capa abriu?
- **Ao lado das referências, com medida:** rode `node ferramentas/teste-de-estilo.mjs posts/<slug>/conferir/etapa-1/01.png estilo/referencias --saida posts/<slug>/conferir/etapa-1` e leia a folha e a lista; depois marque a parte do olho da lista "Lado a lado" de `verificacao.md`. Nesta etapa a pergunta é de estrutura e tipografia: a letra, o peso, o tamanho, a posição de cada texto, o objeto atravessando. Item "longe" de título, tom, fundo ou margem se conserta aqui.
- **Intenção de cada elemento:** cubra o elemento com o dedo (ou tire do conteúdo e exporte de novo). Fez falta? Se não fez, sai.
- **Margem e respiro:** nada importante colado na borda; miolo com margem larga. As margens são as do estilo, em cima e dos lados.
- **Nada escondido:** nenhum texto atrás do assunto, nenhuma letra cortada, nenhum floreio cortado. O que passa por cima cobre, no máximo, o fim de um texto que ainda se entende.
- **Última linha:** nenhum título e nenhuma frase com uma palavra sozinha na última linha.
- **Planos:** cada elemento está no plano que o comentário do conteúdo diz? O que vai ficar perto da lente é grande e cortado pela borda? O que vai ficar longe é pequeno? (`profundidade.md`)
- **Quantidade de elementos:** a da ficha. Nem a mais, nem a menos.

Conserte e exporte a etapa 1 de novo até passar. Ideia nova de capa: mostre a etapa 1 à pessoa antes de seguir.

## Etapa 3. Efeitos onde fazem sentido

```
node ferramentas/exportar.mjs <slug> --etapa 3
```

Para cada efeito que você ligar (`luz`, `foco`, `voando`, sombra, `z`, `vidro`, `halo`, `vinheta`, `cantos`, `anotacoes`), escreva no comentário do conteúdo o motivo dele. O primeiro motivo é sempre "a ficha tem":

- Luz: **de onde vem?** A luz de fundo é a fonte da luz de recorte do assunto.
- Desfoque: **o que está perto ou longe da câmera?** A ponta da palavra, a mão, o celular, o elemento que passa na frente. Com `z`, a distância já dá o desfoque: confira se o número de cada elemento conta a mesma história que o tamanho dele.
- Elemento desfocado na frente: **o que está atrás dele borra junto?** (o aviso fora de foco)
- Vinheta, cantos, anotação: **a folha das referências mediu isso?**
- Brilho: **onde a luz bate?**
- Elemento voando: **o que ele conta da tese?**
- Sombra: **onde está o chão ou a parede?** Sombra é projetada, nunca contorno.

Os detalhes de cada efeito, quando usar e quando não usar: `efeitos.md`.

## Etapa 4. Revisão dos efeitos

1. Diga o motivo de cada efeito em voz alta (escreva na resposta). Sem motivo, sai.
2. Compare etapa 1 e etapa 3 lado a lado:
   ```
   node ferramentas/exportar.mjs lado-a-lado posts/<slug>/conferir/etapa-1/01.png posts/<slug>/conferir/etapa-3/01.png
   ```
   O efeito melhorou a leitura e a profundidade, ou só enfeitou?
3. Marque a lista "Etapa 3" de `verificacao.md`. Efeito que se repete em todo slide sem ligar um card ao outro, sai.
4. Pergunta final: **poluiu?** Se a resposta demora, poluiu.

## Etapa 5. Textura e contraste (a final)

```
node ferramentas/exportar.mjs <slug>
```

- A textura da ficha: o grão e o meio-tom na força que as referências mostram (no clássico, meio-tom de 3% com pontos juntos e grão graúdo).
- Amplie a 200% (`--zoom`): a textura existe, mas não suja a leitura nem o rosto.
- Olhe a prévia pequena (como no feed): de longe, a textura quase não se nota. Se dá para notar de longe, passou do ponto: baixe `--ed-grao` ou `--ed-meio-tom` no `estilo.css` (no clássico, `--meio-tom`, `--grao-claro` ou `--grao-escuro` no começo do `modelo.css`).
- **A capa final ao lado das referências** (o teste de estilo com a capa final, `posts/<slug>/conferir/teste-de-estilo.jpg`, e `posts/<slug>/conferir/capa-x-referencias.png`): a lista "Lado a lado" de novo, agora com textura e sombra.
- Marque a lista "Final" de `verificacao.md`.

## Antes de mostrar: mapas e conferência

Com a peça final exportada, e antes de qualquer pessoa ver:

```
node ferramentas/exportar.mjs <slug> --mapas     os mapas em posts/<slug>/conferir/mapas/
node ferramentas/conferir.mjs <slug>             a conferência: o relatório em posts/<slug>/conferir/conferencia.md
```

1. Abra os mapas e responda a pergunta de cada um (`verificacao.md`, "Mapas e conferência").
2. A conferência mede o que o olho deixa passar: margem, texto pequeno, texto coberto, contraste, imagem ampliada demais, lasca de elemento na borda de um card, emenda do carrossel infinito, fonte que não carregou. **Só mostre a peça com zero erro.** Cada aviso se conserta ou se explica com a ficha na mão.
3. Erro de lugar, tamanho ou margem: volte à etapa 1. Erro de foco, sombra ou luz: etapa 3. Depois de consertar, exporte e confira de novo.
4. No carrossel infinito, abra a `conferir/larga.png` com zoom em cada divisa.
5. Por último, **a capa ao lado da referência** (o teste de estilo e a lista "Lado a lado").

## Quando voltar uma etapa

- A pessoa corrigiu algo de lugar, tamanho, alinhamento ou leitura: **volte à etapa 1**, conserte ali e refaça as etapas. Não remende com efeito.
- A pessoa corrigiu um efeito: volte à etapa 3.
- A pessoa corrigiu a textura: só a etapa 5.

Na correção, exporte só o que mudou (`--so 1,4`), mas releia a prévia inteira no fim: uma mudança num slide pode quebrar a sequência.
