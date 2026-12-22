# Áurea Imobiliária

Site de uma imobiliária de alto padrão. A página inicial é um passeio contínuo por um apartamento: a câmera sai da fachada, entra pela varanda e segue pelos ambientes até a planta.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # confere os tipos e gera dist/
npm test           # testes no navegador, sobre o build (Playwright)
```

Node 22.12 ou mais novo.

## Antes de publicar

1. Preencha `src/config/site.ts`: WhatsApp (só números, com 55 e DDD), telefone, e-mail, endereço, CRECI, horário e redes. O que ficar vazio aparece como "A configurar".
2. Copie `.env.example` para `.env` e defina `SITE_URL` (endereço final, usado no sitemap e nas prévias de link).
3. Opcional: `PUBLIC_FORM_ENDPOINT`. Com ele, o formulário envia um POST em JSON; sem ele, abre o WhatsApp com a mensagem pronta.
4. Troque os imóveis fictícios pelos reais.

## Imóveis

Cada imóvel é um arquivo em `src/content/imoveis/`, com as fotos em `src/assets/fotos/`. O nome do arquivo vira o endereço da página. Copie um existente e ajuste; o build recusa campos faltando.

- `demonstracao: true` mostra o selo "Demonstração". Use `false` em anúncios reais.
- `destaque: 1` coloca na página inicial, na ordem do número.
- Cidades, bairros e filtros saem dos dados.

Para usar banco de dados e painel: [docs/BANCO-DE-DADOS.md](docs/BANCO-DE-DADOS.md).

## Onde fica cada coisa

| Pasta | O que tem |
|---|---|
| `src/scripts/passeio.ts` | Motor do passeio (WebGL2): câmera, voos e luzes |
| `src/components/Passeio.astro` | Paradas, legendas e controles do passeio |
| `src/scripts/filtros.ts` | Filtros da listagem, guardados na URL |
| `src/styles/global.css` | Cores, tipografia e botões |
| `public/tour/` | As oito cenas do passeio, em dois tamanhos |

O passeio é feito de fotos, não de vídeo. As cenas são alinhadas entre si (a sala vista pela porta da varanda é a mesma foto seguinte), então trocar uma cena pede ajustar as medidas em `passeio.ts`. Com movimento reduzido ou sem WebGL, as fotos trocam por fusão.

Todas as fotos foram geradas por IA. Imóveis, endereços e valores são fictícios.
