'use client'

import {
  AudioLines, BatteryCharging, BatteryFull, BatteryLow, BatteryMedium, Brain, CircleDot, Fan, ListTodo, MessagesSquare, Settings2, SquarePen, Wifi, WifiOff, type LucideIcon,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Pinball } from './Pinball'
import { Spinner } from './Spinner'

/** -1 atalhos (arrastar para cima), 0 olhos, 1 conversa (arrastar para baixo). */
export type Posicao = -1 | 0 | 1
export type Brinquedo = 'spinner' | 'pinball' | null
export type Atalho = 'voz' | 'spinner' | 'pinball' | 'agenda' | 'memoria' | 'conversas' | 'nova' | 'ajustes'

/** Contorno ondulado dos botões azuis. */
function ondulado(amplitude: number, giro: number) {
  const n = 72
  return `M${Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2
    const r = 50 * ((1 + amplitude * Math.cos(4 * (t - giro))) / (1 + amplitude))
    return `${(50 + r * Math.cos(t)).toFixed(1)} ${(50 + r * Math.sin(t)).toFixed(1)}`
  }).join('L')}Z`
}
const FORMAS = [ondulado(0.17, 0.3), ondulado(0, 0), ondulado(0.13, Math.PI / 4)]

const ATALHOS: [Atalho, string, LucideIcon][] = [
  ['agenda', 'Agenda', ListTodo],
  ['voz', 'Conversar por voz', AudioLines],
  ['spinner', 'Spinner', Fan],
  ['pinball', 'Pinball', CircleDot],
  ['memoria', 'Memória', Brain],
  ['conversas', 'Conversas', MessagesSquare],
  ['nova', 'Nova conversa', SquarePen],
  ['ajustes', 'Ajustes', Settings2],
]

interface Bateria extends EventTarget { level: number; charging: boolean }

function Situacao() {
  const [hora, setHora] = useState('')
  const [rede, setRede] = useState(true)
  const [bateria, setBateria] = useState<{ nivel: number; carregando: boolean } | null>(null)
  useEffect(() => {
    const ver = () => { setHora(new Date().toLocaleTimeString('pt-BR', { hour: 'numeric', minute: '2-digit' })); setRede(navigator.onLine) }
    ver()
    const t = setInterval(ver, 5000)
    addEventListener('online', ver)
    addEventListener('offline', ver)
    let b: Bateria | undefined
    const verBateria = () => b && setBateria({ nivel: b.level, carregando: b.charging })
    // Só alguns navegadores contam a bateria; nos outros o ícone não aparece.
    void (navigator as { getBattery?(): Promise<Bateria> }).getBattery?.().then((x) => {
      b = x
      verBateria()
      b.addEventListener('levelchange', verBateria)
      b.addEventListener('chargingchange', verBateria)
    }).catch(() => {})
    return () => {
      clearInterval(t)
      removeEventListener('online', ver)
      removeEventListener('offline', ver)
      b?.removeEventListener('levelchange', verBateria)
      b?.removeEventListener('chargingchange', verBateria)
    }
  }, [])
  const Pilha = !bateria ? null : bateria.carregando ? BatteryCharging : bateria.nivel > 0.7 ? BatteryFull : bateria.nivel > 0.25 ? BatteryMedium : BatteryLow
  const Rede = rede ? Wifi : WifiOff
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 text-white">
      <span className="justify-self-end">{Pilha && <Pilha size={22} aria-label={`Bateria em ${Math.round(bateria!.nivel * 100)}%`} />}</span>
      <time className="text-2xl font-medium tracking-wider tabular-nums">{hora}</time>
      <Rede size={20} aria-label={rede ? 'Com internet' : 'Sem internet'} />
    </div>
  )
}

interface Props {
  pos: Posicao
  aoMudarPos(p: Posicao): void
  brinquedo: Brinquedo
  aoSairDoBrinquedo(): void
  aoAtalho(a: Atalho): void
  volume: number
  aoVolume(v: number): void
  ouvindo: boolean
  olhos: ReactNode
  conversa: ReactNode
}

