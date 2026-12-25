import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { EquityChart } from './Chart'
import { Dir, SignalDetail } from './Decision'
import { CLOUD, cloudDatasets } from './cloud'
import { api, dateOf, KIND, money, pct, price, stamp, STATUS, useFetch, VERDICT } from './lib'
import type { Backtest, Dataset, Gate, Meta, MLReport, Performance, Settings, Signal, State, Trade, Validation } from './types'

export type Notify = (text: string, bad?: boolean) => void
interface Props { state: State; meta: Meta; notify: Notify }

const Pnl = ({ v }: { v: number | null }) => v == null ? <>—</> : <span className={v > 0 ? 'pos' : v < 0 ? 'neg' : ''}>{money(v, true)}</span>
const Badge = ({ v }: { v: Validation }) => <span className={`badge ${v.status}`} title={v.text}>{VERDICT[v.status]}</span>
const Empty = ({ children }: { children: ReactNode }) => <p className="empty">{children}</p>
const nameOf = (meta: Meta, id: string) => meta.strategies.find((s) => s.id === id)?.name ?? id

export function Trades({ state, meta }: Props) {
  const { data, error } = useFetch<Trade[]>('/trades', state.rev)
  if (error) return <Empty>{error}</Empty>
  if (!data?.length) return <Empty>Nenhuma operação simulada nesta conta. Elas aparecem aqui quando o robô encontra uma entrada.</Empty>
  return (
    <div className="table"><table>
      <thead><tr><th>Entrada</th><th>Ativo</th><th>Direção</th><th>Estratégia</th><th className="r">Pontos</th><th className="r">Valor</th><th className="r">Preço de entrada</th><th className="r">Preço final</th><th>Expiração</th><th>Resultado</th><th className="r">Lucro/prejuízo</th><th>Dados</th></tr></thead>
      <tbody>{data.map((t) => (
        <tr key={t.id}>
          <td className="num">{stamp(t.opened_at)}</td><td>{t.asset}</td><td><Dir d={t.direction} /></td><td>{nameOf(meta, t.strategy)}</td>
          <td className="r num">{Math.round(t.score)}</td><td className="r num">{money(t.stake)}</td><td className="r num">{price(t.entry_price)}</td>
          <td className="r num">{price(t.exit_price)}</td><td className="num">{stamp(t.expires_at)}</td>
          <td title={t.note}><span className={`result ${t.status}`}>{STATUS[t.status]}</span></td><td className="r num"><Pnl v={t.pnl} /></td><td>{KIND[t.data_kind]}</td>
        </tr>))}</tbody>
    </table></div>
  )
}

export function Signals({ state }: Props) {
  const [only, setOnly] = useState(false)
  const [open, setOpen] = useState<number | null>(null)
  const { data, error } = useFetch<Signal[]>(`/signals?limit=150&only_entries=${only}`, state.rev)
  const picked = data?.find((s) => s.id === open)
  return (
    <>
      <label className="check"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} />Mostrar só CALL e PUT</label>
      {error ? <Empty>{error}</Empty> : !data?.length ? <Empty>Nenhum sinal registrado. Inicie o robô para analisar cada vela fechada.</Empty> : (
        <div className={picked ? 'split' : ''}>
          <div className="table"><table>
            <thead><tr><th>Horário</th><th>Ativo</th><th>Sinal</th><th className="r">Pontos</th><th>Expiração</th><th>O que o robô fez</th><th></th></tr></thead>
            <tbody>{data.map((s) => (
              <tr key={s.id} className={s.id === open ? 'on' : ''}>
                <td className="num">{stamp(s.created_at)}</td><td>{s.asset}</td><td><Dir d={s.direction} /></td><td className="r num">{Math.round(s.score)}</td>
                <td className="num">{s.expiry_minutes} min</td><td className="wide">{s.action_note}</td>
                <td><button className="link" onClick={() => setOpen(s.id === open ? null : s.id!)}>{s.id === open ? 'Fechar' : 'Detalhes'}</button></td>
              </tr>))}</tbody>
          </table></div>
          {picked && <aside className="panel decision"><h2>{picked.asset}</h2><SignalDetail s={picked} /></aside>}
        </div>)}
    </>
  )
}

