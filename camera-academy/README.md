# Camera Academy

Plataforma de educação fotográfica e câmeras de smartphones — **Seu celular. Seu olhar. Sua evolução.**

Front-end estático (HTML + CSS + JavaScript em módulos, sem build) com dados separados da apresentação,
e back-end preparado no Supabase (autenticação, banco com RLS e Edge Functions de pagamento PIX).

## O que está pronto

| Área | Rota | Situação |
|---|---|---|
| Landing page cinematográfica + busca com sugestões | `#/` | pronta |
| Biblioteca (busca por nome, filtros por fabricante, linha, sistema, ano, geração e categoria) | `#/biblioteca` | 32 aparelhos de 8 fabricantes; 16 fabricantes listados |
| Página de fabricante (linhas sem modelos mostram estado vazio) | `#/fabricante/:id` | pronta |
| Página do aparelho (specs, câmeras, hardware × software, pontos fortes, limitações, dicas, fonte, variantes regionais) | `#/celular/:id` | pronta |
| Tutoriais por app de câmera (Apple, Samsung One UI, Pixel) | `#/tutoriais`, `#/tutorial/:aparelho/:id` | 11 tutoriais × 3 plataformas |
| Escola: 6 módulos, 48 aulas com texto, pontos-chave e exercício | `#/escola`, `#/aula/:m/:a` | pronta |
| Certificados (Premium) | `#/certificado/:m` | pronto (imprimir/PDF) |
| Camera Lab: 4 simuladores, 2 calculadoras reais (EV e profundidade de campo), paletas, composição, glossário, gerador de desafios | `#/lab` | pronto |
| Comparador (2 aparelhos no Free, 3 no Premium), sem notas inventadas | `#/comparar` | pronto |
| Desafios + conquistas + progresso | `#/desafios` | pronto |
| Planos + checkout PIX | `#/planos` | pronto (veja Pagamentos) |
| Cadastro, login, recuperação de senha, perfil, preferências, celular principal, favoritos, histórico | `#/cadastro`, `#/entrar`, `#/perfil` | pronto |
| Painel administrativo (pagamentos, smartphones, imagens, conteúdos, usuários) | `#/admin` | exige Supabase |

## Modos de funcionamento

- **Modo local** (padrão, sem configuração): contas e progresso ficam só no navegador (senha com PBKDF2).
  Uma faixa avisa isso no topo. **Não registra nem confirma pagamentos e nunca libera o Premium.**
  Recuperação de senha por e-mail e painel administrativo ficam indisponíveis (e dizem por quê).
- **Modo Supabase**: preencha `SUPABASE_URL` e `SUPABASE_ANON_KEY` em `js/config.js`. Autenticação real,
  dados por usuário com RLS, painel admin com permissão verificada no banco.

### Ativar o Supabase

1. Crie um projeto no Supabase e rode `supabase/migrations/001_camera_academy.sql` no SQL Editor.
2. Em *Authentication → URL Configuration*, adicione a URL do site como Site URL / Redirect URL.
3. Copie a URL do projeto e a chave pública (anon/publishable) para `js/config.js`.
4. Torne-se administrador: `update public.profiles set is_admin = true where email = 'voce@exemplo.com';`

## Pagamentos (Premium R$ 35,00 via PIX)

Regra central: **o Premium só é liberado depois da confirmação do pagamento no servidor.**
Clicar em “Assinar”, copiar a chave ou clicar em “Já fiz o PIX” não altera o plano.
O usuário não tem permissão de banco para mudar `profiles.plan` (coluna sem `grant update`);
só a função `activate_premium` muda o plano, e ela só é chamada pelo webhook (service role) ou por
`admin_confirm_payment`, que verifica `is_admin()`.

Dois caminhos, ambos na página de planos:

1. **PIX pela chave `04439153186`** (funciona já, com confirmação manual): o usuário paga e envia o pedido
   (status `pending`, valor fixado em 3500 centavos por trigger). O administrador confere o extrato e
   confirma em `#/admin` informando o ID/E2E da transação → Premium ativado.
2. **QR Code PIX com confirmação automática** (preparado para Mercado Pago):
   ```bash
   supabase secrets set MP_ACCESS_TOKEN=...            # token de produção do Mercado Pago
   supabase functions deploy pix-charge
   supabase functions deploy pix-webhook --no-verify-jwt
   ```
   Configure a URL de notificação do Mercado Pago para `https://<projeto>.supabase.co/functions/v1/pix-webhook`.
   O webhook **não confia no corpo da notificação**: consulta o pagamento na API do provedor, confere
   status `approved`, valor e `external_reference`, e ativa o Premium uma única vez.
   Sem `MP_ACCESS_TOKEN`, a função responde “não configurado” e a página não mostra QR Code.

Pendência de produto: a **duração** do acesso Premium não foi definida. Hoje `period_days` é `null`
(acesso sem data de término). Para mensal, rode
`update app_settings set value = jsonb_set(value,'{period_days}','30') where key='premium';`
e ajuste `PREMIUM_PERIOD_DAYS` em `js/config.js`.

## Dados e confiabilidade

- `js/data/devices.js` — fabricantes e aparelhos. Campo desconhecido = `null` → “Não confirmado”.
  Cada aparelho aponta a fonte oficial do fabricante. Os dados foram compilados pela equipe editorial e
  devem ser conferidos na fonte antes de publicação pública (a página diz isso).
- **Imagens**: nenhuma foto de aparelho foi incluída (não há imagens licenciadas no repositório).
  Todas as galerias mostram “Imagem indisponível”. Imagens entram pelo painel com URL, fabricante/modelo,
  tipo, fonte, licença, texto alternativo e data de verificação (`content_items` tipo `image`).
- Tutoriais são escritos por app de câmera e versão (`TUTORIAL_PLATFORMS`); fabricantes sem tutorial
  verificado mostram estado vazio, sem instruções genéricas de “Android”.
- Simulações do Camera Lab são marcadas como didáticas; EV e profundidade de campo usam fórmulas reais.

## Rodar e testar

```bash
cd camera-academy
python3 -m http.server 8765
NODE_PATH=$(npm root -g) node tests/e2e.mjs     # 313 verificações (desktop + celular)
```

Publicação: qualquer hospedagem estática (ex.: Vercel com raiz em `camera-academy/`).

## Próximos passos sugeridos

- Migrar para Next.js + TypeScript quando o catálogo crescer (os módulos de dados já estão isolados).
- Tabelas dedicadas `devices`/`device_images` quando o catálogo passar de algumas centenas de modelos.
- Internacionalização: textos estão em PT-BR; extrair para dicionários por idioma.
