# Robô Trader IA

Analisa o mercado em tempo real, gera sinais CALL, PUT ou SEM ENTRADA com explicação, e opera em **simulação** com gerenciamento de risco. Inclui painel, backtest e validação estatística.

> **Não opera na IQ Option.** Não foi encontrada API oficial da corretora ([detalhes](docs/INTEGRACAO_IQOPTION.md)). Toda operação é fictícia, e o programa não pede senha.
>
> **Não há vantagem comprovada.** Nos dados reais testados, nenhuma das cinco estratégias superou os 55,6% de acerto necessários com payout de 80%: EUR/USD de 1 hora (2017–2018) e 80 mil velas de 1 minuto da Binance (dezembro de 2026), onde o acerto ficou entre 39% e 49%. Use para estudar, não como promessa de ganho.

## Instalar e executar

Requisitos: Python 3.11+ e Node 22.13+.

| Sistema | Comando |
|---|---|
| Linux / macOS | `./iniciar.sh` |
| Windows | `iniciar.bat` |

Abra **http://127.0.0.1:8000**. O robô começa parado, em simulação.

<details><summary>Passo a passo manual</summary>

```bash
python3 -m venv .venv && . .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r backend/requirements.txt
(cd frontend && npm ci && npm run build)
cd backend && uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Para desenvolver o painel com recarga automática, deixe o backend rodando e use `npm run dev` em `frontend/` (http://127.0.0.1:5173).
</details>

## Primeiros passos

1. **INICIAR ROBÔ** acompanha os preços ao vivo e analisa cada vela fechada.
2. Aba **Backtest** → *Obter dados históricos*: baixe preços reais, importe um CSV ou gere dados sintéticos.
3. **MODO DEMONSTRAÇÃO** troca entre preços ao vivo e reprodução de um histórico.

| Botão | Efeito |
|---|---|
| INICIAR ROBÔ | Analisa e abre operações simuladas |
| PAUSAR ROBÔ | Continua analisando e registrando sinais, sem novas entradas |
| PARAR TUDO | Encerra sinais e coleta; as operações abertas são liquidadas na expiração |
| MODO DEMONSTRAÇÃO | Escolhe a origem dos preços e reinicia a conta simulada |
| ANÁLISE DO MERCADO | Leitura imediata de todos os ativos, sem registrar nem operar |

## Modo assistido (usar com a IQ Option)

O robô avisa e **você** opera na corretora. Ele não acessa sua conta.

1. Em **Configuração**, prefira Kraken com EUR/USD ou GBP/USD e velas de 5 minutos, que dão mais tempo para agir.
2. Clique em **MODO ASSISTIDO**, permita as notificações e clique em **INICIAR ROBÔ**.
3. No aviso (som, notificação e cartão com contagem regressiva), abra a IQ Option e faça a entrada, de preferência na conta de treinamento.
4. Clique em **Entrei** e depois informe o resultado em *Minhas entradas*. Os limites diários valem para essas entradas: ao atingi-los, os avisos param.

Os avisos só existem com preços reais ao vivo. **Não use em ativos OTC**: os preços deles são da própria corretora e o sinal não vale. O painel precisa ficar aberto para tocar o som.

## Versão para celular (por link)

A pasta também é um projeto da Vercel (`vercel.json`, `api/`, `backend/app/cloud.py`). O mesmo motor roda sob demanda e **a sessão fica salva só no navegador**: limpar os dados do site apaga tudo, e cada aparelho tem a sua. O robô só analisa com a página aberta e a tela ligada. Não há replay, envio de CSV nem aprendizado de máquina; o backtest usa até 5.000 velas recentes por ativo.

## Fontes de preço

Somente APIs públicas e documentadas, sem chave: **Binance** (padrão), **Kraken** (inclui EUR/USD e GBP/USD) e **Coinbase** (só histórico, porque suas velas chegam com minutos de atraso). Os preços diferem dos da IQ Option, sobretudo em ativos OTC. O painel sempre mostra se os dados são reais ao vivo, históricos ou sintéticos.

## Como decide

Nove fatores votam de −1 (PUT) a +1 (CALL): EMA 9/21, SMA 50, MACD, RSI (força e extremo), Bollinger, suporte/resistência, padrões de velas e estrutura de topos e fundos. A pontuação é a soma ponderada, de 0 a 100. Ela mede **concordância entre indicadores, não probabilidade de acerto**.

Não há entrada quando a pontuação é baixa, os indicadores se contradizem, a volatilidade é extrema, há choque de preço ou falta tendência. Com dados incompletos, com lacunas ou atrasados, nenhum sinal é gerado.

A análise é um sistema especialista com regras explícitas. Há também um filtro de aprendizado de máquina opcional: ele só atua se for aprovado fora da amostra, e apenas veta sinais.

## Risco

Valor fixo por operação, limite de perda diária com bloqueio até o dia seguinte, limites de operações e de exposição, intervalo mínimo e proteção contra duplicidade (também no banco). Não existe Martingale. Em dia negativo, o sistema recusa aumentar o valor ou afrouxar limites.

## Backtest

- Decide com a vela fechada, entra na **abertura da seguinte** com deslizamento contra a operação e sai no fechamento da expiração.
- Usa a mesma função de decisão do robô; um teste confere que ambos produzem operações idênticas.
- Compara a taxa de acerto com o ponto de equilíbrio, com intervalo de 95% e correção por múltiplas estratégias. Exige ao menos 100 operações.

## Estrutura

```
backend/app/
  main.py          API e WebSocket        engine.py     ciclo do robô
  backtest.py      backtest               risk.py       gerenciamento de risco
  db.py            SQLite                 models.py     configuração e liquidação
  analysis/        indicadores, estratégias, explicação, validação, filtro
  sources/         Binance, Coinbase, Kraken, reprodução, CSV
  brokers/         simulador e encaixe da IQ Option (bloqueado)
backend/tests/     testes automatizados
frontend/src/      painel React
docs/              integração com a IQ Option
```

O banco fica em `backend/data/robo.db`. Documentação da API: http://127.0.0.1:8000/docs

| Variável | Padrão | Uso |
|---|---|---|
| `ROBO_DB` | `backend/data/robo.db` | Caminho do banco |
| `ROBO_TZ` | `America/Sao_Paulo` | Fuso que define o "dia" dos limites |
| `ROBO_HOSTS` | `localhost,127.0.0.1` | Endereços aceitos |

O programa **não tem login**: mantenha-o em `127.0.0.1` e não o exponha na internet. Execute uma única instância por banco.

## Testes

```bash
cd backend && python -m pytest
```