const FIELDS: [string, [keyof Settings, string, string, number][]][] = [
  ['Risco', [['stake', 'Valor por operação', 'Fixo. Nunca aumenta após perdas.', 0.01], ['daily_loss_limit', 'Limite de perda diária', 'Ao atingir, bloqueia até o dia seguinte.', 0.01],
    ['max_trades_day', 'Operações por dia', '', 1], ['max_exposure', 'Limite de exposição', 'Soma das operações abertas.', 0.01], ['min_interval_s', 'Intervalo entre operações (s)', '', 1]]],
  ['Análise', [['min_score', 'Pontuação mínima', 'De 40 a 95.', 1], ['expiry_candles', 'Expiração (velas)', '', 1]]],
  ['Condições simuladas', [['payout', 'Payout', '0,80 = ganho de 80% do valor.', 0.01], ['fee', 'Custo por operação', '', 0.01], ['slippage_bps', 'Deslizamento (pontos-base)', 'Piora o preço de entrada.', 0.1],
    ['initial_balance', 'Saldo inicial', '', 0.01], ['replay_delay_s', 'Ritmo da reprodução (s por vela)', '', 0.05]]],
]

export function Config({ state, meta, notify }: Props) {
  const [f, setF] = useState<Record<string, string>>({})
  const [assets, setAssets] = useState(state.settings.assets)
  const s = state.settings
  const get = (k: keyof Settings) => f[k] ?? String(s[k])
  const source = meta.sources.find((x) => x.id === get('live_source'))!
  const locked = state.robot !== 'parado'
  const save = async (e: FormEvent) => {
    e.preventDefault()
    const body: Record<string, unknown> = { assets, live_source: get('live_source'), timeframe: get('timeframe'), strategy: get('strategy') }
    for (const [, fields] of FIELDS) for (const [k] of fields) body[k] = Number(get(k))
    try { await api('/settings', 'PUT', body); setF({}); notify('Configuração salva.') } catch (x) { notify((x as Error).message, true) }
  }
  return (
    <form className="config" onSubmit={save}>
      <fieldset>
        <legend>Mercado ao vivo</legend>
        {locked && <p className="note">Pare o robô para trocar fonte, ativos ou tempo gráfico.</p>}
        <label>Fonte de preços
          <select disabled={locked} value={get('live_source')} onChange={(e) => { setF({ ...f, live_source: e.target.value }); setAssets(meta.sources.find((x) => x.id === e.target.value)!.default_assets) }}>
            {meta.sources.filter((x) => x.realtime).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select></label>
        <label>Tempo gráfico
          <select disabled={locked} value={get('timeframe')} onChange={(e) => setF({ ...f, timeframe: e.target.value })}>{['1m', '5m', '15m', '1h'].map((t) => <option key={t}>{t}</option>)}</select></label>
        <div className="picks">{source.assets.map((a) => (
          <label key={a} className="check"><input type="checkbox" disabled={locked} checked={assets.includes(a)} onChange={(e) => setAssets(e.target.checked ? [...assets, a] : assets.filter((x) => x !== a))} />{a}</label>))}</div>
        <a href={source.docs} target="_blank" rel="noreferrer">Documentação oficial da fonte</a>
      </fieldset>
      {FIELDS.map(([title, fields]) => (
        <fieldset key={title}><legend>{title}</legend>
          {title === 'Análise' && <label>Estratégia
            <select value={get('strategy')} onChange={(e) => setF({ ...f, strategy: e.target.value })}>{meta.strategies.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
            <small>{meta.strategies.find((x) => x.id === get('strategy'))?.description}</small></label>}
          {fields.map(([k, label, hint, step]) => (
            <label key={k}>{label}<input type="number" step={step} min={0} required value={get(k)} onChange={(e) => setF({ ...f, [k]: e.target.value })} />{hint && <small>{hint}</small>}</label>))}
        </fieldset>))}
      <button className="primary">Salvar configuração</button>
    </form>
  )
}

function useDatasets(meta: Meta) {
  const [n, setN] = useState(0)
  const local = useFetch<Dataset[]>(CLOUD ? null : '/history', n).data
  const data = CLOUD ? cloudDatasets(meta) : local
  const groups = new Map<string, { source: string; timeframe: string; kind: string; items: Dataset[] }>()
  for (const d of data ?? []) {
    const id = `${d.source}|${d.timeframe}`
    if (!groups.has(id)) groups.set(id, { source: d.source, timeframe: d.timeframe, kind: d.data_kind, items: [] })
    groups.get(id)!.items.push(d)
  }
  return { groups, reload: () => setN((x) => x + 1), loaded: data !== null }
}

function HistoryTools({ state, meta, notify, onDone }: Props & { onDone: () => void }) {
  const [busy, setBusy] = useState('')
  const [src, setSrc] = useState(state.settings.live_source)
  const [tf, setTf] = useState('1m')
  const [n, setN] = useState('5000')
  const source = meta.sources.find((x) => x.id === src)!
  if (CLOUD) return null
  const go = async (name: string, fn: () => Promise<string>) => {
    setBusy(name)
    try { notify(await fn()); onDone() } catch (e) { notify((e as Error).message, true) } finally { setBusy('') }
  }
  return (
    <details className="tools"><summary>Obter dados históricos</summary>
      <div className="tool-grid">
        <form onSubmit={(e) => { e.preventDefault(); go('baixar', async () => {
          const r = await api<{ asset: string; candles: number }[]>('/history/download', 'POST', { source: src, timeframe: tf, candles: Number(n), assets: source.default_assets })
          return `Baixado: ${r.map((x) => `${x.asset} ${x.candles}`).join(', ')} velas.` }) }}>
          <h3>Baixar preços reais</h3>
          <label>Fonte<select value={src} onChange={(e) => setSrc(e.target.value)}>{meta.sources.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
          <label>Tempo gráfico<select value={tf} onChange={(e) => setTf(e.target.value)}>{['1m', '5m', '15m', '1h'].map((t) => <option key={t}>{t}</option>)}</select></label>
          <label>Velas por ativo<input type="number" min={300} max={20000} value={n} onChange={(e) => setN(e.target.value)} /><small>Esta fonte entrega até {source.max_history.toLocaleString('pt-BR')}.</small></label>
          <button disabled={!!busy}>{busy === 'baixar' ? 'Baixando…' : 'Baixar histórico'}</button>
        </form>
        <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); go('csv', async () => {
          const r = await api<{ asset: string; candles: number }>('/history/csv', 'POST', fd); return `Importado: ${r.asset}, ${r.candles} velas.` }) }}>
          <h3>Importar CSV</h3>
          <label>Arquivo<input name="file" type="file" accept=".csv,text/csv" required /><small>Colunas time, open, high, low, close. Horário em UTC.</small></label>
          <label>Ativo<input name="asset" required minLength={2} maxLength={20} placeholder="EUR/USD" /></label>
          <label>Origem dos dados<input name="origin" required minLength={2} maxLength={40} placeholder="Nome de onde o arquivo veio" /></label>
          <label>Tempo gráfico<select name="timeframe">{['1m', '5m', '15m', '1h'].map((t) => <option key={t}>{t}</option>)}</select></label>
          <button disabled={!!busy}>{busy === 'csv' ? 'Importando…' : 'Importar arquivo'}</button>
        </form>
        <form onSubmit={(e) => { e.preventDefault(); go('sint', async () => { await api('/history/synthetic', 'POST', { candles: 3000 }); return 'Dados sintéticos gerados.' }) }}>
          <h3>Gerar dados sintéticos</h3>
          <p className="note">Preços aleatórios para testar o programa sem internet. Não representam nenhum mercado.</p>
          <button disabled={!!busy}>{busy === 'sint' ? 'Gerando…' : 'Gerar dados sintéticos'}</button>
        </form>
      </div>
    </details>
  )
}

