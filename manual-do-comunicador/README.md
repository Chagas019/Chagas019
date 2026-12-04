# MANUAL DO COMUNICADOR

Guia Nacional de Comunicação, Fotografia, Audiovisual e Evangelização Digital — *Comunicar é servir.*

| Arquivo | O que é |
|---|---|
| `livro-fonte.html` + `capitulos/*.html` | Fonte do livro: capa, expediente, sumário, apresentação, introdução, Cap. 1 (no próprio arquivo), Caps. 2–17 e bibliografia (`capitulos/`), contracapa |
| `livro.css` + `tema-retro.css` + `sprites.css` | Estilo das páginas A4: base editorial + tema retrô 8-bit (papel creme, HUD, sombras sólidas, fontes pixel). `sprites.css` é gerado por `ferramentas/sprites.py` |
| `livro.html` | Livro já paginado (gerado). Usado pelo leitor do site |
| `manual-do-comunicador.pdf` | E-book gerado a partir de `livro.html` |
| `index.html` | Site de leitura: tela inicial com cartões empilhados e barra inferior animada; o leitor mostra as mesmas páginas do PDF |
| `ferramentas/links.json` | Endereços dos QR Codes |
| `ferramentas/gerar.js` | Gera `qr/*.svg`, confere se algum texto passou da página e exporta o PDF |

## Gerar o PDF

```bash
npm i qrcode playwright     # em qualquer pasta; aponte NODE_PATH para ela
NODE_PATH=caminho/node_modules node manual-do-comunicador/ferramentas/gerar.js
```

Para ver o site: `python3 -m http.server` dentro desta pasta e abra http://localhost:8000.

## Estado da produção

- Os 17 capítulos, em 5 partes, e a bibliografia geral estão **publicados** (134 páginas A4).
- Pendente da equipe: preencher os campos “[a definir]” do expediente e submeter o manual à revisão teológica/jurídica antes da distribuição oficial.

Para alterar um capítulo: edite `capitulos/capNN.html` (abertura + `<section class="fluxo">` com as seções 1–10) e rode `node ferramentas/gerar.js`. O texto é paginado automaticamente, o sumário recebe os números de página e o script avisa se algo passar da página. Se as páginas de abertura mudarem, atualize os números em `ESTRUTURA` no `index.html`.
