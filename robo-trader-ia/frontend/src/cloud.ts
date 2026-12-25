/** Versão por link: a sessão mora neste navegador e o servidor só calcula. */
import { useEffect, useRef, useState } from 'react'
import type { Backtest, Candle, ChartData, Dataset, Meta, State, Trade } from './types'

export const CLOUD = import.meta.env.VITE_CLOUD === '1'
const KEY = 'robo-trader-sessao', BT = 'robo-trader-backtest'
const TF: Record<string, number> = { '1m': 60_000, '5m': 300_000, '15m': 900_000, '1h': 3_600_000 }

interface Session { signals: Record<string, any>[]; trades: (Trade & { account: string })[]; manual_entries: any[]; events: any[]; runtime: { key: string[] } }
let memory: string | null = null
const load = (): Session | null => { try { memory = localStorage.getItem(KEY) ?? memory } catch { /* navegação privada */ } return memory ? JSON.parse(memory) : null }
const save = (s: Session) => { memory = JSON.stringify(s); try { localStorage.setItem(KEY, memory) } catch { /* segue só em memória */ } }

let onState: ((s: State) => void) | null = null
let tail: Promise<unknown> = Promise.resolve()
/** Um pedido por vez, inclusive entre abas, para nenhuma sessão sobrescrever outra. */
function exclusive<T>(fn: () => Promise<T>): Promise<T> {
  const run = () => ('locks' in navigator ? (navigator.locks.request('robo-trader', fn) as Promise<T>) : fn())
  const p = tail.then(run, run)
  tail = p.catch(() => {})
  return p
}
async function pack(text: string): Promise<BodyInit> {
  if (!('CompressionStream' in window)) return text
  return new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
}
async function get<T>(url: string): Promise<T> {
  const r = await fetch(url).catch(() => null)
  const d = await r?.json().catch(() => null)
  if (!r?.ok) throw new Error(typeof d?.detail === 'string' ? d.detail : 'Sem conexão com o servidor.')
  return d as T
}

function remote<T>(path: string, method: string, body?: unknown): Promise<T> {
  return exclusive(async () => {
    const r = await fetch('/api/cloud', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' },
      body: await pack(JSON.stringify({ session: load(), method, path, body })) }).catch(() => null)
    const d = await r?.json().catch(() => null)
    if (!r?.ok || !d) throw new Error(typeof d?.detail === 'string' ? d.detail : 'O servidor não respondeu. Verifique sua internet.')
    if (d.session) save(d.session)
    if (d.state) onState?.(d.state)
    if (d.status >= 400) throw new Error(typeof d.data?.detail === 'string' ? d.data.detail : `Erro ${d.status}`)
    return (d.data ?? d.state) as T
  })
}

export async function cloudApi<T>(path: string, method: string, body?: unknown): Promise<T> {
  const url = new URL(path, location.origin), s = load(), account = s?.runtime.key[2]
  if (method === 'GET') {
    const newest = (rows: any[] = []) => [...rows].reverse()
    switch (url.pathname) {
      case '/meta': return get<T>('/api/meta')
      case '/trades': return newest(s?.trades.filter((t) => t.account === account)) as T
      case '/events': return newest(s?.events) as T
      case '/manual': return newest(s?.manual_entries) as T
      case '/signals': return newest(s?.signals.filter((x) => x.account === account && (url.searchParams.get('only_entries') !== 'true' || x.direction !== 'SEM ENTRADA')))
        .map((x) => ({ ...JSON.parse(x.payload), id: x.id, action: x.action, action_note: x.action_note })) as T
      case '/backtests/latest': try { return JSON.parse(localStorage.getItem(BT) ?? 'null') } catch { return null as T }
      case '/chart': {
        const asset = url.searchParams.get('asset')!, [source, timeframe] = s?.runtime.key ?? []
        const c = await get<ChartData>(`/api/chart?${new URLSearchParams({ source, timeframe, asset })}`)
        const from = c.candles[0]?.t ?? Infinity
        return { ...c, trades: s!.trades.filter((t) => t.account === account && t.asset === asset && t.opened_at >= from) } as T
      }
    }
  }
  const out = await remote<T>(url.pathname, method, body)
  if (url.pathname === '/backtests') try { localStorage.setItem(BT, JSON.stringify({ ...(out as Backtest), trades: [] })) } catch { /* sem espaço */ }
  return out
}

export function cloudDatasets(meta: Meta): Dataset[] {
  return meta.sources.filter((s) => s.realtime).flatMap((s) => ['1m', '5m', '15m', '1h'].flatMap((timeframe) =>
    s.default_assets.map((asset) => ({ source: s.id, asset, timeframe, candles: Math.min(5000, s.max_history), start: 0, end: 0, data_kind: 'historico' as const }))))
}

export function useCloudState() {
  const [state, setState] = useState<State | null>(null)
  const [linked, setLinked] = useState(true)
  const ref = useRef<State | null>(null)
  useEffect(() => {
    let stop = false, slot = -1, nextTry = 0, tries = 0, nextQuote = 0, busy = false
    onState = (s) => { ref.current = s; setState(s); setLinked(true) }
    const step = async () => {
      if (busy || stop) return
      busy = true
      try {
        const now = Date.now(), s = ref.current, tf = TF[s?.timeframe ?? '5m']
        const current = Math.floor((now - 2_500) / tf) // vela recém-fechada, já consolidada
        if (!s || (now >= nextTry && (current !== slot || tries > 0))) {
          const fresh = current !== slot
          slot = current
          nextTry = now + 5_000
          const r = await remote<State>('/tick', 'POST')
          // A nova vela pode demorar a ter o primeiro negócio: insiste por alguns segundos.
          const waiting = r.connection.status !== 'online' || (r.robot !== 'parado' && r.assets.some((a) => !r.watch[a].quality && r.watch[a].signal?.candle_time !== (current - 1) * tf))
          tries = waiting ? (fresh ? 4 : tries - 1) : 0
          if (r.connection.status !== 'online' && r.connection.status !== 'desligada') { tries = 1; nextTry = Date.now() + 15_000 }
          else if (r.connection.status === 'desligada') tries = 0
        } else if (now >= nextQuote && document.visibilityState === 'visible' && s.connection.status !== 'desligada') {
          nextQuote = now + 5_000
          const q = await get<Record<string, Candle>>(`/api/quote?${new URLSearchParams({ source: s.source.key, timeframe: s.timeframe, assets: s.assets.join(',') })}`)
          setState((p) => p && ref.current === s ? { ...p, clock: Date.now(), watch: Object.fromEntries(p.assets.map((a) => [a, q[a] ? { ...p.watch[a], forming: q[a], price: q[a].c } : p.watch[a]])) } : p)
          setLinked(true)
        }
      } catch { setLinked(false); nextTry = Date.now() + 5_000; tries = Math.max(tries, 1); nextQuote = Date.now() + 10_000 } finally { busy = false }
    }
    void step()
    const timer = setInterval(step, 1_000)
    return () => { stop = true; clearInterval(timer); onState = null }
  }, [])
  return { state, linked, setState: (_: State) => {} }
}