export function BacktestTab(p: Props) {
  const { state, meta, notify } = p
  const { groups, reload, loaded } = useDatasets(meta)
  const [pick, setPick] = useState('')
  const [risk, setRisk] = useState(false)
  const [busy, setBusy] = useState(false)
  const [fresh, setFresh] = useState<Backtest | null>(null)
  const latest = useFetch<Backtest | null>('/backtests/latest', 0)
  const g = groups.get(pick) ?? [...groups.values()][0]
  const r = fresh ?? latest.data
  const s = state.settings
  const run = async () => {
    setBusy(true)
    try {
      setFresh(await api<Backtest>('/backtests', 'POST', {
        source: g.source, timeframe: g.timeframe, assets: g.items.map((i) => i.asset).slice(0, 10), expiry_candles: s.expiry_candles, min_score: s.min_score, payout: s.payout,
        fee: s.fee, slippage_bps: s.slippage_bps, stake: s.stake, initial_balance: s.initial_balance, apply_risk: risk,
        daily_loss_limit: s.daily_loss_limit, max_trades_day: s.max_trades_day, min_interval_s: s.min_interval_s,
      }))
    } catch (e) { notify((e as Error).message, true) } finally { setBusy(false) }
  }
  return (
    <>
      <HistoryTools {...p} onDone={reload} />
      {!loaded ? null : !g ? <Empty>Nenhum histórico salvo. Abra «Obter dados históricos» para baixar ou importar.</Empty> : (
        <div className="bar">
          <label>Histórico<select value={pick || `${g.source}|${g.timeframe}`} onChange={(e) => setPick(e.target.value)}>
            {[...groups].map(([id, x]) => <option key={id} value={id}>{x.source} · {x.timeframe} · {x.items.map((i) => `${i.asset} (${i.candles})`).join(', ')} · {KIND[x.kind]}</option>)}</select></label>
          <label className="check"><input type="checkbox" checked={risk} onChange={(e) => setRisk(e.target.checked)} />Aplicar limites diários de risco</label>
          <button className="primary" disabled={busy} onClick={run}>{busy ? 'Testando…' : 'Executar backtest'}</button>
        </div>)}
      {r && <Report r={r} meta={meta} />}
    </>
  )
}

