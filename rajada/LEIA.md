# Rajada — energético (marca fictícia)

Landing page de uma marca inventada de energético, montada sobre o template Sumiço (ProfitizeBuild).

- `npm install` e `npm run dev` para ver; `npm run build` gera o `dist/`, que sobe em qualquer hospedagem estática.
- Dados da marca (sabores, produtos, perguntas, rodapé): `src/config.js`.
- `gerador/`: refaz os rótulos da lata, os adesivos e as fotos da lata 3D. Com o `npx vite --port 5175` rodando:
  `node gerador/roda.cjs artes` (rótulos e adesivos em `public/`) e `node gerador/roda.cjs fotos <pedidos.json> <pasta>`.
