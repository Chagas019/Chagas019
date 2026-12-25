'use client'

import { useCallback, useEffect, useRef, type RefObject } from 'react'

/**
 * Física do aparelho girando: segue o dedo, continua no embalo e assenta na face mais próxima.
 * Escreve direto no elemento, sem passar pelo React a cada quadro.
 */
export function useGiro(alvo: RefObject<HTMLElement | null>, aoVirar: (costas: boolean) => void, aoTontear: () => void) {
  const g = useRef({ y: 0, x: 0, vy: 0, vx: 0, px: 0, py: 0, em: 0, segurando: false, destino: null as number | null, costas: false, tonto: false, quadro: 0, antes: 0 })
  const avisos = useRef({ aoVirar, aoTontear })
  avisos.current = { aoVirar, aoTontear }

  const desenhar = useCallback(() => {
    const el = alvo.current
    if (!el) return
    const { x, y } = g.current
    const plano = !x && !y
    el.toggleAttribute('data-3d', !plano)
    el.style.setProperty('--ry', `${y.toFixed(2)}deg`)
    el.style.setProperty('--rx', `${x.toFixed(2)}deg`)
    el.style.setProperty('--brilho', `${(50 + Math.sin((y * Math.PI) / 180) * 50 + x * 0.6).toFixed(1)}%`)
    const costas = Math.cos((y * Math.PI) / 180) < 0
    if (costas !== g.current.costas) { g.current.costas = costas; avisos.current.aoVirar(costas) }
  }, [alvo])

  const passo = useCallback((agora: number) => {
    const s = g.current
    const dt = Math.min(0.032, (agora - s.antes) / 1000)
    s.antes = agora
    if (!s.segurando) {
      if (s.destino === null && Math.abs(s.vy) < 260) s.destino = Math.round((s.y + s.vy * 0.18) / 180) * 180
      if (s.destino === null) s.vy *= Math.exp(-1.1 * dt)
      else s.vy += ((s.destino - s.y) * 70 - s.vy * 11) * dt
      s.vx += (-s.x * 90 - s.vx * 12) * dt
      s.y += s.vy * dt
      s.x += s.vx * dt
      if (s.destino !== null && Math.abs(s.destino - s.y) < 0.15 && Math.abs(s.vy) < 2 && Math.abs(s.x) < 0.15) {
        s.y = ((s.destino % 360) + 360) % 360
        Object.assign(s, { x: 0, vx: 0, vy: 0, destino: null, quadro: 0 })
        return desenhar()
      }
    }
    desenhar()
    s.quadro = requestAnimationFrame(passo)
  }, [desenhar])
  const acordar = useCallback(() => {
    if (g.current.quadro) return
    g.current.antes = performance.now()
    g.current.quadro = requestAnimationFrame(passo)
  }, [passo])
  useEffect(() => () => { cancelAnimationFrame(g.current.quadro); g.current.quadro = 0 }, [])

  const pegar = useCallback((e: { clientX: number; clientY: number; timeStamp: number }) => {
    Object.assign(g.current, { px: e.clientX, py: e.clientY, em: e.timeStamp, segurando: true, destino: null, vy: 0, vx: 0, tonto: false })
    acordar()
  }, [acordar])
  const mover = useCallback((e: { clientX: number; clientY: number; timeStamp: number }) => {
    const s = g.current
    if (!s.segurando) return
    const dt = Math.max(6, e.timeStamp - s.em) / 1000
    const dy = (e.clientX - s.px) * 0.55
    const dx = -(e.clientY - s.py) * 0.3 * (1 - Math.min(1, Math.abs(s.x) / 55))
    s.y += dy
    s.x += dx
    s.vy = Math.max(-2200, Math.min(2200, s.vy * 0.4 + (dy / dt) * 0.6))
    Object.assign(s, { px: e.clientX, py: e.clientY, em: e.timeStamp })
  }, [])
  const soltar = useCallback((e: { timeStamp: number }) => {
    const s = g.current
    if (!s.segurando) return
    s.segurando = false
    if (e.timeStamp - s.em > 180) s.vy = 0
    if (Math.abs(s.vy) > 750) avisos.current.aoTontear()
  }, [])
  /** Meia-volta sem arrastar: atalho, teclado e botão das costas. */
  const virar = useCallback(() => {
    const s = g.current
    s.segurando = false
    s.destino = (Math.round(s.y / 180) + 1) * 180
    acordar()
  }, [acordar])
  return { pegar, mover, soltar, virar }
}
