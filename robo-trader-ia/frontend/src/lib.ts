import { useEffect, useRef, useState } from 'react'
import { CLOUD, cloudApi, useCloudState } from './cloud'
import type { State } from './types'

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  if (CLOUD) return cloudApi<T>(path, method, body)
  const form = body instanceof FormData
  let r: Response
  try {
    r = await fetch(`/api${path}`, {
      method, body: body === undefined ? undefined : form ? body : JSON.stringify(body),
      headers: body !== undefined && !form ? { 'Content-Type': 'application/json' } : undefined,
    })
  } catch {
    throw new Error('O servidor do robô não respondeu. Verifique se ele está em execução.')
  }
  const data = await r.json().catch(() => null)
  if (!r.ok) throw new Error(typeof data?.detail === 'string' ? data.detail : `Erro ${r.status}`)
  return data as T
}

/** Estado em tempo real, com reconexão automática. */
export const useLiveState = CLOUD ? useCloudState : useSocketState
function useSocketState() {
  const [state, setState] = useState<State | null>(null)
  const [linked, setLinked] = useState(false)
  useEffect(() => {
    let ws: WebSocket, timer: number, wait = 500, closed = false
    const open = () => {
      ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`)
      ws.onopen = () => { setLinked(true); wait = 500 }
      ws.onmessage = (e) => setState(JSON.parse(e.data))
      ws.onclose = () => {
        setLinked(false)
        if (!closed) timer = window.setTimeout(open, (wait = Math.min(wait * 2, 8000)))
      }
    }
    open()
    return () => { closed = true; clearTimeout(timer); ws.close() }
  }, [])
  return { state, linked, setState }
}

/** Recarrega `path` sempre que `key` mudar, descartando respostas atrasadas. */
export function useFetch<T>(path: string | null, key: unknown) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const seq = useRef(0)
  useEffect(() => {
    if (!path) return
    const n = ++seq.current
    api<T>(path).then(
      (d) => { if (n === seq.current) { setData(d); setError(null) } },
      (e: Error) => { if (n === seq.current) setError(e.message) },
    )
  }, [path, key])
  return { data, error }
}

export const money = (x: number, sign = false) =>
  x.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: sign ? 'exceptZero' : 'auto' })
export const pct = (x: number | null | undefined, d = 1) =>
  x == null ? '—' : (x * 100).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%'
export const decimals = (p: number) => (p >= 1000 ? 2 : p >= 10 ? 3 : 5)
export const price = (p: number | null) =>
  p == null ? '—' : p.toLocaleString('pt-BR', { minimumFractionDigits: decimals(p), maximumFractionDigits: decimals(p) })
export const clock = (t: number) => new Date(t).toLocaleTimeString('pt-BR')
export const stamp = (t: number) =>
  new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
export const dateOf = (t: number) => new Date(t).toLocaleDateString('pt-BR')
/** O gráfico só entende UTC; desloca para o fuso do navegador. */
export const chartTime = (t: number) => t / 1000 - new Date(t).getTimezoneOffset() * 60

export const KIND: Record<string, string> = { real: 'Preços reais', historico: 'Histórico', sintetico: 'Sintético' }
export const STATUS: Record<string, string> = {
  aberta: 'Aberta', vitoria: 'Vitória', derrota: 'Derrota', empate: 'Empate', anulada: 'Anulada',
}
export const VERDICT: Record<string, string> = {
  aprovado: 'Vantagem na amostra', reprovado: 'Perde dinheiro', sem_vantagem: 'Sem vantagem', insuficiente: 'Amostra pequena',
}
