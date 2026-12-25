'use client'

import { useEffect, useRef, useState } from 'react'
import { andar, comecar, LADO, type Partida, type Ponto } from '@/lib/cobrinha'
import { Olhos } from './Olhos'

const TECLAS: Record<string, Ponto> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }
const em = ([x, y]: Ponto) => ({ left: `${(x / LADO) * 100}%`, top: `${(y / LADO) * 100}%` })

/** Cobrinha em que a cabeça são os olhos dele. */
export function TelaCobrinha({ animar }: { animar: boolean }) {
  const [p, setP] = useState<Partida>(comecar)
  const [fase, setFase] = useState<'pronto' | 'valendo' | 'fim'>('pronto')
  const [recorde, setRecorde] = useState(0)
  const fila = useRef<Ponto[]>([])
  const dedo = useRef<[number, number] | null>(null)
  const pontos = p.corpo.length - 3
  useEffect(() => { setRecorde(Number(localStorage.getItem('ovi:cobrinha')) || 0) }, [])

  useEffect(() => {
    if (fase !== 'valendo') return
    // Um passo por vez; quanto maior, mais rápida.
    const t = setTimeout(() => {
      const novo = andar(p, fila.current.shift() ?? p.rumo)
      setP(novo)
      try { if (novo.fim) navigator.vibrate?.(200); else if (novo.corpo.length > p.corpo.length) navigator.vibrate?.(25) } catch { /* sem vibração */ }
      if (!novo.fim) return
      setFase('fim')
      const total = novo.corpo.length - 3
      if (total > recorde) { setRecorde(total); try { localStorage.setItem('ovi:cobrinha', String(total)) } catch { /* sem armazenamento */ } }
    }, Math.max(95, 210 - pontos * 5))
    return () => clearTimeout(t)
  }, [p, fase, pontos, recorde])

  // Até duas curvas na fila, para não perder viradas rápidas.
  const virar = (r: Ponto) => { const u = fila.current.at(-1) ?? p.rumo; if ((r[0] !== u[0] || r[1] !== u[1]) && fila.current.length < 2) fila.current.push(r) }
  const virarRef = useRef(virar)
  virarRef.current = virar
  useEffect(() => {
    if (fase !== 'valendo') return
    const f = (e: KeyboardEvent) => {
      const r = TECLAS[e.key]
      if (!r || (e.target as Element).closest?.('textarea, input')) return
      e.preventDefault()
      virarRef.current(r)
    }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [fase])

  const jogar = () => { fila.current = []; setP(comecar()); setFase('valendo'); (document.activeElement as HTMLElement | null)?.blur() }
  const [cabeca, ...corpo] = p.corpo
  return (
    <div className="cobrinha" data-fase={fase}
      onPointerDown={(e) => { dedo.current = [e.clientX, e.clientY]; if (fase === 'valendo') e.currentTarget.setPointerCapture(e.pointerId) }}
      onPointerMove={(e) => {
        const d = dedo.current
        if (!d) return
        const dx = e.clientX - d[0], dy = e.clientY - d[1]
        if (Math.hypot(dx, dy) < 16) return
        dedo.current = [e.clientX, e.clientY]
        virar(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)])
      }}
      onPointerUp={() => { dedo.current = null }} onPointerCancel={() => { dedo.current = null }}>
      <div className="terreiro" data-cabeca={cabeca.join()} data-comida={p.comida.join()}>
        {corpo.map((c, i) => <i key={i} style={{ ...em(c), scale: String(1 - (i / corpo.length) * 0.35) }} />)}
        <b style={em(p.comida)} />
        <span style={em(cabeca)}><Olhos estado={p.fim ? 'tonto' : 'inativo'} animar={animar} className="h-full w-auto" /></span>
        {fase !== 'valendo' && (
          <div className="absolute inset-0 z-2 grid place-content-center justify-items-center gap-2 rounded-[inherit] bg-black/65 text-center">
            <p className="text-lg leading-tight font-semibold">{fase === 'pronto' ? 'Deslize o dedo para virar' : pontos > 0 && pontos >= recorde ? 'Recorde novo!' : 'Ai! Mordi meu rabo.'}</p>
            <button className="botao bg-chama text-black" onClick={jogar}>{fase === 'pronto' ? 'Começar' : 'De novo'}</button>
          </div>
        )}
      </div>
      <p role="status" className="text-sm font-medium tabular-nums">{pontos} {pontos === 1 ? 'ponto' : 'pontos'}{recorde > 0 && `, recorde ${recorde}`}</p>
    </div>
  )
}
