# Carrossel infinito: uma tela só, cortada em cards

No carrossel infinito, os cards são fatias de **uma tela larga** (1080 px por card). O que está nela continua de um card para o outro: quem arrasta o dedo vê uma imagem só passando. Isso é técnica do modelo, e serve a qualquer estilo.

## Quando usar

- A ficha de Chagas_catolico diz, no campo "Continuidade", que os carrosséis das referências são uma cena contínua ou têm algo atravessando de um card para o outro.
- Ou Chagas_catolico pediu ("quero aquele carrossel que continua").

Se a ficha diz "cards separados", o carrossel dela é de cards separados: use o `exemplo-editorial.js` como base e não force a continuidade.

## Como montar

1. Copie `design/modelo/conteudos/exemplo-infinito.js` para `<slug>.js` e **apague** as linhas `fontes:` e o bloco `estilo: {...}` (são do exemplo; o estilo de Chagas_catolico vem do `design/modelo/estilo.css`).
2. Os textos de cada card ficam em `slides`, como sempre (coordenadas do slide, 1080 x 1350).
3. O que continua entre os cards fica **ao lado** de `slides`, em coordenadas da tela larga: x vai de 0 a 1080 vezes o número de cards. O card k começa em `(k - 1) * 1080`. A divisa entre o card 1 e o 2 é x = 1080; entre o 2 e o 3, x = 2160.

| Lista | O que é | Onde aparece |
| --- | --- | --- |
| `panorama: [...]` | A cena contínua: uma faixa, uma linha, objetos longe | **Atrás** do texto, por cima do fundo |
| `travessia: [...]` | O que atravessa de um card para o outro | **Na frente** do texto. Com `acima: true`, por cima de tudo |

Cada item é uma imagem (`arq`), uma forma em código (`svg`), um aviso fora de foco (`vidro: true`) ou uma luz (`halo`, `luz`). As opções de cada um estão em `design/modelo/LEIA.md`. A distância (`z`), o foco e a luz seguem `profundidade.md`.

## Planeje as divisas antes de posicionar

Escreva no comentário do conteúdo, para cada divisa, o que atravessa e por quê:

```
// DIVISAS (ficha: "um objeto por divisa, a maioria fora de foco")
// 1|2  a mão com a xícara, nítida (z 0): as unhas na capa, o pulso no card 2
// 2|3  um grão de café grande, perto da lente (z 0.8, acima): só composição
// 3|4  a mesma mão, espelhada: fecha na chamada o gesto da capa
// panorama: a faixa cor de creme e o fio fino correm pelos 4 cards
```

Uma coisa por divisa é a medida segura. Divisa sem nada também pode: nem toda emenda precisa de um objeto.

## As cinco regras

### 1. O que atravessa aparece o bastante dos dois lados

Um objeto que mostra quase tudo num card e só uma lasca no outro deixa a lasca parecendo sujeira na borda. Cada lado precisa mostrar um pedaço que se reconhece. A conferência acusa quando menos de 6% de um elemento aparece num card (`fatia-fina`). Conserto: mova o objeto para a divisa cortar perto do meio dele, ou tire-o da divisa de vez.

### 2. O que atravessa chega até o fim

Todo recorte tem um corte reto onde a foto acabou (o fim do braço, do caule, da manga). **Esse corte não pode aparecer em card nenhum.** Abra a `larga.png` e olhe os dois cards da divisa:

- Ou a peça sai pela borda de cima ou de baixo do slide (o corte fica para fora).
- Ou o recorte é mais comprido: `node ferramentas/recortar.mjs esticar` continua o braço ou o caule até ele sair pela borda (`recorte.md`).
- Girar a peça também muda onde o corte cai. Faça a conta ou teste.

### 3. A emenda casa

A imagem que atravessa casa sozinha: é a mesma tela dos dois lados. O que estraga a emenda é o que **não** é da tela larga:

- **O fundo.** A luz do fundo é de cada card. Num carrossel infinito, deixe o fundo liso (`--ed-fundo-luz` e `--ed-fundo-borda` iguais ao `--ed-fundo`). Se a ficha tem fundo com luz, mostre a diferença à pessoa e combine.
- **A vinheta.** A mesma, com os mesmos números, em todos os cards.
- **O aviso fora de foco.** Inteiro num card, encostado na divisa.
- **Fundos diferentes de propósito** (um trecho claro, um escuro): a troca acontece na divisa, com um elemento grande em cima dela. Diga à conferência que é de propósito: `conferencia: { emenda: false }` no slide, com o motivo no comentário.

Confira sempre na `posts/<slug>/conferir/larga.png`, com zoom em cada divisa. A conferência mede a emenda e dá erro quando os dois lados não casam (`emenda`).

### 4. O texto manda

- As margens do estilo valem em **cada card**: o texto de cada card fica dentro da margem da ficha, como se o card fosse sozinho.
- O que atravessa não tapa texto. Um elemento por cima pode cobrir o **fim** de um texto, se ainda der para entender na primeira leitura. A conferência mede (`texto-coberto`).
- O título de cada card continua sem palavra sozinha na última linha.

### 5. Cada card funciona sozinho

Muita gente vê só um card (no compartilhamento, no explorar). Tampe os vizinhos e olhe cada card: ele se entende? Tem um pedaço estranho na borda? A continuidade é um presente para quem arrasta, não uma condição para entender.

## Exportar e conferir

```
node ferramentas/exportar.mjs <slug> --etapa 1     a composição: tudo nítido, sem sombra, sem aviso, sem luz (sai a larga-etapa-1.png)
node ferramentas/exportar.mjs <slug>               os cards em posts/<slug>/arte/ e a posts/<slug>/conferir/larga.png
node ferramentas/exportar.mjs <slug> --so 2,3      refaz só os cards 2 e 3 (e a larga.png, com os outros que já estão na pasta)
node ferramentas/exportar.mjs <slug> --mapas       os mapas (o de construção mostra o que atravessa cada divisa)
node ferramentas/conferir.mjs <slug>               a conferência: zero erro antes de mostrar
```

Na etapa 1 acerte **onde** cada coisa cruza a divisa. Desfoque e luz só na etapa 3: efeito não conserta um objeto no lugar errado.

Mostre à pessoa a `larga.png` (a tela inteira) e a prévia. A `larga.png` é só para conferir: o que vai para o Instagram são os cards de `posts/<slug>/arte/`, na ordem.

## Lista do carrossel infinito

- [ ] A ficha pede continuidade (ou a pessoa pediu).
- [ ] As divisas foram planejadas no comentário: o que atravessa cada uma e por quê.
- [ ] Um elemento por divisa, na quantidade da ficha. Nada de miudeza, nada repetido em fila.
- [ ] Cada elemento que atravessa aparece o bastante dos dois lados.
- [ ] Nenhum corte reto de recorte à vista, em card nenhum (olhei a `larga.png`).
- [ ] Fundo liso e a mesma vinheta em todos os cards; o aviso fora de foco inteiro num card.
- [ ] Zoom em cada divisa na `larga.png`: a emenda casa.
- [ ] O texto de cada card dentro da margem do estilo; nada tapando texto além do fim de uma linha.
- [ ] Cada card se entende sozinho.
- [ ] A conferência deu zero erro.
