import '@fontsource-variable/archivo'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AssistPanel, ManualTab, useAssist } from './Assist'
import { MarketChart } from './Chart'
import { Decision, Dir, SignalDetail } from './Decision'
import { api, clock, dateOf, money, pct, price, stamp, useFetch, useLiveState } from './lib'
import { BacktestTab, Config, DemoDialog, Events, Integration, Modal, PerformanceTab, Signals, Trades } from './Tabs'
import type { ChartData, Meta, ScanResult, State } from './types'
import './styles.css'

const TABS = { Operações: Trades, Sinais: Signals, 'Minhas entradas': ManualTab, Backtest: BacktestTab, Desempenho: PerformanceTab, Configuração: Config, Integração: Integration, Eventos: Events }
const ROBOT = { rodando: 'Rodando', pausado: 'Pausado', parado: 'Parado' }
const CONN: Record<string, string> = { online: 'Online', instavel: 'Instável', offline: 'Offline', desligada: 'Desligada', conectando: 'Conectando' }

function App() {
  const { state, linked, setState } = useLiveState()
  const meta = useFetch<Meta>('/meta', linked).data
  const [picked, setPicked] = useState('')
  const [tab, setTab] = useState<keyof typeof TABS>('Operações')
  const [demo, setDemo] = useState(false)
  const [scan, setScan] = useState<ScanResult[] | null>(null)
  const [busy, setBusy] = useState('')
  const [toast, setToast] = useState<{ text: string; bad: boolean } | null>(null)
  const timer = useRef(0)
  const notify = useCallback((text: string, bad = false) => {
    setToast({ text, bad }); clearTimeout(timer.current); timer.current = window.setTimeout(() => setToast(null), bad ? 8000 : 4000)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])

  const assist = useAssist(state, setState, notify)

  const asset = state ? (state.assets.includes(picked) ? picked : state.assets[0]) : ''
  const w = state?.watch[asset]
  const chart = useFetch<ChartData>(asset ? `/chart?asset=${encodeURIComponent(asset)}` : null, `${state?.source.key}${w?.forming?.t}${state?.rev}`)

  if (!state || !meta || !w) return <main className="boot"><h1>Robô Trader IA</h1><p>{linked ? 'Carregando…' : 'Conectando ao robô. Se demorar, verifique sua internet ou se o servidor está em execução.'}</p></main>

  const command = async (name: string) => {
    setBusy(name)
    try { setState(await api<State>(`/robot/${name}`, 'POST')) } catch (e) { notify((e as Error).message, true) } finally { setBusy('') }
  }
  const analyze = async () => {
    setBusy('scan')
    try { setScan(await api<ScanResult[]>('/analyze', 'POST')) } catch (e) { notify((e as Error).message, true) } finally { setBusy('') }
  }
  const { stats, risk, settings: s, source } = state
  const Tab = TABS[tab]
  return (
    <>
      <header className="top">
        <h1>Robô Trader IA</h1>
        <ul className="status">
          <li><span>Conta</span><b>Simulação</b></li>
          <li className={`robot-${state.robot}`}><span>Robô</span><b>{ROBOT[state.robot]}</b></li>
          <li className={`conn-${linked ? state.connection.status : 'offline'}`} title={state.connection.last_ok ? `Última resposta: ${stamp(state.connection.last_ok)}` : ''}>
            <span>Dados</span><b>{linked ? CONN[state.connection.status] : 'Painel desconectado'}</b></li>
          <li><span>IQ Option</span><b>{state.assist.enabled ? 'Você opera' : 'Sem integração'}</b></li>
        </ul>
        <div className="controls">
          <button className="primary" disabled={!!busy || state.robot === 'rodando'} onClick={() => command('start')}>INICIAR ROBÔ</button>
          <button disabled={!!busy || state.robot !== 'rodando'} onClick={() => command('pause')}>PAUSAR ROBÔ</button>
          <button className="danger" disabled={busy === 'stop'} onClick={() => command('stop')}>PARAR TUDO</button>
          <button aria-pressed={state.assist.enabled} onClick={assist.toggle}>{state.assist.enabled ? 'DESLIGAR AVISOS' : 'MODO ASSISTIDO'}</button>
          <button onClick={() => setDemo(true)}>MODO DEMONSTRAÇÃO</button>
          <button disabled={!!busy} onClick={analyze}>{busy === 'scan' ? 'ANALISANDO…' : 'ANÁLISE DO MERCADO'}</button>
        </div>
      </header>

      <div className={`origin ${source.kind}`}>
        <b>{source.label}</b><span>{source.name}</span><span className="num">{source.kind === 'real' ? clock(state.clock) : `${dateOf(state.clock)} ${clock(state.clock)}`}</span>
        {source.progress != null && <span>{source.finished ? 'Reprodução concluída' : `${pct(source.progress, 0)} reproduzido`}</span>}
      </div>
      {risk.blocked && <div className="blocked" role="alert">{risk.reason}</div>}

      {state.assist.enabled && <AssistPanel state={state} assist={assist} />}
      <main>
        <section className="kpis" aria-label="Resumo da conta de simulação">
          <div><span>Saldo simulado</span><b className="num">{money(risk.balance)}</b><small>IQ Option: indisponível</small></div>
          <div><span>Lucro e prejuízo</span><b className={`num ${stats.pnl > 0 ? 'pos' : stats.pnl < 0 ? 'neg' : ''}`}>{money(stats.pnl, true)}</b><small>hoje {money(risk.pnl_today, true)}</small></div>
          <div><span>Operações</span><b className="num">{stats.total}</b><small>{stats.open} em aberto</small></div>
          <div><span>Vencedoras</span><b className="num">{stats.wins}</b><small>{stats.ties} empates</small></div>
          <div><span>Perdedoras</span><b className="num">{stats.losses}</b><small>{stats.voided} anuladas</small></div>
          <div title={stats.validation.text}><span>Taxa de acerto</span><b className="num">{pct(stats.validation.win_rate)}</b><small>empata em {pct(stats.validation.breakeven)}</small></div>
        </section>

        <div className="desk">
          <nav className="panel assets" aria-label="Ativos">
            {state.assets.map((a) => {
              const x = state.watch[a]
              return (
                <button key={a} aria-current={a === asset} onClick={() => setPicked(a)}>
                  <span className="a-name">{a}</span><span className="num a-price">{price(x.price)}</span>
                  {x.signal ? <Dir d={x.signal.direction} /> : <span className="dir none">{x.quality ? 'SEM DADOS' : '—'}</span>}
                  <span className={`num ${x.change_pct == null ? '' : x.change_pct >= 0 ? 'pos' : 'neg'}`} title="Variação nas últimas 60 velas">{x.change_pct == null ? '—' : pct(x.change_pct / 100, 2)}</span>
                </button>)
            })}
            <Limits state={state} />
          </nav>
          <section className="panel" aria-label="Gráfico">
            <MarketChart data={chart.data?.asset === asset ? chart.data : null} forming={w.forming} />
          </section>
          <Decision asset={asset} w={w} state={state} />
        </div>

        <section className="panel lower">
          <div className="tabs" role="tablist">{(Object.keys(TABS) as (keyof typeof TABS)[]).map((t) => (
            <button key={t} role="tab" aria-selected={t === tab} onClick={() => setTab(t)}>{t}</button>))}</div>
          <div role="tabpanel" aria-label={tab}><Tab state={state} meta={meta} notify={notify} /></div>
        </section>
        <p className="note foot">Ferramenta de estudo. Opções de curto prazo têm alto risco de perda e resultados simulados não garantem resultados futuros. Valor por operação: {money(s.stake)}, sem Martingale.</p>
      </main>

      {demo && <DemoDialog state={state} meta={meta} notify={notify} close={() => setDemo(false)} />}
      {scan && <Modal title="Análise do mercado" close={() => setScan(null)}>
        <p className="context">Leitura de {source.label.toLowerCase()}. Não registra sinal nem abre operação.</p>
        <div className="scan">{scan.map((x) => <article key={x.asset}><h3>{x.asset}</h3>{x.ok ? <SignalDetail s={x} /> : <p className="summary">Sem análise: {x.problem}.</p>}</article>)}</div>
      </Modal>}
      {toast && <div className={`toast ${toast.bad ? 'bad' : ''}`} role="status">{toast.text}</div>}
    </>
  )
}

function Limits({ state: { risk, settings: s } }: { state: State }) {
  const rows: [string, number, number, string][] = [
    ['Perda do dia', Math.max(0, -risk.pnl_today), s.daily_loss_limit, `${money(Math.max(0, -risk.pnl_today))} de ${money(s.daily_loss_limit)}`],
    ['Operações do dia', risk.trades_today, s.max_trades_day, `${risk.trades_today} de ${s.max_trades_day}`],
    ['Exposição', risk.exposure, s.max_exposure, `${money(risk.exposure)} de ${money(s.max_exposure)}`],
  ]
  return (
    <div className="limits"><h2>Limites de risco</h2>
      {rows.map(([label, v, max, text]) => (
        <div key={label}><span>{label}</span><span className="num">{text}</span>
          <meter min={0} max={max} value={v} high={max * 0.8} optimum={0} aria-label={label} /></div>))}
      <div><span>Intervalo mínimo</span><span className="num">{s.min_interval_s}s</span></div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)

if (import.meta.env.PROD) navigator.serviceWorker?.register('/sw.js').catch(() => {})
