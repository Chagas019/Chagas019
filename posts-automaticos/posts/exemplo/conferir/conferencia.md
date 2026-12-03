# Conferência da arte: exemplo

6 slides conferidos. 0 erro(s), 3 aviso(s).

## Avisos (para olhar)

- Card 1 · `contraste-baixo`: "não efeito": no pior trecho (perto de x 769), contraste 1.8 e diferença de cor 37: confira a leitura
- Card 3 · `legenda-pequena`: 3 legendas com menos de 26 px (a menor, 19 px): confira se dá para ler no celular
- Card 6 · `legenda-pequena`: 1 legenda com menos de 26 px (a menor, 22 px): confira se dá para ler no celular

## Medidas

| Card | Tipo | Margem cobrada | Texto mais perto da borda | Título (largura das linhas) | Menor letra para ler | Elementos (nítidos / todos) | Texto mais coberto | Pior contraste |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | capa marca | 30 x 30 px (padrão) | 41 px, cima: "@seuperfil | Sua marca" | 793 | 29 px | 1 / 2 | 10%: "O" | 1.8: "não efeito" |
| 2 | miolo escuro | 30 x 30 px (padrão) | 41 px, cima: "@seuperfil | Sua marca" | 442 e 596 | 27 px | 0 / 0 | nenhum | 6.3: "Olha só," |
| 3 | miolo claro | 30 x 30 px (padrão) | 41 px, cima: "@seuperfil | Sua marca" | 302 e 523 | 28 px | 0 / 0 | nenhum | 2.5: "Primeiro, o / mínimo b…" |
| 4 | miolo escuro | 30 x 30 px (padrão) | 41 px, cima: "@seuperfil | Sua marca" | 742 | 26 px | 0 / 0 | nenhum | 6.0: "ETAPA 3" |
| 5 | miolo claro | 30 x 30 px (padrão) | 41 px, cima: "@seuperfil | Sua marca" | 578 | 29 px | 0 / 0 | nenhum | 2.4: "Por último, a textura …" |
| 6 | chamada marca | 30 x 30 px (padrão) | 41 px, cima: "@seuperfil | Sua marca" | 758 | 38 px | 1 / 1 | 4%: "ORDEM" | 2.4: "que eu te mando a list…" |

Os mapas (margens, construção, profundidade, desfoque e luz) saem com `node ferramentas/exportar.mjs exemplo --mapas`.
