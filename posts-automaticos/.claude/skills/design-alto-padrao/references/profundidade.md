# Profundidade, foco, luz e elementos

Isto é **técnica**: vale para qualquer estilo. A ficha de Chagas_catolico (`estilo/visual.md`, seção "Profundidade, luz e acabamento") diz **se** ela usa cada coisa e **quanto**. Este arquivo diz **como fazer direito** o que a ficha manda.

Se a ficha diz "um plano só, tudo nítido, luz chapada", a arte é assim: leia só as partes 6 (elementos) e 9 (conferir) e não ponha profundidade nenhuma. Profundidade que as referências não têm é tão errada quanto uma fonte que elas não têm.

Os nomes das opções (`z`, `panorama`, `travessia`, `vidro`, `halo`...) são os do modelo: a lista completa está em `design/modelo/LEIA.md`, parte "Carrossel infinito e profundidade". Elas funcionam num post de um card só e num carrossel.

## 1. Pense a peça em planos, antes de montar

Uma peça com profundidade é uma cena com camadas, da mais longe para a mais perto. Escreva os planos da peça no comentário do conteúdo **antes** de posicionar qualquer coisa:

| Plano | O que mora nele | No modelo | Como aparece |
| --- | --- | --- | --- |
| 0. Fundo | A cor, a foto inteira, a vinheta | `fundo`, `vinheta` | Como a ficha manda |
| 1. Elemento de fundo | O que está longe, atrás do título | `panorama` com `z` negativo (ou `elementos` com `camada: 'atras'`) | Pequeno, desfocado, um pouco mais escuro |
| 2. Título | A palavra grande | `palavra` | Com o acabamento da ficha |
| 3. Assunto | A pessoa, a mão, o produto | `assunto`, ou `travessia` com `z: 0` | Nítido, no tamanho de verdade |
| 4. Perto da lente | O que passa entre a câmera e o assunto | `travessia` com `z` de 0.6 a 0.9 e `acima: true` | Grande, bem desfocado, só um pedaço à vista |
| Luz | A fonte de luz e o que ela acende | `halo`, `luz`, `contorno` | Com origem que se explica |

Exemplo de comentário no conteúdo:

```
// PLANOS (ficha: "assunto nítido, um objeto longe e um perto da lente, luz de trás à direita")
// 0 fundo liso da ficha, com a vinheta da ficha
// 1 a tesoura pequena no canto de cima (panorama, z -0.7, luz 0.9): o ofício dela, longe
// 2 a palavra "Franja", acabamento da ficha
// 3 a mão com o pente (travessia, z 0): o assunto, nítido, cruza a base da palavra
// 4 uma mecha de cabelo no canto de baixo (travessia, z 0.8, acima): perto da lente, fora de foco
// luz: bola de luz atrás da mão, do lado direito (panorama); sombras caem para a esquerda
```

Nem toda peça tem os cinco planos. Use os que a capa-base tem.

## 2. A distância manda no foco e no tamanho

Todo elemento da cena tem uma distância (`z`), e o desfoque sai dela com a mesma conta para todos. Não invente um desfoque para cada coisa.

| `z` | Onde está | Desfoque | Tamanho |
| --- | --- | --- | --- |
| -1 a -0.3 | No fundo, longe | Leve a médio (até 10 px) | Pequeno |
| 0 | O plano do foco (o do texto e do assunto) | Nítido | O tamanho de verdade |
| 0.3 a 0.6 | Entre o assunto e a lente | De 5 a 14 px | Maior |
| 0.7 a 1 | Colado na lente | De 20 a 30 px | Enorme, só um pedaço aparece |

As regras de ofício:

- **Perto da lente é grande e desfocado.** Quem está colado na câmera ocupa muito do quadro e aparece cortado pela borda. Pequeno e desfocado na frente parece sujeira. Grande e nítido na frente parece erro e rouba o lugar do assunto.
- **Longe é pequeno, desfocado e mais escuro.** Ponha `luz` abaixo de 1 (0.85 a 0.9) no que está no fundo. Uma mancha clara e desfocada lá atrás puxa o olho para longe do assunto. O claro vem para a frente.
- **No plano do foco, tamanho de verdade.** Dois objetos nítidos no mesmo plano têm tamanhos que fazem sentido um com o outro. Duas flores iguais e nítidas, uma com o dobro da outra, e uma delas vira gigante. Ou ficam do mesmo tamanho, ou uma muda de `z` (e desfoca).
- **Um nítido de cada coisa.** Se há três folhas, uma está em foco e as outras, em distâncias diferentes, desfocam.
- **O que se lê fica nítido.** Texto para ler e rosto nunca desfocam.
- `blur` na mão (no lugar da conta do `z`) só para copiar um desfoque que você mediu na referência.

