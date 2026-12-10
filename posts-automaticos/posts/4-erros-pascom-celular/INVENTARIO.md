# Inventário: 4 erros que a PASCOM comete ao fotografar com o celular (2026-12-03)
Carrossel 4:5 (1080 x 1350), 6 cards. Cada card é uma das 5 imagens que Chagas_catolico mandou, inteira; só o texto original foi apagado e o texto dele escrito no lugar, na fonte mais parecida com a original (testes em estilo/medidas/fontes-*.png).

| Card | Imagem dele (base) | Texto | Fonte |
| --- | --- | --- | --- |
| 01 capa | cartaz "possible scenarios" (ref 13) | 4 erros que a / pascom comete / ao fotografar / COM O CELULAR + subtítulo | Newsreader Itálico, Inter Light, IBM Plex Mono (na perspectiva do cartaz) |
| 02 erro 1 | papel "ruining future" (ref 14) | fotografar / sem observar / a luz + texto e dica | Poppins em pixel (feita em quadradinhos como a original), Inter |
| 03 erro 2 | página "Attention" (ref 15), recorte 4:5, selo do QR tirado | Usar zoom / digital sem / necessidade + texto e dica | Arimo com algumas letras em pixel |
| 04 erro 3 | "things aren't what they seem" (ref 16), recorte 4:5 | fotografar / sem pensar / na / composição + texto e dica | Arimo apertada + Leckerli One derretida |
| 05 erro 4 | "break the pattern" (ref 12) | ESQUECER / QUE ESTÁ / PARTICIPANDO / DE UMA / CELEBRAÇÃO + texto e dica | Archivo larga estourada, Inter Tight |
| 06 reflexão | cartaz "possible scenarios" de novo (fecha o carrossel) | uma reflexão / texto na mancha azul / sua missão é / evangelizar. + última frase no pé | as mesmas da capa |

Arquivos: arte/01-06.png; legenda.txt (só com o texto dele); texto.md (texto original).
Como refazer: python3 ferramentas/bases-pascom-erros.py poster ruining attention things (bases em design/imagens/pascom/);
HTML de cada card em design/pascom-erros/; node ferramentas/render-html.mjs ... e python3 ferramentas/colar-poster.py para os cards do cartaz.
Fonte idêntica: só com os arquivos originais (.ttf/.otf).
