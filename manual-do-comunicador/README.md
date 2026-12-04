# MANUAL DO COMUNICADOR

Guia Nacional de Comunicação, Fotografia, Audiovisual e Evangelização Digital — *Comunicar é servir.*

| Arquivo | O que é |
|---|---|
| `livro.html` + `livro.css` | Fonte única das páginas A4 (capa, expediente, sumário, apresentação, introdução, Parte I, Capítulo 1, referências, contracapa) |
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

- Capítulo 1 — História da comunicação na Igreja: **publicado**
- Capítulos 2 a 17: em produção (próximo: 02 · Identidade e missão da PASCOM)

Para acrescentar um capítulo: crie as páginas em `livro.html` (abertura + seções 1–10), marque-o como `ok` no sumário do livro e informe a página em `ESTRUTURA` no `index.html`.