## 3. O que é desfocado desfoca o que está atrás dele

Numa foto de verdade, um objeto fora de foco na frente não tem borda nítida, e o que fica atrás dele também borra. Um aviso, uma placa ou um cartão desfocado com a borda certinha por cima de um fundo nítido parece adesivo.

Para isso existe o **aviso fora de foco**: `{ vidro: true, x, y, w, h, titulo, texto, icone, tom }` na `travessia`. É uma placa perto da lente, inteira fora de foco: a borda some, o conteúdo fica borrado (dá para adivinhar o que é, não é para ler) e o que está atrás dela borra junto.

- **Quando:** só se as referências têm peças de interface (um aviso de celular, um botão, uma tela) ou a ficha pede. Ele conta uma coisa do post (o horário confirmado, a venda, a mensagem) sem virar mais um texto para ler.
- **Onde:** com a ponta por cima de algo que tenha o que desfocar (uma caixa, uma foto, o fim de um texto). Em cima de fundo liso, o desfoque do fundo não aparece e ele vira uma mancha.
- **No carrossel infinito:** inteiro dentro de um card, encostado na divisa. O desfoque do fundo não continua de um card para o outro.
- **O que ele não é:** um cartão de vidro com texto para ler por cima da foto. Isso continua proibido (`efeitos.md`). Se o texto precisa ser lido, a caixa é sólida e nítida.

## 4. Luz com fonte

Antes de ligar qualquer luz, escreva em uma frase **de onde ela vem** (a ficha diz, no campo "Luz"). A mesma resposta vale para todos os cards.

- **A bola de luz** (`{ halo: true, x, y, d, cor, borda, op }`) é a fonte: fica atrás do assunto, do lado de onde a luz vem. A cor do centro é mais clara, a de fora é a do fundo.
- **O ponto de luz** (`{ luz: true, x, y, r }`) é um brilho pequeno e forte. Poucos. Cada um no lugar de uma coisa que brilha de verdade (um reflexo, uma lâmpada).
- **A luz de contorno** (`contorno: '#cor'` no elemento) é o fio aceso na borda de quem está em contraluz. Só faz sentido com uma fonte de luz atrás dele.
- **Atrás ou na frente:** a luz atrás de um elemento vai no `panorama`. Na `travessia`, ela acende o que está embaixo dela.
- **Em fundo claro** a luz em modo `screen` some. Use `mistura: 'overlay'` (acende a cor e deixa o preto e o branco como estão) ou `'normal'`.
- **Sombra:** não tem por padrão, e é de propósito. Só ganha sombra (`sombra: true`) o que está perto de uma superfície: o objeto pousado no fundo, a mão em cima de um cartão. O que voa no ar ou sai pela borda fica sem. Toda sombra cai para o lado oposto ao da luz, e todas para o mesmo lado.
- **Quem entra pelo escuro escurece:** `escurece: { de: 'baixo', forca }` põe uma sombra em degradê no próprio elemento, do lado de onde ele vem.
- **Proibido em qualquer estilo:** brilho geral por cima de tudo, clarão num canto sem fonte, bolinhas de luz soltas. Luz sem origem parece colagem.

## 5. Vinheta e cantos

- **Vinheta** (`vinheta: { forca, de, cor, mistura }` no slide): só se a ficha diz que as referências têm, na força que a folha mediu. Ela escurece o fundo e o panorama para as bordas e não mexe no texto. Em fundo claro, uma cor quente com `mistura: 'multiply'` (preto puro suja). No carrossel infinito, a mesma vinheta em todos os cards.
- **Cantos desfocados** (`cantos: { blur, de }`): o fundo, a palavra e o assunto perdem o foco do meio para fora. Só se as referências têm.

## 6. Elementos são complemento, não o foco

O elemento (a flor, a ferramenta, o objeto solto, a forma) existe para dar vida e contexto ao assunto. Ele nunca disputa com o título nem com o assunto.

