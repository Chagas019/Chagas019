# Red Bull — página conceito

Página montada sobre o template Sumiço (ProfitizeBuild), com a marca trocada para Red Bull. **Conceito, não oficial.**

- `npm install` e `npm run dev` para ver; `npm run build` gera o `dist/`, que sobe em qualquer hospedagem estática.
- Dados da marca (sabores, produtos, perguntas, rodapé): `src/config.js`.
- `gerador/`: refaz os rótulos da lata, os adesivos e as fotos da lata 3D. Com o `npm run dev` rodando na porta 5174:
  `node gerador/roda.cjs artes` (rótulos e adesivos em `public/`) e `node gerador/roda.cjs fotos <pedidos.json> <pasta>` (fotos renderizadas).

Falta preencher: preços, e-mail, regras da assinatura, links das redes e os três depoimentos (só de clientes reais).