export function Aparelho({ pos, aoMudarPos, brinquedo, aoSairDoBrinquedo, aoAtalho, volume, aoVolume, ouvindo, olhos, conversa }: Props) {
  const tela = useRef<HTMLDivElement>(null)
  const gesto = useRef<{ x: number; y: number; em: number; p: number; arrastando: boolean } | null>(null)
  const engolirClique = useRef(false)
  const rodaEm = useRef(0)
  const [verVolume, setVerVolume] = useState(false)
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(relogio.current), [])

  const mudarVolume = useCallback((d: number) => {
    aoVolume(Math.round(Math.max(0, Math.min(1, volume + d)) * 10) / 10)
    setVerVolume(true)
    clearTimeout(relogio.current)
    relogio.current = setTimeout(() => setVerVolume(false), 1500)
  }, [aoVolume, volume])

  const descer = (e: PointerEvent) => {
    engolirClique.current = false
    if (brinquedo || e.button || (e.target as Element).closest('[data-rola]')) return
    gesto.current = { x: e.clientX, y: e.clientY, em: e.timeStamp, p: pos, arrastando: false }
  }
  const mover = (e: PointerEvent) => {
    const g = gesto.current
    const el = tela.current!
    if (!g) return
    const dx = e.clientX - g.x, dy = e.clientY - g.y
    if (!g.arrastando) {
      if (Math.hypot(dx, dy) < 8) return
      if (Math.abs(dx) > Math.abs(dy)) { gesto.current = null; return }
      g.arrastando = true
      el.setPointerCapture(e.pointerId)
      el.dataset.arrastando = ''
    }
    // Acompanha o dedo, sem pular da conversa direto para os atalhos.
    g.p = Math.max(pos === 1 ? 0 : -1, Math.min(pos === -1 ? 0 : 1, pos + dy / (el.clientHeight * 0.5)))
    el.style.setProperty('--p', String(g.p))
  }
  const soltar = (e: PointerEvent) => {
    const g = gesto.current
    const el = tela.current!
    gesto.current = null
    if (!g?.arrastando) return
    engolirClique.current = true
    delete el.dataset.arrastando
    const dy = e.clientY - g.y
    const ligeiro = Math.abs(dy) / Math.max(1, e.timeStamp - g.em) > 0.45
    const passo = e.type !== 'pointercancel' && (Math.abs(g.p - pos) > 0.35 || ligeiro) ? Math.sign(g.p - pos) : 0
    const nova = Math.max(-1, Math.min(1, pos + passo)) as Posicao
    el.style.setProperty('--p', String(nova))
    if (nova !== pos) aoMudarPos(nova)
  }

  const aberta = pos === 1 && !brinquedo
  return (
    <div className="aparelho" data-grande={aberta || undefined}>
      <div className="carcaca" aria-hidden />
      <div className="absolute top-[15%] -left-[0.7rem] z-10 grid -rotate-[4deg]">
        {([['Aumentar volume', 0.1], ['Diminuir volume', -0.1]] as const).map(([nome, d]) => (
          <button key={nome} className="botao-lateral" aria-label={nome} title={nome} onClick={() => mudarVolume(d)} />
        ))}
      </div>

      <div ref={tela} className="tela" data-pos={pos} data-ouvindo={ouvindo || undefined} style={{ '--p': pos } as React.CSSProperties}
        onPointerDown={descer} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}
        onClickCapture={(e) => { if (engolirClique.current) { engolirClique.current = false; e.stopPropagation(); e.preventDefault() } }}
        onWheel={(e) => {
          if (brinquedo || pos === 1 || Math.abs(e.deltaY) < 12 || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.timeStamp - rodaEm.current < 600) return
          rodaEm.current = e.timeStamp
          aoMudarPos(Math.max(-1, Math.min(1, pos - Math.sign(e.deltaY))) as Posicao)
        }}>

        <div className="camada camada-olhos" inert={pos === 1 || !!brinquedo} data-some={!!brinquedo || undefined}>
          {pos === 0 && <button className="puxador top-[calc(var(--w)*0.1)]" aria-label="Ver a conversa" title="Ver a conversa" onClick={() => aoMudarPos(1)}><i /></button>}
          {olhos}
          {pos === 0 && <button className="puxador bottom-1" aria-label="Atalhos" title="Atalhos" onClick={() => aoMudarPos(-1)}><i /></button>}
        </div>

        <div className="camada camada-atalhos" inert={pos !== -1 || !!brinquedo} data-some={!!brinquedo || undefined}>
          <Situacao />
          <ul className="trilho">
            {ATALHOS.map(([id, nome, Icone], i) => (
              <li key={id} style={{ '--i': i } as React.CSSProperties}>
                <button className="bolha" aria-label={nome} title={nome} onClick={() => aoAtalho(id)}>
                  <svg viewBox="0 0 100 100" aria-hidden><path d={FORMAS[i % 3]} fill="currentColor" /></svg>
                  <Icone strokeWidth={1.9} />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="camada camada-conversa" inert={!aberta} data-some={!!brinquedo || undefined}>
          {conversa}
          <button className="puxador bottom-1" aria-label="Voltar aos olhos" title="Voltar aos olhos" onClick={() => aoMudarPos(0)}><i /></button>
        </div>

        {brinquedo && (
          <div className="camada entrar">
            {brinquedo === 'spinner' ? <Spinner /> : <Pinball />}
            <button className="puxador bottom-1" aria-label="Voltar aos olhos" title="Voltar aos olhos" onClick={aoSairDoBrinquedo}><i /></button>
          </div>
        )}

        <span className="camera" aria-hidden />
        <svg viewBox="0 0 100 100" className="arco" data-ver={verVolume || undefined} aria-hidden>
          <path d="M14 78Q16 24 74 14" stroke="var(--color-azul)" strokeWidth="25" />
          <path d="M14 78Q16 24 74 14" stroke="#cdebff" strokeWidth="9" pathLength={1} strokeDasharray={`${volume} 2`} opacity={volume ? 1 : 0} />
        </svg>
        <span role="status" className="sr-only">{verVolume ? `Volume em ${Math.round(volume * 100)}%` : ''}</span>
      </div>
      <div className="vidro" aria-hidden />
    </div>
  )
}