function Report({ r, meta }: { r: Backtest; meta: Meta }) {
  const [sid, setSid] = useState(r.by_strategy[0].strategy)
  const s = r.by_strategy.find((x) => x.strategy === sid) ?? r.by_strategy[0]
  const p = r.params
  const ends = Object.values(r.period)
  return (
    <div className="report">
      <p className="context"><b>{KIND[r.data_kind]}</b>: {p.source}, velas de {p.timeframe}, {dateOf(Math.min(...ends.map((e) => e.start)))} a {dateOf(Math.max(...ends.map((e) => e.end)))}.
        Payout {pct(p.payout, 0)}, custo {money(p.fee)}, deslizamento {p.slippage_bps.toLocaleString('pt-BR')} bps, expiração de {p.expiry_candles} velas, mínimo {p.min_score} pontos.
        Para empatar é preciso acertar {pct(r.breakeven)}.</p>
      <h3>Resultado por estratégia</h3>
      <div className="table"><table>
        <thead><tr><th>Estratégia</th><th className="r">Operações</th><th className="r">Acerto</th><th className="r">Intervalo 95%</th><th className="r">Primeiros 70%</th><th className="r">Últimos 30%</th><th className="r">Retorno hipotético</th><th className="r">Drawdown máximo</th><th className="r">Perdas seguidas</th><th>Validação</th></tr></thead>
        <tbody>{r.by_strategy.map((x) => (
          <tr key={x.strategy} className={x.strategy === s.strategy ? 'on' : ''}>
            <td><button className="link" onClick={() => setSid(x.strategy)}>{x.name}</button></td><td className="r num">{x.trades}</td><td className="r num">{pct(x.win_rate)}</td>
            <td className="r num">{x.validation.ci95 ? `${pct(x.validation.ci95[0])} a ${pct(x.validation.ci95[1])}` : '—'}</td><td className="r num">{pct(x.first_70)}</td><td className="r num">{pct(x.last_30)}</td>
            <td className="r num"><Pnl v={x.pnl} /> ({x.return_pct.toLocaleString('pt-BR')}%)</td><td className="r num">{money(x.max_drawdown)} ({x.max_drawdown_pct.toLocaleString('pt-BR')}%)</td>
            <td className="r num">{x.max_loss_streak}</td><td><Badge v={x.validation} /></td>
          </tr>))}</tbody>
      </table></div>
      <h3>Saldo hipotético: {s.name}</h3>
      <p className="context">{s.validation.text}{s.ruined_after != null && ` O saldo acabou após ${s.ruined_after} operações.`}</p>
      {s.equity && s.equity.length > 1 ? <EquityChart points={s.equity} initial={p.initial_balance} /> : <Empty>Esta estratégia não abriu operações no período.</Empty>}
      <h3>Resultado por ativo</h3>
      <div className="table"><table>
        <thead><tr><th>Ativo</th><th>Estratégia</th><th className="r">Operações</th><th className="r">Acerto</th><th className="r">Retorno hipotético</th><th className="r">Drawdown máximo</th><th className="r">Perdas seguidas</th><th>Validação</th></tr></thead>
        <tbody>{[...r.by_strategy_asset].sort((a, b) => a.asset.localeCompare(b.asset)).map((x) => (
          <tr key={x.asset + x.strategy}><td>{x.asset}</td><td>{nameOf(meta, x.strategy)}</td><td className="r num">{x.trades}</td><td className="r num">{pct(x.win_rate)}</td>
            <td className="r num"><Pnl v={x.pnl} /></td><td className="r num">{money(x.max_drawdown)}</td><td className="r num">{x.max_loss_streak}</td><td><Badge v={x.validation} /></td></tr>))}</tbody>
      </table></div>
      <h3>Limitações</h3><ul className="bullets">{r.limitations.map((l) => <li key={l}>{l}</li>)}</ul>
    </div>
  )
}

