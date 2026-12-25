import { useEffect, useRef, useState } from 'react'
import { Dir } from './Decision'
import { api, money, price, stamp, STATUS, useFetch } from './lib'
import type { ManualEntry, State } from './types'
import type { Notify } from './Tabs'

/** IQ Option cota em USD; nossas fontes usam às vezes USDT. */
const brokerName = (asset: string) => asset.replace('USDT', 'USD')

function beep(ctx: AudioContext, call: boolean) {
  const notes = call ? [660, 880, 1100] : [880, 660, 440]
  notes.forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.18
    o.frequency.value = f
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17)
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.18)
  })
}

export function useAssist(state: State | null, setState: (s: State) => void, notify: Notify) {
  const ctx = useRef<AudioContext | null>(null)
  const seen = useRef(new Set<number>())
  const [sound, setSound] = useState(false)
  const enableSound = async () => {
    ctx.current ??= new AudioContext()
    await ctx.current.resume()
    setSound(true)
    beep(ctx.current, true)
    if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission()
  }
  const send = async (path: string, body: unknown) => {
    try { setState(await api<State>(path, 'POST', body)) } catch (e) { notify((e as Error).message, true) }
  }
  const toggle = () => {
    const on = !state?.assist.enabled
    if (on) void enableSound()
    void send('/assist', { enabled: on })
  }
  useEffect(() => {
    for (const a of state?.assist.alerts ?? []) {
      if (seen.current.has(a.signal_id)) continue
      seen.current.add(a.signal_id)
      navigator.vibrate?.(a.direction === 'CALL' ? [200, 80, 200] : [500])
      if (ctx.current?.state === 'running') beep(ctx.current, a.direction === 'CALL')
      if ('Notification' in window && Notification.permission === 'granted') {
        const title = `${a.direction} ${brokerName(a.asset)}`
        const opts = { body: `Expiração ${a.expiry_minutes} min, ${Math.round(a.score)} pontos. Você decide.`, tag: String(a.signal_id) }
        const sw = navigator.serviceWorker?.ready
        if (sw) void sw.then((r) => r.showNotification(title, opts)).catch(() => {})
        else try { new Notification(title, opts) } catch { /* navegador sem suporte */ }
      }
    }
  }, [state?.assist.alerts])
  // Mantém a tela acesa enquanto os avisos estiverem ligados: com ela apagada o celular suspende a página.
  const awake = !!state?.assist.enabled && state.robot === 'rodando'
  useEffect(() => {
    if (!awake || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null, done = false
    const get = () => { if (document.visibilityState === 'visible') navigator.wakeLock.request('screen').then((l) => { if (done) void l.release(); else lock = l }, () => {}) }
    get(); document.addEventListener('visibilitychange', get)
    return () => { done = true; document.removeEventListener('visibilitychange', get); void lock?.release() }
  }, [awake])
  return { toggle, sound, enableSound, answer: (signal_id: number, took: boolean) => send('/manual', { signal_id, took }) }
}

export function AssistPanel({ state, assist }: { state: State; assist: ReturnType<typeof useAssist> }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t) }, [])
  const a = state.assist
  const live = a.alerts.filter((x) => x.valid_until > now)
  const waiting = a.blocked ?? (state.source.kind !== 'real' ? 'Avisos só funcionam com preços reais ao vivo. Troque em Modo demonstração.'
    : state.robot !== 'rodando' ? 'Inicie o robô para receber avisos.' : 'Aguardando uma entrada. Você recebe som e notificação.')
  return (
    <section className="assist" aria-label="Modo assistido" aria-live="assertive">
      {live.map((x) => (
        <article key={x.signal_id} className={x.direction === 'CALL' ? 'call' : 'put'}>
          <div className="assist-main"><Dir d={x.direction} /><b>{brokerName(x.asset)}</b></div>
          <dl className="facts">
            <div><dt>Expiração</dt><dd>{x.expiry_minutes} min</dd></div><div><dt>Valor</dt><dd className="num">{money(x.stake)}</dd></div>
            <div><dt>Preço</dt><dd className="num">{price(x.price)}</dd></div><div><dt>Entre em até</dt><dd className="num">{Math.ceil((x.valid_until - now) / 1000)}s</dd></div>
          </dl>
          <div className="assist-act">
            <a className="btn" href="https://iqoption.com/pt" target="_blank" rel="noreferrer">Abrir IQ Option</a>
            <button className="primary" onClick={() => assist.answer(x.signal_id, true)}>Entrei</button>
            <button onClick={() => assist.answer(x.signal_id, false)}>Ignorar</button>
          </div>
        </article>))}
      {!live.length && <p><b>Modo assistido.</b> {waiting}</p>}
      <p className="note">O robô não acessa sua conta: a entrada é feita por você. Não use em ativos OTC. Deixe esta tela aberta. {a.pending > 0 && `${a.pending} entrada(s) sem resultado em Minhas entradas.`}
        {!assist.sound && <> <button className="link" onClick={assist.enableSound}>Ativar som neste navegador</button></>}</p>
    </section>
  )
}

export function ManualTab({ state, notify }: { state: State; notify: Notify }) {
  const { data, error } = useFetch<ManualEntry[]>('/manual', state.rev)
  const finish = async (id: number, result: string) => {
    try { await api(`/manual/${id}/result`, 'POST', { result }) } catch (e) { notify((e as Error).message, true) }
  }
  if (error) return <p className="empty">{error}</p>
  if (!data?.length) return <p className="empty">Nenhuma entrada sua registrada. No modo assistido, clique em Entrei quando operar um aviso.</p>
  return (
    <>
      <p className="context">Resultado informado por você, hoje: {money(state.assist.pnl_today, true)}. O ganho usa o payout da Configuração.</p>
      <div className="table"><table>
        <thead><tr><th>Horário</th><th>Ativo</th><th>Direção</th><th className="r">Valor</th><th>Resultado</th><th className="r">Lucro/prejuízo</th></tr></thead>
        <tbody>{data.map((e) => (
          <tr key={e.id}><td className="num">{stamp(e.created_at)}</td><td>{brokerName(e.asset)}</td><td><Dir d={e.direction} /></td><td className="r num">{money(e.stake)}</td>
            <td>{e.result ? <span className={`result ${e.result}`}>{STATUS[e.result]}</span> : <span className="answers">
              <button onClick={() => finish(e.id, 'vitoria')}>Ganhei</button><button onClick={() => finish(e.id, 'derrota')}>Perdi</button><button onClick={() => finish(e.id, 'empate')}>Empatou</button></span>}</td>
            <td className="r num">{e.pnl == null ? '—' : money(e.pnl, true)}</td></tr>))}</tbody>
      </table></div>
    </>
  )
}
