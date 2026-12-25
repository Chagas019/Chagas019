'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { evoluir, guardar, ler, nascer, somar, type Bicho } from '@/lib/bicho'

/** Fome, energia e alegria, guardadas neste aparelho. Passam com o relógio de verdade, inclusive com o app fechado. */
export function useBicho(dormindo: boolean) {
  const [bicho, setBicho] = useState<Bicho | null>(null)
  const atual = useRef<Bicho>(nascer(0))
  const mudar = useCallback((f: (b: Bicho) => Bicho) => {
    atual.current = f(atual.current)
    guardar(atual.current)
    setBicho(atual.current)
  }, [])
  useEffect(() => { mudar(() => ler(Date.now())) }, [mudar])
  useEffect(() => {
    const passar = () => mudar((b) => {
      const agora = Date.now()
      // Um buraco grande no relógio quer dizer que o app ficou parado em segundo plano.
      return evoluir(b, agora, agora - b.em > 120_000 ? 'fora' : dormindo ? 'soneca' : 'acordado')
    })
    if (!atual.current.em) return
    if (dormindo) passar()
    const t = setInterval(passar, dormindo ? 2000 : 20_000)
    const voltou = () => { if (!document.hidden) passar() }
    document.addEventListener('visibilitychange', voltou)
    return () => { passar(); clearInterval(t); document.removeEventListener('visibilitychange', voltou) }
  }, [dormindo, mudar])
  const ganhar = useCallback((g: Parameters<typeof somar>[1]) => mudar((b) => somar(b, g)), [mudar])
  return { bicho, ganhar }
}
