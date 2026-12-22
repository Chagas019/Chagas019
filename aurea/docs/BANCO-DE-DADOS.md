# Ligar um banco de dados e um painel

As páginas leem os imóveis só por `src/lib/imoveis.ts`, que usa a coleção definida em `src/content.config.ts`. Para trocar arquivos por banco, mude apenas o `loader`.

## 1. Tabelas (PostgreSQL)

Rode [`esquema.sql`](esquema.sql). As colunas têm os mesmos nomes dos campos do JSON.

## 2. Loader

```ts
loader: async () => {
  const r = await fetch(`${process.env.API_IMOVEIS}/imoveis?publicado=eq.true&select=*,fotos(src,alt,ordem)`, {
    headers: { apikey: process.env.API_CHAVE! },
  });
  if (!r.ok) throw new Error(`Imóveis: ${r.status}`);
  return (await r.json()).map((i) => ({ ...i, id: i.slug }));
},
```

Com fotos em endereço remoto, troque `image()` por `z.string().url()` no esquema, libere o domínio em `image.domains` no `astro.config.mjs` e informe `width` e `height` nas imagens. Campos vazios devem vir ausentes, não `null`.

## 3. Atualização

O site é estático: ao salvar no painel, chame o gancho de publicação da hospedagem para gerar de novo. Se precisar de atualização imediata, use um adaptador do Astro e coleções ao vivo.

## 4. Painel

O painel precisa de login e grava nas tabelas acima. `/api/imoveis.json` já entrega o catálogo para integrações. Nunca coloque chave com permissão de escrita em variável `PUBLIC_`.
