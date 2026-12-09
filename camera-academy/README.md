# Camera Academy

Plataforma de educação fotográfica e câmeras de smartphones — **Seu celular. Seu olhar. Sua evolução.**

Front-end estático (HTML + CSS + JavaScript em módulos, sem build) com dados separados da apresentação,
e back-end preparado no Supabase (autenticação, banco com RLS e Edge Functions de pagamento PIX (ca-pix-charge, ca-pix-webhook)).

## O que está pronto

| Área | Rota | Situação |
|---|---|---|
| Landing page cinematográfica + busca com sugestões | `#/` | pronta |
| Biblioteca (busca por nome, filtros por fabricante, linha, sistema, ano, geração e categoria) | `#/biblioteca` | 32 aparelhos de 8 fabricantes; 16 fabricantes listados |
| Página de fabricante (linhas sem modelos mostram estado vazio) | `#/fabricante/:id` | pronta |
| Página do aparelho (specs, câmeras, hardware × software, pontos fortes, limitações, dicas, fonte, variantes regionais) | `#/celular/:id` | pronta |
| Tutoriais por app de câmera (Apple, Samsung One UI, Pixel) | `#/tutoriais`, `#/tutorial/:aparelho/:id` | 11 tutoriais × 3 plataformas |
| Seu celular: recursos do iPhone 7 ao 17 Pro Max e 11 famílias Android | `#/celulares`, `#/celulares/:id` | pronta |
| Escola: 16 módulos, 130 aulas com texto, diagrama, quiz comentado e exercício; trilhas por nível (Iniciante, Intermediário, Avançado, Profissional), aulas favoritas e histórico | `#/escola`, `#/escola?nivel=`, `#/aula/:m/:a` | pronta |
| Laboratório Fotográfico: 10 desafios práticos com objetivo, instruções, configurações, dificuldade, critérios de avaliação e resultado esperado | `#/laboratorio`, `#/laboratorio/:id` | pronto |
| Certificados (Premium) | `#/certificado/:m` | pronto (imprimir/PDF) |
| Camera Lab: 7 simuladores (triângulo, ISO, velocidade, abertura, balanço de branco, distância focal, iluminação de retrato), 2 calculadoras reais (EV e profundidade de campo), paletas, composição, glossário, gerador de desafios | `#/lab` | pronto |
| Comparador (2 aparelhos no Free, 3 no Premium), sem notas inventadas | `#/comparar` | pronto |
| Desafios + conquistas + progresso | `#/desafios` | pronto |
| Planos + checkout PIX | `#/planos` | pronto (veja Pagamentos) |
| Cadastro, login, recuperação de senha, perfil, preferências, celular principal, favoritos, histórico | `#/cadastro`, `#/entrar`, `#/perfil` | pronto |
| Painel administrativo (pagamentos, smartphones, imagens, conteúdos, usuários) | `#/admin` | exige Supabase |

## Modos de funcionamento

- **Modo Supabase** (configurado): `js/config.js` aponta para o projeto Supabase **preset-lab**
  (`txhdwxwqmvxiipwygzvg`, São Paulo). Autenticação real, dados por usuário com RLS, painel admin
  com permissão verificada no banco.
- **Modo local**: sem `SUPABASE_URL`, ou abrindo o site com `?modo-local` (usado pelos testes para não
  criar contas reais). Contas e progresso ficam só no navegador; não registra nem confirma pagamentos
  e nunca libera o Premium.

### Supabase

O plano gratuito permite 2 projetos ativos, então a Camera Academy divide o projeto **preset-lab**
com outro app. Para não alterar nada dele:

- todas as tabelas e funções têm prefixo `ca_` (`ca_profiles`, `ca_user_activity`,
  `ca_payment_requests`, `ca_app_settings`, `ca_content_items`, `ca_is_admin()` …);
- nenhum gatilho foi criado em `auth.users`: o perfil é criado no primeiro acesso por `ca_ensure_profile()`;
- a migração está em `supabase/migrations/001_camera_academy.sql` (já aplicada).

Por dividir o projeto, a **base de usuários (auth.users) é compartilhada** com o preset-lab: quem já
tem conta lá entra na Camera Academy com o mesmo e-mail e senha, e os e-mails de confirmação e
recuperação usam os modelos e o remetente configurados nesse projeto.

Falta fazer no painel do Supabase (Authentication → URL Configuration): adicionar
`https://camera-academy.vercel.app/**` em **Redirect URLs** (sem mudar a Site URL, que é do preset-lab),
para que os links de confirmação e de recuperação de senha voltem para a Camera Academy.

Tornar-se administrador (SQL Editor):
`update public.ca_profiles set is_admin = true where email = 'voce@exemplo.com';`
(a pessoa precisa ter entrado no site ao menos uma vez).

Para mover para um projeto próprio no futuro: rode a migração no projeto novo e troque URL e chave em `js/config.js`.

## Pagamentos (Premium R$ 35,00 via PIX)

Regra central: **o Premium só é liberado depois da confirmação do pagamento no servidor.**
Clicar em “Assinar”, copiar a chave ou clicar em “Já fiz o PIX” não altera o plano.
O usuário não tem permissão de banco para mudar `ca_profiles.plan` (coluna sem `grant update`);
só a função `ca_activate_premium` muda o plano, e ela só é chamada pelo webhook (service role) ou por
`ca_admin_confirm_payment`, que verifica `ca_is_admin()`.

Dois caminhos, ambos na página de planos:

1. **PIX pela chave `04439153186`** (funciona já, com confirmação manual): o usuário paga e envia o pedido
   (status `pending`, valor fixado em 3500 centavos por trigger). O administrador confere o extrato e
   confirma em `#/admin` informando o ID/E2E da transação → Premium ativado.
2. **QR Code PIX com confirmação automática** (preparado para Mercado Pago):
   ```bash
   supabase secrets set MP_ACCESS_TOKEN=...            # token de produção do Mercado Pago
   supabase functions deploy ca-pix-charge --project-ref txhdwxwqmvxiipwygzvg
   supabase functions deploy ca-pix-webhook --no-verify-jwt --project-ref txhdwxwqmvxiipwygzvg
   ```
   Configure a URL de notificação do Mercado Pago para `https://txhdwxwqmvxiipwygzvg.supabase.co/functions/v1/ca-pix-webhook`.
   O webhook **não confia no corpo da notificação**: consulta o pagamento na API do provedor, confere
   status `approved`, valor e `external_reference`, e ativa o Premium uma única vez.
   Sem `MP_ACCESS_TOKEN`, a função responde “não configurado” e a página não mostra QR Code.

Duração: o Premium é **mensal** — R$ 35,00 por mês via PIX (chave configurada em `js/config.js`).
Cada pagamento confirmado soma 30 dias ao prazo (`period_days` = 30 no banco e `PREMIUM_PERIOD_DAYS: 30`
no front). Quem já tinha Premium vitalício (sem data de término) continua vitalício.

## Publicação

No ar em **https://camera-academy.vercel.app** (projeto Vercel `camera-academy`, time chagas).
A conta Vercel ainda não tem a integração com o GitHub, então o deploy foi feito por API: só
`index.html` e um `vercel.json` vão para a Vercel, e `/css/*` e `/js/*` são reescritos para o
jsDelivr apontando para um commit fixo deste repositório (tipos MIME corretos, cache imutável).
Para publicar uma versão nova: troque o hash do commit nas duas regras de `rewrites` e faça novo
deploy — ou instale a integração GitHub da Vercel e ligue o projeto a este repositório com
diretório raiz `camera-academy` (aí cada push publica sozinho com o `vercel.json` desta pasta).

## Aulas e fotos

A Escola de fotografia com celular tem **130 aulas em 16 módulos**, todas escritas para quem fotografa com iPhone ou Android (Fundamentos 11, Celular 12, Composição 12, Iluminação 12,
Edição 14, Profissional 12, Católica e litúrgica 8, Escola iPhone 7, Escola Android 7, Retratos 5, Eventos 5, Comercial 5,
Noturna 5, Paisagem e arquitetura 5, Equipamentos 5, Mercado da fotografia 5), em `js/data/school/m1-…m16-….js`.
Cada aula tem um nível (Iniciante, Intermediário, Avançado ou Profissional); o nível do aluno sobe com a proporção de aulas concluídas.
Os desafios do Laboratório Fotográfico ficam em `js/data/laboratorio.js`. Cada aula segue o mesmo esquema
(documentado em `js/data/school/index.js`): objetivo, introdução, explicação técnica, conceitos,
aplicações, fotos reais, diagrama, comparação, configuração no celular, técnicas profissionais,
erros e correções, exercício passo a passo, desafio, quiz (≥5 questões com resposta comentada),
resumo técnico, material complementar e critérios de conclusão.

- **Para criar uma aula**: acrescente um objeto ao array `lessons` do módulo (use `q()` de
  `helpers.js` nas questões) e, se quiser, um diagrama novo em `js/diagrams.js`. Nunca renomeie o
  `id` de uma aula: o progresso dos alunos é salvo como `módulo/aula`.
- **Quiz**: correção automática, aprovação com 80% (`PASS_RATIO`) conclui a aula; todas as
  tentativas ficam no histórico (Perfil → Desempenho) e a média entra no certificado.
- **Retomar**: a última aula aberta aparece em “Continue de onde parou”.
- **Fotos dos alunos**: com Supabase, cada aula aceita envio de fotos do desafio para o bucket
  privado `ca-student-photos` (até 8 MB, só imagens, cada aluno só vê a própria pasta) —
  migração `supabase/migrations/002_escola_quiz_fotos.sql`. No modo local o envio fica oculto.
- **Diagramas**: 48 SVGs originais (`js/diagrams.js`), sem imagens de terceiros.

43 aulas têm fotos reais do **Wikimedia Commons** (`js/data/lesson-images.js`), todas com licença
livre (CC0, CC BY, CC BY-SA ou domínio público), com autor, licença e link na legenda e listadas em
*Fontes e metodologia*. Imagens geradas por IA foram excluídas. As 30 restantes mostram um aviso
honesto no lugar da foto até que uma imagem licenciada seja verificada. Para buscar candidatas:
`node tools/commons-candidates.mjs`.

## Dados e confiabilidade

- `js/data/devices.js` — fabricantes e aparelhos. Campo desconhecido = `null` → “Não confirmado”.
  Cada aparelho aponta a fonte oficial do fabricante. Os dados foram compilados pela equipe editorial e
  devem ser conferidos na fonte antes de publicação pública (a página diz isso).
- **Imagens**: nenhuma foto de aparelho foi incluída (não há imagens licenciadas no repositório).
  Todas as galerias mostram “Imagem indisponível”. Imagens entram pelo painel com URL, fabricante/modelo,
  tipo, fonte, licença, texto alternativo e data de verificação (`ca_content_items` tipo `image`).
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