- **A quantidade é a das referências.** O campo "Elementos" da ficha diz quantos por peça. Não passe disso e não fique abaixo. Sem número na ficha: num carrossel contínuo, **um por divisa**; numa capa, o que a capa-base tem.
- **Cada um com um motivo e um lugar.** Você precisa conseguir dizer a frase inteira: "a colher entra pelo canto de baixo porque o post é sobre a receita e aquele canto estava vazio". Se a frase não sai, o elemento sai.
- **Do mundo do post.** Antes de escolher, liste o que existe de verdade no assunto (num post de confeitaria: colher, farinha, morango, forma, confeito). Só entra o que está na lista. Estrela, raio e engrenagem soltos não são de mundo nenhum.
- **Nem excesso nem falta.** Dois testes: cubra o elemento com o dedo (fez falta?) e olhe a peça ao lado da referência (ficou mais vazia ou mais cheia que ela?).
- **Nada de miudeza espalhada.** Dez coisinhas pequenas pela peça são poluição. Um elemento grande, bem colocado, vale mais.
- **Nada da mesma peça repetida.** A mesma imagem três vezes em fila parece carimbo. Se precisa de mais de uma, cada uma num tamanho, num giro e numa distância.
- **A maioria fora de foco, se as referências fazem assim.** O nítido é o que importa. O resto é ambiente.
- **Peça de interface com texto para ler não voa pela peça.** Ou é uma prova num lugar certo, nítida, ou é o aviso fora de foco (parte 3).
- **Pode cobrir o fim de um texto**, se ainda der para entender na primeira leitura (`composicao.md`, "Texto e margens").

A conferência conta os elementos nítidos de cada card e avisa quando passam de 3 (`elementos-demais`). Se a ficha tem outro número, diga no conteúdo: `conferencia: { elementosMax: 1 }`.

## 7. Anotação à mão

Só se a ficha tem (campo "Anotações e detalhes"). É um recado pequeno e discreto (`anotacoes: [{ texto, x, y, tam, rot, op, seta }]`), num vazio, nunca em cima de texto, na opacidade que as referências mostram. A letra é a de Chagas_catolico: a variável `--ed-fonte-anotacao` do `design/modelo/estilo.css`, com a fonte testada ao lado da referência (`ler-referencias.md`, Passo 3). Uma por card, no máximo.

## 8. Foto com profundidade de verdade (`ferramentas/profundidade.mjs`)

A ferramenta lê a distância de cada ponto de uma foto, no computador, de graça. Precisa de `npm install onnxruntime-node sharp` e, na primeira vez, baixa o modelo de profundidade (99 MB). Peça "pode?" antes.

```
node ferramentas/profundidade.mjs --checar                          confere o que falta (não baixa nada)
node ferramentas/profundidade.mjs mapa <foto> --planos 3            o mapa (claro = perto) e a foto cortada em 3 planos
node ferramentas/profundidade.mjs foco <foto> --ponto 50%,40% --abertura 18
                                                                    desfoque de lente: nítido no ponto, o resto desfoca pela distância
```

- **`mapa`, para entender uma foto:** o que está na frente e o que está no fundo, antes de decidir onde o texto entra. Com `--planos`, cada faixa de distância vira um PNG (`<foto>-plano-1.png` é o fundo; o último é o mais perto): serve para pôr a palavra ou um elemento **entre** dois planos da mesma foto.
- **`foco`, para o desfoque de lente:** quando as referências têm o assunto nítido e o fundo desfocado, e a foto da pessoa está toda nítida. `--abertura 8` é discreto, 18 é o padrão, 30 é forte. Assunto com um pedaço desfocado sem querer: `--alcance 0.15`.
- **Limites:** ele mede distância relativa, não metros. Em arte chapada não há o que medir. Fio de cabelo solto, vidro e espelho confundem: confira o resultado com zoom.
- **A pessoa não quis baixar o modelo:** tudo funciona sem ele. Para desfocar o fundo de uma foto, use a foto inteira desfocada (`fundo: { foto, desfoque }`) com o recorte da mesma foto por cima (`assunto: { arq, cobrir: true }`). Os planos, você decide no olho.

## 9. Conferir a profundidade

Depois de exportar, rode os mapas (`node ferramentas/exportar.mjs <slug> --mapas`) e abra, em `posts/<slug>/conferir/mapas/`:

| Mapa | A pergunta |
| --- | --- |
| `profundidade.jpg` | Mais claro é mais perto. O tamanho de cada elemento combina com o cinza dele? O que está claro (perto) é grande? |
| `desfoque.jpg` | Branco é nítido. O que está perto e o que está longe estão desfocados, e o assunto e o texto, brancos? |
| `luz.jpg` | A luz vem de um lugar só? Cada sombra cai para o lado oposto? |

E a conferência (`node ferramentas/conferir.mjs <slug>`) acusa sozinha: `perto-e-nitido`, `fundo-nitido`, `foco-desfocado`, `tamanhos-no-mesmo-plano`, `elementos-demais`, `sombras-opostas`. Cada aviso se conserta ou se explica com a ficha na mão ("as referências têm o objeto da frente nítido: está na ficha").
