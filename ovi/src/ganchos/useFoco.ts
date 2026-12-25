'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export const relogio = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/** Cronômetro de foco. Guarda a hora do fim, então continua certo com a tela apagada ou depois de recarregar. */
export function useFoco(aoAcabar: (minutos: number) => void) {
  const [minutos, setMinutos] = useState(25)
  const [resta, setResta] = useState(25 * 60)
  const [fim, setFim] = useState<number | null>(null)
  const som = useRef<AudioContext | null>(null)
  const avisar = useRef(aoAcabar)
  avisar.current = aoAcabar

  useEffect(() => {
    try {
      const g = JSON.parse(localStorage.getItem('ovi:foco') ?? 'null')
      if (g?.fim > Date.now()) { setMinutos(g.minutos); setResta((g.fim - Date.now()) / 1000); setFim(g.fim) }
    } catch { /* sem armazenamento: vale só enquanto a página está aberta */ }
  }, [])
  const guardar = (f: number | null, m: number) => {
    try { if (f) localStorage.setItem('ovi:foco', JSON.stringify({ fim: f, minutos: m })); else localStorage.removeItem('ovi:foco') } catch { /* idem */ }
  }

  useEffect(() => {
    if (!fim) return
    const ver = () => {
      const r = (fim - Date.now()) / 1000
      if (r > 0) return setResta(r)
      setFim(null)
      setResta(minutos * 60)
      guardar(null, 0)
      const ctx = som.current
      if (ctx) [0, 0.22, 0.44, 0.9, 1.12, 1.34].forEach((t, i) => {
        const o = ctx.createOscillator(), v = ctx.createGain(), em = ctx.currentTime + t
        o.frequency.value = [660, 880, 1175][i % 3]
        v.gain.setValueAtTime(0.0001, em)
        v.gain.exponentialRampToValueAtTime(0.35, em + 0.02)
        v.gain.exponentialRampToValueAtTime(0.0001, em + 0.35)
        o.connect(v).connect(ctx.destination)
        o.start(em)
        o.stop(em + 0.4)
      })
      navigator.vibrate?.([200, 100, 200])
      avisar.current(minutos)
    }
    ver()
    const t = setInterval(ver, 250)
    return () => clearInterval(t)
  }, [fim, minutos])

  const ajustar = useCallback((m: number) => { setMinutos(m); setResta(m * 60) }, [])
  const iniciar = (m: number, segundos = m * 60) => {
    // O som só pode ser liberado dentro de um toque.
    som.current ??= new AudioContext()
    void som.current.resume()
    const f = Date.now() + segundos * 1000
    setMinutos(m)
    setResta(segundos)
    setFim(f)
    guardar(f, m)
  }
  const alternar = () => { if (fim) { setFim(null); guardar(null, 0) } else iniciar(minutos, resta) }
  const zerar = () => { setFim(null); setResta(minutos * 60); guardar(null, 0) }
  return { minutos, resta, rodando: !!fim, ajustar, iniciar, alternar, zerar }
}
export type Foco = ReturnType<typeof useFoco>
