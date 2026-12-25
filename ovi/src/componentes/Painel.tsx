'use client'

import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

export function Painel({ aberto, aoFechar, titulo, esquerda, acao, children }: {
  aberto: boolean; aoFechar(): void; titulo: string; esquerda?: boolean; acao?: ReactNode; children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const estaAberto = useRef(aberto)
  estaAberto.current = aberto
  useEffect(() => {
    const d = ref.current!
    if (aberto && !d.open) d.showModal()
    if (!aberto && d.open) d.close()
  }, [aberto])
  return (
    <dialog ref={ref} className={`painel ${esquerda ? 'esquerda' : ''}`} aria-label={titulo} onClose={() => { if (estaAberto.current) aoFechar() }} onClick={(e) => { if (e.target === ref.current) aoFechar() }}>
      <div className="flex h-full flex-col">
        <header className="flex items-center gap-2 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-2">
          <h2 className="flex-1 text-3xl font-medium uppercase">{titulo}</h2>
          {acao}
          <button className="icone" onClick={aoFechar} aria-label="Fechar"><X size={22} /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{aberto && children}</div>
      </div>
    </dialog>
  )
}

/** Carregamento, erro e vazio, iguais em todas as listas. */
export function Situacao({ carregando, erro, vazio, tentar }: { carregando: boolean; erro: string; vazio?: string; tentar(): void }) {
  if (erro) return <div role="alert" className="py-8 text-center"><p className="text-brasa">{erro}</p><button onClick={tentar} className="botao mt-3 bg-creme-2">Tentar de novo</button></div>
  if (carregando) return <div role="status" aria-label="Carregando" className="pontos flex justify-center gap-1.5 py-10"><i /><i /><i /></div>
  return vazio ? <p className="mx-auto max-w-xs py-10 text-center text-tinta-2">{vazio}</p> : null
}
