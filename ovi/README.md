# OVI 👀

Assistente pessoal com inteligência artificial, voz e memória. Na tela, ele é um par de olhos vivendo dentro de um aparelhinho preto.

## Começar (no seu computador)

Precisa do [Node.js](https://nodejs.org) 20.9 ou mais novo.

```bash
cd ovi
npm install
npm run build
npm start          # abra http://localhost:3210
```

Na primeira vez, toque em **Conectar uma IA**, escolha o provedor, cole a chave e toque em **Testar conexão**.
A chave fica cifrada no servidor e nunca volta para o navegador. Quem preferir pode usar um arquivo `.env` (modelo em `.env.example`).

| Provedor | Onde criar a chave | Variável |
|---|---|---|
| Claude (já pesquisa na internet) | platform.claude.com/settings/keys | `ANTHROPIC_API_KEY` |
| OpenAI (também serve para a voz) | platform.openai.com/api-keys | `OPENAI_API_KEY` |
| Gemini | aistudio.google.com/apikey | `GEMINI_API_KEY` |
| Groq (também serve para a escuta) | console.groq.com/keys | `GROQ_API_KEY` |
| OpenRouter | openrouter.ai/keys | `OPENROUTER_API_KEY` |
| Vercel AI Gateway (exige cartão cadastrado) | vercel.com/dashboard/ai-gateway | `AI_GATEWAY_API_KEY` |
| Local: Ollama, LM Studio | não precisa | `OVI_LOCAL_URL` |

**Google Play e App Store:** os apps e o passo a passo estão em [`lojas/`](lojas/README.md).

## Usar

- **Falar:** toque no microfone e fale. Ele percebe quando você termina, responde falando e volta a ouvir. O X, o Esc ou o botão de som cortado interrompem.
- **Mandar um arquivo:** o clipe aceita foto, PDF e texto. O PDF é lido no seu aparelho e só o texto segue para a IA, com a conversa.
- **Copiar, editar, reenviar, compartilhar:** os botões ficam embaixo de cada mensagem e no topo da conversa.
- **Pedir coisas:** "me lembra daqui a 20 minutos de...", "marca dentista sexta às 15h", "cria uma lista de compras com...", "quanto é 15% de 830?", "guarda que eu prefiro...".
- **Arrastar para baixo** (ou tocar na barrinha azul de cima): a conversa em cartões. Resposta escrita abre os cartões sozinha; por voz, os olhos ficam na tela com legenda.
- **Arrastar para cima** (ou tocar na barrinha de baixo): relógio e atalhos (passe para o lado para ver todos).
- **Girar:** arraste de lado na tela, ou por qualquer borda, e solte. Com força, os olhos ficam tontos. Nas costas mora a bola mágica: pense numa pergunta e vire.
- **Câmera:** tire ou envie uma foto e pergunte sobre ela. Precisa de um modelo que enxergue imagens (Claude, GPT e Gemini enxergam). A foto vai só naquela mensagem e não fica guardada.
- **Foco:** gire o anel para escolher de 1 a 60 minutos. O aviso toca com o OVI aberto.
- **Sons:** chuva, mar, fogueira e vento, que dá para misturar. Silenciam sozinhos enquanto ele escuta.
- **Respirar:** ciclos de 4, 4 e 6 segundos junto com os olhos.
- **Tocar nos olhos:** um toque dá uma piscadela; cutucar demais irrita; segurar e mexer é carinho, e ele ronrona. Depois de 90 segundos parado ele dorme (ou use **Soneca**), e qualquer toque acorda.
- **Sacudir o celular:** ele fica tonto e, na tela dos dados, rola os dados. No iPhone, abra **Dados** e toque uma vez para liberar o sensor.
- **Desenhar:** o desenho vai para a IA adivinhar. Precisa de um modelo que enxergue imagens; o desenho não fica guardado.
- **Não pisque:** encare e toque só quando ele piscar de verdade. O recorde fica no aparelho.
- **Música:** deslize para tocar; vários dedos fazem acorde.
- **Dados:** dois dados em 3D.
- **Mandar no aparelho:** peça falando ou escrevendo: "liga a chuva e marca 25 minutos de foco", "abre o pinball", "volume em 40%", "silêncio", "vai dormir".
- **Meu dia:** um toque e ele resume agenda, pendências e clima.
- **Clima:** previsão de verdade, da [Open-Meteo](https://open-meteo.com) (gratuita para uso não comercial, sem chave). Digite a cidade ou use a localização; só a cidade ou a posição arredondada (cerca de 1 km) sai do OVI.
- **Mapa:** procure um lugar, toque na mira para ver onde você está ou peça "onde fica o Cristo Redentor?". A seta abre a rota no Google Maps. Dois dedos inclinam e giram, com prédios em 3D. O desenho vem do [OpenFreeMap](https://openfreemap.org) e a busca, do [OpenStreetMap](https://www.openstreetmap.org/copyright), ambos sem chave: o primeiro recebe a região que está na tela e o segundo, o que você procura.
- **Papagaio:** grave até 10 segundos e ele repete como esquilo, monstro, robô ou eco. A gravação não sai do aparelho.
- **Quiz:** cinco perguntas que a IA cria na hora sobre o tema que você quiser. Como é IA, alguma pode sair errada.
- **Viver uma história:** ele conta um trecho por vez e você escolhe o caminho pelos botões.
- **Cobrinha:** deslize o dedo (ou use as setas). As bordas dão a volta; só morder o próprio rabo acaba o jogo.
- **Hábitos:** um toque por dia, com sequência e recorde. Também vale contar na conversa: "treinei hoje".
- **Cuidar:** fome, energia e alegria que mudam com o relógio, mesmo com o app fechado. Arraste a comida até ele (ou toque nela), faça carinho e ponha para dormir. Jogar também alegra. Fica guardado neste navegador e ele nunca morre.
- **Dançar:** ele ouve a música do ambiente pelo microfone, acha a batida e dança. A análise é toda no aparelho.
- **Cenário:** neve, estrelas, vaga-lumes, aquário ou fogos atrás dos olhos, ou peça "põe neve".
- **Cor da capa:** nove cores (a padrão é fumê, translúcida), ou peça "deixa o aparelho rosa".
- **Jogo da velha** e **Repete comigo** (sequência de cores e notas, com recorde).
- **Botões na lateral do aparelho:** afundam, estalam e vibram (onde o celular permite).
  - Laranja: toque para falar, segure para abrir a câmera. Acende enquanto ele ouve.
  - Volume + e −: toque para mudar. Segure o + para falar e o − para ele dormir ou acordar.
  - Início, do outro lado: abre os atalhos ou volta para os olhos de qualquer tela. Segure para virar o aparelho.
- **Teclas vermelhas na tela:** a curva liga e desliga as respostas faladas (e interrompe a fala); o microfone começa a conversa.
- **Pesquisar, ler e comparar:** "resume esta página: ...", "notícias de tecnologia", "compara fones até R$ 300".
- **Preços:** cole o link de um produto. Ele confere duas vezes por dia e avisa quando cair ou chegar no valor que você quer. Nunca compra.
- **Rotinas:** pedidos que ele faz sozinho em dias e horas marcados, como um resumo toda manhã.
- **Gmail e Google Agenda:** lê, resume e prepara. Enviar, criar ou apagar só acontece quando você toca no botão do cartão.
- **Atividade:** o registro do que ele criou, mudou ou leu por você, e o que espera sua confirmação.
- **Notificações:** ative em Configurações para receber lembretes, rotinas e preços com o OVI fechado. No iPhone, instale antes na tela de início.
- **Pinball:** toque à esquerda ou à direita para as palhetas e segure a mola no canto direito para lançar. No teclado, as setas. Esc volta aos olhos.

Voz: por padrão usa o reconhecimento e a voz do próprio navegador (Chrome, Edge ou Safari, de graça). Em Configurações o dono pode trocar pelo servidor (OpenAI, Groq ou outro compatível), que funciona também no Firefox e soa mais natural.

## Publicar para usar no celular

O navegador do celular só libera o microfone em HTTPS, então o caminho é publicar. Defina no serviço de hospedagem:

- `OVI_SENHA`: sem ela, o OVI recusa qualquer acesso de fora do computador.
- `DATABASE_URL`: um Postgres (Neon, Supabase...). Obrigatório na Vercel. Em servidor com disco próprio, basta um volume na pasta `dados/`.
- `OVI_SEGREDO`: resultado de `openssl rand -hex 32`.
- A chave de um provedor de IA (ou cole depois, em Configurações).

- `CRON_SECRET`: resultado de `openssl rand -hex 32`. Protege o relógio que cuida de lembretes, rotinas e preços com o OVI fechado.

Na Vercel, o `vercel.json` já agenda o relógio (a cada 30 minutos) e a fila que acorda na hora certa. Em outro lugar, o próprio servidor ligado faz esse papel.

### Gmail e Google Agenda

Em Configurações → Google há o passo a passo para criar o "ID do cliente OAuth" e onde colar (ou use `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`). O endereço de redirecionamento é `https://SEU-SITE/api/google/volta`. Enquanto o app estiver "em teste" no Google, só os usuários de teste entram e a permissão vence a cada 7 dias; para abrir a qualquer pessoa, o Google exige verificação.

### Pesquisa na internet

O Claude usa a pesquisa própria. Os outros usam a Tavily, se houver chave, ou a Pesquisa Google pela chave do Gemini, dentro da cota dela.

Na Vercel, use `ovi` como *Root Directory*. Em servidor próprio, `npx next start -p $PORT` atrás de um proxy HTTPS que preserve o cabeçalho `Host`.

## Contas

No próprio computador (localhost, sem `OVI_SENHA`) não há login. Publicado, cada pessoa tem a sua conta, com conversas, memórias, agenda, hábitos e preferências separadas.

1. **Dono:** ao abrir o site pela primeira vez, crie a sua conta informando a `OVI_SENHA`. Ela só vale essa vez, e o que já existia no banco fica com você.
2. **Convidar:** em Configurações → Pessoas, gere um link (uma pessoa, 7 dias). Ali também dá para abrir ou fechar o cadastro, definir o limite diário de mensagens e remover contas.
3. **Senha esquecida:** cada conta recebe um código de recuperação no cadastro. Com `RESEND_API_KEY` e `OVI_EMAIL_DE`, também chega um link por e-mail.
4. **Dono sem senha e sem código:** no banco, rode `update ovi_usuarios set senha = null where id = 'dono'; delete from ovi_sessoes where usuario_id = 'dono'` e crie a conta de novo com a `OVI_SENHA`; os dados continuam lá.

Só o dono mexe em chaves, provedor e limites. Em Perfil, cada um baixa os próprios dados, apaga tudo ou exclui a conta. A página `/privacidade` explica o que é guardado; antes de abrir para o público, peça a revisão de um advogado e defina `OVI_CONTATO`.

O banco se atualiza sozinho na primeira visita de uma versão nova, só acrescentando tabelas e colunas. Mesmo assim, faça um backup antes.

## Limites conhecidos

- Com o OVI fechado, os avisos dependem das notificações do sistema, que podem atrasar com economia de bateria. Sem ativá-las, aparecem na próxima abertura.
- Preços: muitas lojas grandes bloqueiam leitura automática. O OVI só vigia quando consegue ler o preço declarado pela página, e avisa quando não consegue.
- Ele não faz compras nem pagamentos.
- A conversa por voz é por turnos: para interromper uma resposta, use o botão. Não é uma ligação simultânea.
- A agenda do OVI e o Google Agenda são separados: ele lê e cria nos dois, mas não copia um no outro.
- PDF só com imagem (digitalizado) não é lido: não há reconhecimento de texto em imagem de PDF. Word e planilhas também não entram; salve como PDF.
- Sem internet, abrem jogos, desenho, foco, sons e respiração. A conversa precisa de internet.

## Por dentro

Next.js + TypeScript + Tailwind, com Postgres (embutido via PGlite em `dados/`, ou externo).

| Onde | O quê |
|---|---|
| `src/componentes/Olhos.tsx`, `desenho.ts` | Os olhos: vetor traçado da imagem original e suas animações |
| `src/componentes/Aparelho.tsx` | O aparelho: gestos, atalhos, volume. `Spinner.tsx` e `Pinball.tsx` são os brinquedos; `Funcoes.tsx` tem câmera, foco, sons, respiração e as costas; `Brincadeiras.tsx` tem desenho, não pisque, música e dados; `Novidades.tsx` tem velha, genius, papagaio e clima; `Quiz.tsx`, `Cobrinha.tsx`, `Mapa.tsx`, `TelaCapa.tsx` e `Habitos.tsx` |
| `src/ganchos/useGiro.ts` | Física do giro em 3D |
| `src/componentes/Solido.tsx` | Corpo do aparelho em 3D (three.js): plástico, peças de dentro e botões. Sem WebGL, fica o desenho simples em CSS |
| `src/ganchos/useOvi.ts` | Estado da conversa; é dele que sai o estado dos olhos |
| `src/ganchos/vozEntrada.ts`, `vozSaida.ts` | Microfone, detecção de silêncio e fila de fala |
| `src/lib/servidor/ia/` | Provedores de IA. Um novo compatível com a OpenAI é uma linha em `catalogo.ts` e outra em `cofre.ts` |
| `src/lib/servidor/ferramentas.ts` | O que a IA pode fazer: agenda, memória, contas, pesquisa |
| `src/lib/servidor/acesso.ts`, `contas.ts`, `senhas.ts`, `limites.ts` | Sessão, contas, senhas e limites. Toda rota passa por `rota()` ou `rotaAberta()` |
| `relogio.ts`, `fila.ts`, `rotinas.ts`, `precos.ts`, `push.ts` (em `src/lib/servidor/`) | Segundo plano e notificações |
| `acoes.ts`, `google.ts`, `rede.ts`, `links.ts` (idem) | Confirmações e registro, Google, e a proteção ao abrir páginas |
| `src/proxy.ts` | Política de conteúdo (CSP) |
| `public/sw.js` | Abrir sem internet: guarda só arquivos do app |
| `src/app/api/` | Rotas do backend |

```bash
npm run typecheck && npm test      # tipos e lógica
npm run build && npm run test:contas   # contas, isolamento e segurança da API
npm run test:avancado               # ferramentas, confirmações, preços, rotinas, Google e notificações
node testes/e2e.mjs                # navegador + IA de verdade (veja o topo do arquivo)
```

Backup: com o OVI fechado, copie a pasta `dados/` inteira.