export function PerformanceTab({ state, meta, notify }: Props) {
  const { data } = useFetch<Performance[]>('/performance', state.rev)
  const { groups } = useDatasets(meta)
  const all = [...groups.values()].flatMap((g) => g.items)
  const [pick, setPick] = useState('')
  const [busy, setBusy] = useState(false)
  const [ml, setMl] = useState<MLReport | null>(null)
  const d = all.find((x) => `${x.source}|${x.asset}|${x.timeframe}` === pick) ?? all[0]
  const train = async () => {
    setBusy(true)
    try { setMl(await api('/ml/train', 'POST', { source: d.source, asset: d.asset, timeframe: d.timeframe })) } catch (e) { notify((e as Error).message, true) } finally { setBusy(false) }
  }
  return (
    <>
      <h3>Estratégias em operação simulada</h3>
      {!data?.length ? <Empty>O desempenho aparece após as primeiras operações liquidadas.</Empty> : (
        <div className="table"><table>
          <thead><tr><th>Dados</th><th>Estratégia</th><th className="r">Operações</th><th className="r">Vitórias</th><th className="r">Derrotas</th><th className="r">Acerto</th><th className="r">Para empatar</th><th className="r">Lucro/prejuízo</th><th>Validação</th></tr></thead>
          <tbody>{data.map((x) => (
            <tr key={x.data_kind + x.strategy}><td>{KIND[x.data_kind]}</td><td>{nameOf(meta, x.strategy)}</td><td className="r num">{x.trades}</td><td className="r num">{x.wins}</td><td className="r num">{x.losses}</td>
              <td className="r num">{pct(x.validation.win_rate)}</td><td className="r num">{pct(x.validation.breakeven)}</td><td className="r num"><Pnl v={x.pnl} /></td><td><Badge v={x.validation} /></td></tr>))}</tbody>
        </table></div>)}
      {!CLOUD && <><h3>Filtro de aprendizado de máquina</h3>
      <p className="context">Treina com o passado e testa em períodos posteriores. Só passa a atuar se superar o ponto de equilíbrio com significância, e mesmo assim apenas veta sinais. Vale até reiniciar o programa.</p>
      {!d ? <Empty>Obtenha dados históricos na aba Backtest para treinar.</Empty> : (
        <div className="bar"><label>Histórico<select value={pick || `${d.source}|${d.asset}|${d.timeframe}`} onChange={(e) => setPick(e.target.value)}>
          {all.map((x) => { const id = `${x.source}|${x.asset}|${x.timeframe}`; return <option key={id} value={id}>{x.asset} · {x.timeframe} · {x.source} · {x.candles} velas</option> })}</select></label>
          <button className="primary" disabled={busy} onClick={train}>{busy ? 'Treinando…' : 'Treinar e validar'}</button></div>)}
      {ml && <p className="summary"><Badge v={ml} /> {ml.asset} {ml.timeframe}: acerto de {pct(ml.win_rate)} em {ml.n} previsões fora da amostra; para empatar, {pct(ml.breakeven)}. {ml.text}</p>}</>}
    </>
  )
}

