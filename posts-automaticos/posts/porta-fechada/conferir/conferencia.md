# Conferência da arte: porta-fechada

7 slides conferidos. 0 erro(s), 1 aviso(s).

## Avisos (para olhar)

- Card 1 · `medida-nao-confere`: a tinta de "NEM TODA / PORTA / FECHADA" fica 15 px fora de onde o modelo mede pela fonte (comum em fonte com tamanho óptico): o que o modelo alinha a ela (frase de apoio, largura pedida) sai até 15 px fora. Olhe o alinhamento; as margens daqui já usam a medida da imagem

## Medidas

| Card | Tipo | Margem cobrada | Texto mais perto da borda | Título (largura das linhas) | Menor letra para ler | Elementos (nítidos / todos) | Texto mais coberto | Pior contraste |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | capa-editorial | 96 x 80 px (do estilo) | 121 px, esquerda: "NEM TODA / PORTA / FEC…" |  | 30 px | 1 / 1 | nenhum | 1.0: "NEM TODA / PORTA / FEC…" |
| 2 | capa-editorial | 96 x 80 px (do estilo) | 21 px, baixo: "@CHAGAS_CATOLICO" |  | 20 px | 1 / 1 | nenhum | 7.3: "@CHAGAS_CATOLICO" |
| 3 | capa-editorial | 96 x 80 px (do estilo) | -1 px, cima: "dói quando ela não abr…" |  | 44 px | 1 / 1 | nenhum | 3.9: "mas pode ser proteção …" |
| 4 | capa-editorial | 96 x 80 px (do estilo) | 165 px, direita: "abre o sim" |  | 82 px | 1 / 1 | nenhum | 1.2: "o “não” de hoje" |
| 5 | capa-editorial | 96 x 80 px (do estilo) | 76 px, baixo: "A porta fechada te fez…" |  | 24 px | 1 / 1 | nenhum | 3.1: "A porta fechada te fez…" |
| 6 | capa-editorial | 96 x 80 px (do estilo) | 114 px, esquerda: "PERGUNTE" |  | 22 px | 1 / 1 | nenhum | 5.6: "ANTES DE DESISTIR," |
| 7 | capa-editorial | 96 x 80 px (do estilo) | 21 px, baixo: "@CHAGAS_CATOLICO" |  | 20 px | 1 / 1 | nenhum | 7.3: "@CHAGAS_CATOLICO" |

Os mapas (margens, construção, profundidade, desfoque e luz) saem com `node ferramentas/exportar.mjs porta-fechada --mapas`.
