# Marketing Office AI

Uma agência de marketing em forma de escritório pixel art. Cada personagem é um agente de IA especialista: você clica nele, dá instruções, conversa, acompanha as tarefas e recebe as entregas.

- **Escritório interativo** (canvas): 9 salas (Recepção, Estratégia, Social Media, Design Studio, Video Studio, Tráfego Pago, Copywriting, Analytics, Lounge), 31 agentes animados. Funciona com zoom, arrastar e pinça no celular. Agentes que estão trabalhando aparecem digitando com o monitor aceso.
- **Painel do agente**: perfil, status, histórico, conversa, instruções e resultados (copiar e baixar em `.md`). Também dá para editar o agente, mandá-lo para o Lounge e removê-lo.
- **Painel do departamento**: equipe, entregas e pedido para o departamento inteiro. O pedido vai para o especialista com mais afinidade e a menor fila. O Lounge tem *brainstorm* com 2 a 6 agentes.
- **Projetos**: criar, editar e excluir; objetivo, prioridade, prazo, progresso, quadro de tarefas (Pendente, Em execução, Concluída, Falhou) e histórico.
- **Comunicação**: chat individual e pedidos a departamentos, inclusive com **triagem automática** (a Recepção decide o setor).
- **Central de Comando**: indicadores calculados dos dados reais, sem números inventados. Começa zerada.
- **Equipe**: busca, filtros e contratação de novos agentes com aparência personalizável (até 6 por sala).
- **Também**: notificações, busca global de agentes, configurações, senha opcional, layout para celular e confirmação antes de ações destrutivas.

## Como rodar

Requer **Node 22.13+**. Os dados ficam em SQLite nativo do Node (`node:sqlite`), sem banco externo.

```bash
cd marketing-office-ai
npm install
cp .env.example .env.local      # opcional: chaves de IA, senha
npm run dev                     # http://localhost:3000
```

Produção:

```bash
npm run build
npm start                       # usa $PORT (padrão 3000)
```

Testes:

```bash
npm run typecheck
npm test                        # 15 testes unitários (Vitest), sempre em modo demonstração
npm run build && npm start &    # depois:
BASE_URL=http://localhost:3000 npm run e2e   # 8 verificações de ponta a ponta (Playwright)
```

## Variáveis de ambiente

| Variável | Para quê |
|---|---|
| `ANTHROPIC_API_KEY` | Ativa a IA via Anthropic (Claude). |
| `ANTHROPIC_MODEL` | Modelo usado. Padrão: `claude-opus-5-5`. |
| `AI_GATEWAY_API_KEY` | Ativa a IA via Vercel AI Gateway. |
| `AI_GATEWAY_MODEL` | Padrão: `anthropic/claude-sonnet-5-5`. |
| `OPENAI_API_KEY` | Ativa a IA via OpenAI. |
| `OPENAI_MODEL` | Padrão: `gpt-4.1-mini`. |
| `FREE_AI` | `off` desliga a IA gratuita (Pollinations). Ligada por padrão. |
| `FREE_AI_MODEL` | Modelo da IA gratuita. Padrão: `openai`. |
| `AI_PROVIDER` | `auto` (padrão: provedores com chave primeiro; sem chave, a IA gratuita), `anthropic`, `gateway`, `openai`, `free` ou `demo`. Quando definida, vale mais que a escolha feita na tela. |
| `DATA_DIR` | Pasta do banco SQLite. Padrão: `./data`. |
| `APP_PASSWORD` | Se definida, exige senha para abrir o painel e chamar a API. |
| `SESSION_SECRET` | Assina o cookie de sessão. Obrigatória junto com `APP_PASSWORD`. |
| `MOA_STATE_URL`, `MOA_STATE_KEY`, `MOA_STATE_SECRET` | Persistência no Supabase, para hospedagem sem disco (Vercel). |

As chaves ficam **somente no servidor**. O navegador recebe apenas se cada provedor está configurado e qual modelo usa.

## O que funciona sem configurar nada, e o que depende de configuração externa

**Funciona sem configuração**: todo o escritório, projetos, tarefas, conversas, notificações, Central de Comando, contratação e edição de agentes, persistência e login.
Sem chave de IA, o app roda em **modo demonstração**. Isso fica claro em toda a interface: há um selo no topo e um aviso no escritório, cada entrega e mensagem vem marcada com "Demonstração", e o texto abre com o aviso "⚠️ Modo demonstração". As respostas são modelos de estrutura por departamento, não texto gerado por IA.

**IA gratuita, sem cadastro**: sem nenhuma chave, os agentes usam o serviço público gratuito [Pollinations](https://pollinations.ai) (`text.pollinations.ai`). Não precisa de conta nem de pagamento, mas os textos dos pedidos são enviados a esse terceiro, a qualidade e a disponibilidade não são garantidas e há limite de uso. Se ele falhar, a resposta sai em modo demonstração com aviso. Para desligar, use `FREE_AI=off` ou escolha outro provedor em Configurações.

**Depende de configuração externa**: IA paga com mais qualidade. É preciso uma das chaves acima e uma conta com crédito no provedor. Depois de configurar, use **Configurações → Testar conexão**. Se o provedor recusar a chamada (chave inválida, sem crédito, limite atingido), a tarefa fica como **Falhou** com a mensagem do provedor e pode ser executada de novo.

## Hospedagem

**Versão no ar (Vercel):** os dados ficam salvos no Supabase pelas variáveis `MOA_STATE_URL`, `MOA_STATE_KEY` e `MOA_STATE_SECRET`. Com elas, o SQLite roda em memória e o estado é gravado após cada alteração; veja `src/server/persist.ts` e a migração `marketing_office_ai_state`, que cria a tabela `moa_state` e as funções `moa_get_state`/`moa_put_state`, que exigem segredo. Na Vercel, o AI Gateway autentica sozinho pelo OIDC do projeto: basta a conta ter crédito ou cartão cadastrado.

**Servidor próprio:** sem essas variáveis, os dados ficam num arquivo SQLite, então é preciso disco persistente.

Servem, por exemplo, Render ou Railway com volume, uma VPS ou Docker, rodando `npm start`.

## Estrutura

```
src/app/            páginas (/, /central, /projetos, /comunicacao, /equipe, /configuracoes, /login) e API (src/app/api)
src/components/     escritório (office/: canvas, sprites, cenário, painéis), formulários, chat, cartões
src/server/         banco (db.ts), acesso a dados (repo.ts), regras (services.ts), IA (ai/: provedores, prompts, demonstração)
src/lib/            tipos, departamentos, cliente da API
tests/              Vitest (office.test.ts) e Playwright (e2e.mjs)
```
