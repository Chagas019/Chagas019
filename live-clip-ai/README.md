# LIVE CLIP AI

Plataforma que acompanha transmissões ao vivo, encontra os melhores momentos com IA e entrega cortes prontos para TikTok, Reels e Shorts — com legendas, enquadramento vertical e títulos sugeridos.

```
Entrar → Conectar a live → INICIAR MONITORAMENTO → a IA trabalha em segundo plano → revisar → BAIXAR VÍDEO
```

## Como funciona

```
 fonte (YouTube · Twitch · HLS/MP4/SRT/RTSP · arquivo · RTMP do OBS)
   │  yt-dlp resolve o endereço público da mídia (YouTube/Twitch)
   ▼
 FFmpeg (worker) ── grava trechos de 30 s + quadro de prévia a cada 4 s
   ▼
 trecho → áudio 16 kHz → métricas medidas (intensidade, planicidade espectral) 
        → transcrição com tempos por palavra (Whisper / API compatível)
   ▼
 janela de 60 s → Claude analisa transcrição + eventos de áudio
        → momentos com nota 0–100, categoria, título, descrição, motivo, palavras-chave
   ▼
 corte gerado (com margem) + thumbnail → editor → renderização FFmpeg (ASS + crop) → MP4
   ▼
 fim da live → seleção automática dos N melhores (padrão 15)
```

* **API** (`server/index.js`): Fastify, autenticação por sessão (cookie httpOnly, senha com scrypt), REST para o painel.
* **Worker** (`server/worker.js`): processo separado que captura as lives e executa a fila de tarefas (SQLite). Continua rodando com o navegador fechado; se reiniciar, retoma as capturas e as tarefas pendentes.
* **Banco**: SQLite nativo do Node 22 (`users`, `sessions`, `streams`, `segments`, `moments`, `exports`, `jobs`).
* **Armazenamento**: disco local em `DATA_DIR/storage` (trechos, cortes, thumbnails, exportações).
* **Frontend** (`web/`): React + Vite, tema escuro, responsivo, servido pela própria API depois do build.

### O que a IA considera

| Sinal | De onde vem |
|---|---|
| Picos de intensidade sonora | medido no áudio (dB acima da média da própria live) |
| Aplausos / comemoração | medido: ruído de banda larga sustentado (planicidade espectral) |
| Risadas | transcrição ("kkkk", "haha", "[risos]") + contexto |
| Frases de impacto, emoção na voz, reações inesperadas, mudança de assunto, potencial viral | Claude, a partir da transcrição com tempos e dos eventos de áudio |

Cada momento recebe nota de relevância (0–100), título, descrição, início, fim, motivo e sinais. O modelo é instruído a não inventar falas e a devolver lista vazia quando nada merece corte.

**Sem chave de IA**, a plataforma continua funcionando só com os sinais medidos de áudio — e cada corte aparece marcado como **"Detecção por áudio"**, com o motivo numérico (ex.: "+35 dB acima da média por 6 s"). Nada é apresentado como análise de IA se não foi.

## Rodar localmente

Requisitos: **Node 22.13+**, **FFmpeg** (com libass), **yt-dlp** (para YouTube/Twitch).

```bash
cd live-clip-ai
cp .env.example .env        # preencha ANTHROPIC_API_KEY e OPENAI_API_KEY
npm install
npm run build               # gera o painel em web/dist
npm start                   # API + worker → http://localhost:8080
```

