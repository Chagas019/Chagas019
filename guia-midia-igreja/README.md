# Guia para Mídia da Igreja

Plataforma digital gratuita de formação para comunicadores católicos: artigos editoriais, Laboratório com ferramentas que funcionam, Biblioteca com fontes oficiais e o espaço “PASCOM pelo Brasil”.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · Lucide · MDX (`next-mdx-remote`) · pronto para Vercel e, em etapa futura, Supabase.

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
npm run typecheck
npm test             # calendário litúrgico e configurador de câmera
BASE_URL=http://localhost:3000 npm run test:e2e   # interações no navegador (Playwright)
```

## Estrutura

```
app/            rotas: /, /aprenda/[categoria]/[slug], /pascom, /laboratorio/*, /ferramentas,
                /biblioteca, /pascom-pelo-brasil, /sobre, /busca, /api/contribuicoes, sitemap, robots, OG
components/     art (ilustrações SVG) · layout (header, menu, busca, footer) · editorial · lab · ui
content/artigos artigos em MDX com frontmatter
data/           categorias, ferramentas, biblioteca, FAQ, laboratório, regiões, histórias
lib/            conteúdo, busca, calendário litúrgico, configurador de câmera, validação, storage
styles/         tokens de design (globals.css, @theme do Tailwind)
docs/           direção de arte, prompts de imagem, SQL do Supabase
```

## Como publicar um artigo

Crie `content/artigos/meu-artigo.mdx`:

```mdx
---
titulo: "Título"
resumo: "Uma ou duas frases."
categoria: fotografia-mobile   # slug de data/categorias.ts
subtema: Composição            # um dos subtemas da categoria
nivel: Iniciante               # Iniciante | Intermediário | Avançado
data: 2026-12-05
natureza: pratica              # oficial | pratica | mista
destaque: false
fontes:
  - titulo: "Documento"
    url: "https://..."
tags: [foto, celular]
---

Texto em Markdown. Use <Destaque tipo="oficial">…</Destaque> para orientações da Igreja
e <Destaque>…</Destaque> para sugestões práticas.
```

## Princípios de conteúdo

- Nada inventado: sem depoimentos, números, citações ou downloads fictícios.
- Documentos da Igreja sempre com fonte; sugestões práticas sinalizadas.
- Itens da Biblioteca sem arquivo aparecem como “em preparação”.
- “PASCOM pelo Brasil” começa vazio até haver relatos reais e autorizados (`data/historias.ts`).

## Ferramentas do Laboratório

Todas funcionam no navegador e guardam dados no `localStorage` (sem cadastro):
configurador de câmera, calendário litúrgico (cálculo para o Brasil, testado), checklists, planejador de conteúdo (com exportação CSV), gerador de ideias e desafio criativo.

## Supabase (etapa futura)

O formulário de “PASCOM pelo Brasil” envia para `/api/contribuicoes`. Sem `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`, a rota responde 503 e o formulário avisa com honestidade, mantendo o rascunho no navegador. Para ativar: rode `docs/supabase.sql` e defina as variáveis (veja `.env.example`).

## Publicação na Vercel

Importe o repositório e defina **Root Directory = `guia-midia-igreja`**. Variável recomendada: `NEXT_PUBLIC_SITE_URL`.
