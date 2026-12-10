# Como corrigir o design do Claude

O Claude não adivinha o seu gosto: ele aprende com as suas correções. Uma correção boa conserta a peça de hoje **e vira regra para todas as próximas**. Uma correção vaga ("não gostei, melhora") faz o Claude chutar, e o chute pode piorar.

Isto vale para a arte e também para o texto.

## As 6 regras de uma boa correção

### 1. Mande um print com o problema marcado
O Claude enxerga imagens. Um círculo vermelho em volta do problema vale mais que um parágrafo.

Não sabe onde está a arte? Peça ao Claude: **"abre a arte para mim"**. Com ela na tela, tire o print:

- **Windows:** aperte `Windows + Shift + S`, selecione a área, clique no aviso que aparece no canto de baixo da tela, desenhe com a caneta em volta do problema, copie (`Ctrl + C`) e cole na conversa (`Ctrl + V`).
- **Mac:** aperte `Cmd + Shift + 4`, selecione a área, clique na miniatura que aparece no canto, use a caneta de marcação e clique em Concluído (ou OK). A imagem vai para a Mesa (a área de trabalho): arraste de lá para a conversa.

### 2. Diga o que está errado e por quê
O "porquê" é o que vira regra.

- Fraco: "o título está estranho".
- Bom: "o título está torto: a frase de cima não está alinhada com a palavra grande. Eu gosto de tudo alinhado numa borda."

### 3. Mande uma referência quando tiver
Uma capa que você admira, com o detalhe que você quer: "quero a letra como nesta capa: fina, itálica e clareando no fim". Diga **o que** olhar na referência; senão o Claude pode copiar a coisa errada.

Se a arte inteira "não parece com você", diga exatamente isso: **"não parece comigo; olha as minhas referências de novo"**. O Claude refaz a ficha de estilo (a letra, as cores, o lugar de cada texto) em vez de remendar a capa.

### 4. Poucos problemas por vez
Cinco correções numa mensagem fazem o Claude acertar três e esquecer duas. Mande duas ou três, veja o resultado, mande as próximas. Se tiver uma lista maior, numere e peça: "duas ou três por vez, me mostra depois de cada rodada".

### 5. Se o problema é de lugar, peça "volte à etapa 1"
Alinhamento, tamanho, margem, ordem, leitura: isso se resolve sem efeito. Peça para ele voltar à etapa 1 (sem efeito nenhum), consertar ali e refazer as etapas. Remendo com efeito em cima de diagramação ruim nunca fica bom.

### 6. Peça zoom quando desconfiar de um detalhe
"Me mostra ampliado o cabelo do lado esquerdo", "amplia o título". O Claude gera um recorte ampliado e confere de perto. Detalhe que você nota ampliado, o seguidor nota no celular.

## Frases prontas

| Situação | O que escrever |
| --- | --- |
| Algo desalinhado | "Isso está desalinhado (print). Alinhe à borda da palavra grande." |
| Poluição | "Tem coisa demais na capa. Tire tudo o que não conta a tese e me mostre." |
| Efeito sem sentido | "Esse efeito não tem motivo (print). Me diz de onde vem essa luz; se não vem de lugar nenhum, tira." |
| Texto escondido | "Tem texto atrás da pessoa (print). Nenhum texto pode ficar atrás do assunto." |
| Problema de diagramação | "Volte à etapa 1 e conserte o alinhamento antes de qualquer efeito." |
| Desconfiança de um detalhe | "Me mostra ampliado [o cabelo / as mãos / o título]." |
| Rosto diferente | "Meu rosto não está igual (print). [O olho / a testa / o nariz] está diferente. Gere de novo a partir da foto real e compare lado a lado." |
| Detalhe inventado | "Eu não tenho [brinco / piercing / pinta] aí. Anote na minha ficha e gere de novo." |
| Pele | "A pele ficou [cansada / de plástico]. Quero sem espinha e sem mancha, mas com poros." |
| Não sabe dizer o que é | "Algo está estranho aqui (print), não sei dizer o quê. Me dá 3 hipóteses do que pode ser." |
| Quer outra ideia de capa | "A ideia da capa não está boa. Me mostra a ficha de 2 ideias diferentes antes de gerar." |
| Gostou muito | "Isso ficou ótimo: [o quê]. Grave como regra." |

## Exemplos: ruim x bom

| Ruim | Bom |
| --- | --- |
| "Não gostei." | "A capa tem coisa demais: o logo no fundo e os rabiscos. Tira os dois." |
| "Melhora o título." | "O 'C' devia ir por cima da palavra, não atrás." |
| "Muda tudo, ficou feio, a cor tá ruim, a foto tá estranha, o texto tá grande." | "Uma coisa por vez. Primeiro: o fundo amarelo não combina com o tema, que é sério. Testa o escuro." |
| "Deixa mais bonito." | "Ficou minimalista demais. Põe uma textura bem fraca e um elemento desfocado na frente, com motivo." |

## Toda correção vira lição

Depois de cada correção, o Claude escreve na skill de design (`.claude/skills/design-alto-padrao/references/licoes.md`, na parte "Lições desta marca"): a data, o que você disse e a regra que fica. Na próxima arte, ele já segue.

Para garantir, você pode pedir: **"grave isso como lição"**. E para conferir o que ele aprendeu: **"me mostra as lições desta marca"**.

Se uma correção nova contradiz uma antiga (ex.: primeiro "suaviza a pele", depois "suavizou demais"), diga as duas pontas: "nem cansada, nem de plástico". A regra boa fica no meio, e o Claude anota a antiga como substituída.

## Se o Claude insistir no erro

1. Peça para ele ler as lições desta marca em voz alta (escrever na conversa) e dizer qual delas está sendo quebrada.
2. Mande o print de novo, com a regra escrita do lado.
3. Peça "volte à etapa 1".
4. Se a conversa ficou longa demais, abra uma sessão nova (botão **Criar**): as lições estão gravadas na skill, nada se perde.
5. Ele esqueceu uma correção de ontem? Ela ficou só na conversa. Repita a correção e peça: **"grave isso como lição"**.
