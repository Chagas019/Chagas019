'use client'

import { useEffect, useRef, useState } from 'react'
import { clique } from '@/lib/clique'

const SEGURAR = 550
/** Botão físico da lateral: afunda, estala e vibra. Um toque faz uma coisa, segurar faz outra. */
export function BotaoLateral({ nome, dica, aoTocar, aoSegurar, aoApertar, mostrar }: { nome: string; dica: string; aoTocar(): void; aoSegurar(): void; aoApertar(sim: boolean): void; mostrar(t: string): void }) {
  const [apertado, setApertado] = useState(false)
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined)
  const segurou = useRef(false)
  useEffect(() => () => clearTimeout(relogio.current), [])
  const soltar = () => { if (apertado) { clique(false); aoApertar(false) } setApertado(false); clearTimeout(relogio.current) }
  return (
    <button className="botao-lateral" aria-label={nome} title={`${nome}. ${dica}.`} data-apertado={apertado || undefined}
      onPointerDown={(e) => {
        if (e.button) return
        segurou.current = false
        setApertado(true)
        aoApertar(true)
        clique(true)
        relogio.current = setTimeout(() => { segurou.current = true; clique(true, 30); aoSegurar() }, SEGURAR)
      }}
      onPointerUp={soltar} onPointerCancel={soltar} onPointerLeave={soltar} onContextMenu={(e) => e.preventDefault()}
      // O clique também vem do teclado, que só tem a função de toque; as de segurar têm botão próprio na tela.
      onClick={() => { if (segurou.current) { segurou.current = false; return } aoTocar(); mostrar(dica) }}>
      <i aria-hidden />
    </button>
  )
}