Desenvolvimento do painel com recarga automática: `npm start` em um terminal e `API_PORT=8080 npm run dev:web` em outro (http://localhost:5173).

Testes: `npm test` (inclui uma renderização real com FFmpeg).

### Docker

```bash
cp .env.example .env
docker compose up -d --build
```

O volume `liveclip-data` guarda banco e vídeos.

### Vercel (nuvem)

`vercel.json` publica dois pedaços a partir do mesmo `Dockerfile`:

* **serviço `web`** (contêiner): API + painel, com `LIVECLIP_ROLE=api`;
* **daemon `worker`** (processo contínuo, 2 GiB): captura com FFmpeg/yt-dlp, análise e renderização.

Como os dois não compartilham disco, a Vercel usa **PostgreSQL** (`DATABASE_URL`, aqui um esquema `liveclip` com usuário próprio no Supabase) e **Vercel Blob** (`BLOB_READ_WRITE_TOKEN`) para cortes, thumbnails e exportações. A IA usa o **Vercel AI Gateway** com o token OIDC que a Vercel entrega ao worker (sem chave). Variáveis usadas: `DATABASE_URL`, `BLOB_READ_WRITE_TOKEN`, `LIVECLIP_ROLE=api`, `DATA_DIR=/tmp/liveclip`, `SEGMENT_RETAIN_SECONDS=2700`, `MAX_CAPTURE_HEIGHT=720`, `AI_VIA_GATEWAY=true`, `SECURE_COOKIES=true`.

Limites na Vercel: sem envio de arquivo (limite de 4,5 MB por requisição) e sem RTMP (o worker não recebe conexões); trechos brutos com mais de 45 min são apagados do disco temporário do worker depois de analisados.

### Render (nuvem)

O `render.yaml` na raiz do repositório já descreve o serviço `live-clip-ai` (Docker, disco persistente de 20 GB em `/data`, health check em `/api/health`).

1. Render → **New → Blueprint** → escolha este repositório (e o branch onde está o `live-clip-ai`).
2. Selecione o serviço **live-clip-ai** e preencha `ANTHROPIC_API_KEY` e `OPENAI_API_KEY` quando pedir.
3. Aguarde o build e abra a URL `*.onrender.com`. A primeira conta criada vira a sua.

Observações do Render: o plano precisa ser pago (*Starter* ou acima) por causa do disco; RTMP fica desativado (o Render só expõe HTTP); e o YouTube costuma bloquear downloads vindos de IPs de data center — para lives próprias prefira enviar a gravação ou usar uma fonte HLS/SRT.

### Versão sem servidor (navegador)

`standalone/index.html` é a mesma ideia rodando inteira no navegador, publicada como página do Claude: envia-se a gravação da live, a análise de áudio roda localmente, o Claude da página avalia cada momento a partir de quadros do vídeo e das métricas de áudio, e o corte final (formato, título, legenda digitada) é renderizado no próprio navegador. Limites: precisa da aba aberta, não captura links de YouTube/Twitch nem RTMP e não faz transcrição automática.

## Integrações — o que falta para ativar cada uma

A página **Integrações** mostra o estado real do servidor. Resumo:

| Recurso | Requisito |
|---|---|
| Captura, recorte, renderização | FFmpeg |
| YouTube / Twitch | `yt-dlp` instalado; apenas transmissões **públicas** |
| Fonte de vídeo direta (HLS, MP4, SRT, RTSP, RTMP remoto) e envio de gravação | FFmpeg |
| RTMP próprio (OBS) | `RTMP_ENABLED=true`, `RTMP_PUBLIC_HOST` e a faixa `RTMP_PORT_RANGE` liberada no firewall |
| Transcrição / legendas | `OPENAI_API_KEY` (Whisper) ou `TRANSCRIPTION_BASE_URL` para um Whisper próprio |
| Análise de contexto com IA | `ANTHROPIC_API_KEY` (modelo padrão `claude-opus-5-5`) |

### RTMP próprio
Cada transmissão RTMP recebe porta e chave exclusivas. No OBS: *Configurações → Transmissão → Personalizado*, cole servidor e chave. Para transmitir ao mesmo tempo para a sua plataforma e para cá, use o plugin *Multiple RTMP outputs*. Publicações com chave errada são derrubadas e a porta volta a aguardar.

## Direitos autorais e termos das plataformas

* O usuário precisa confirmar que é o titular da transmissão ou tem autorização antes de iniciar.
* Transmissões privadas, só para membros, pagas ou que exigem login são recusadas (`availability` do yt-dlp).
* O caminho recomendado para o próprio conteúdo é o **RTMP próprio** (o vídeo sai direto do seu OBS).
* Baixar conteúdo do YouTube/Twitch pode contrariar os termos dessas plataformas quando você não é o dono do conteúdo. Use apenas com conteúdo seu ou licenciado.

## Limites conhecidos / próximos passos

* RTMP via FFmpeg em modo *listen* aceita uma conexão por porta; para muitos canais simultâneos, troque por um servidor de mídia (MediaMTX / nginx-rtmp) apontando para a fonte "link de vídeo".
* Armazenamento local; para escalar horizontalmente, mova `storage/` para S3/R2 e a fila para Redis/Postgres (a interface de jobs está isolada em `server/lib/db.js`).
* Publicação direta no TikTok/Instagram/YouTube exige aprovação de app em cada plataforma — hoje a entrega é por download do MP4.