export function Integration({ state }: Props) {
  const { data } = useFetch<{ gates: Gate[] }>('/mode', 0)
  return (
    <div className="prose">
      <h3>IQ Option: não conectada</h3><p>{state.broker.limitation}</p>
      <p>Todas as operações deste painel são fictícias. Os preços vêm da fonte mostrada no topo e podem ser diferentes dos preços da IQ Option.</p>
      <h3>O que falta para operar com dinheiro real</h3>
      <ul className="gates">{data?.gates.map((g) => <li key={g.id}><b>{g.ok ? '✓ Atendido' : '✕ Pendente'}</b><span>{g.label}{g.detail && <small>{g.detail}</small>}</span></li>)}</ul>
      <p className="note">Este programa não contém código de envio de ordens reais. Se a corretora publicar uma API oficial, o ponto de encaixe está descrito em docs/INTEGRACAO_IQOPTION.md.</p>
    </div>
  )
}

export function Events({ state }: Props) {
  const { data } = useFetch<{ id: number; at: number; level: string; message: string }[]>('/events', `${state.rev}${state.robot}${state.connection.status}`)
  return data?.length ? <ul className="events">{data.map((e) => <li key={e.id}><time className="num">{stamp(e.at)}</time><span className={e.level}>{e.message}</span></li>)}</ul> : <Empty>Nenhum evento registrado.</Empty>
}

export function DemoDialog({ state, meta, notify, close }: Props & { close: () => void }) {
  const { groups, reload } = useDatasets(meta)
  const [busy, setBusy] = useState(false)
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && close(); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [close])
  const act = async (path: string, body: unknown, msg: string) => {
    setBusy(true)
    try { await api(path, 'POST', body); notify(msg); close() } catch (e) { notify((e as Error).message, true) } finally { setBusy(false) }
  }
  return (
    <Modal title="Modo demonstração" close={close}>
      <p>O robô opera sempre com dinheiro fictício. {CLOUD ? 'Nesta versão os preços são sempre reais, ao vivo.' : 'Escolha de onde vêm os preços.'}</p>
      {state.robot !== 'parado' && <p className="action bloqueada">Pare o robô para trocar a fonte.</p>}
      <ul className="choices">
        <li><div><b>Preços reais ao vivo</b><small>{meta.sources.find((s) => s.id === state.settings.live_source)?.name}: {state.settings.assets.join(', ')}</small></div>
          {!CLOUD && <button disabled={busy} onClick={() => act('/demo/live', undefined, 'Simulação com preços reais ao vivo.')}>Usar</button>}</li>
        {!CLOUD && [...groups].map(([id, g]) => (
          <li key={id}><div><b>{g.kind === 'sintetico' ? 'Dados sintéticos' : 'Reproduzir histórico'}</b><small>{g.source}, {g.timeframe}: {g.items.map((i) => i.asset).slice(0, 6).join(', ')}</small></div>
            <button disabled={busy} onClick={() => act('/demo/replay', { source: g.source, timeframe: g.timeframe, assets: g.items.map((i) => i.asset).slice(0, 6) }, 'Reprodução pronta. Inicie o robô para começar.')}>Usar</button></li>))}
      </ul>
      <HistoryTools state={state} meta={meta} notify={notify} onDone={reload} />
      <button className="link" disabled={busy} onClick={() => act('/demo/reset', undefined, 'Conta de simulação reiniciada.')}>Reiniciar conta de simulação</button>
    </Modal>
  )
}

export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <header><h2>{title}</h2><button className="link" onClick={close} autoFocus>Fechar</button></header>{children}
      </div>
    </div>
  )
}
