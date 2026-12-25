'use client'

import { useState } from 'react'
import { api, ErroApi } from '@/lib/api'
import type { Confirmacao } from '@/lib/tipos'

/** O que a IA preparou, por inteiro. Só acontece se a pessoa tocar no botão. */
export function Confirmar({ c, aoResolver }: { c: Confirmacao; aoResolver(texto: string, fez: boolean): void }) {
  const [indo, setIndo] = useState(false)
  const [erro, setErro] = useState('')
  const responder = async (sim: boolean) => {
    setIndo(true)
    setErro('')
    try { aoResolver((await api<{ texto: string }>(`/api/acoes/${c.id}`, 'POST', { sim })).texto, sim) } catch (e) {
      if ((e as ErroApi).codigo === 'nao_encontrado') aoResolver((e as Error).message, false)
      else { setErro((e as Error).message); setIndo(false) }
    }
  }
  return (
    <section aria-label={c.titulo} className="rounded-3xl border border-laranja/60 bg-cartao p-4 text-left text-[#fff4ec]">
      <h3 className="text-lg font-semibold">{c.titulo}</h3>
      <dl className="mt-2 grid gap-1 text-sm">
        {c.linhas.map(([n, v]) => <div key={n} className="flex gap-2"><dt className="flex-none text-[#c3a999]">{n}</dt><dd className="min-w-0 break-words">{v}</dd></div>)}
      </dl>
      {c.texto && <p className="mt-3 max-h-48 overflow-y-auto rounded-2xl bg-black/30 p-3 text-sm break-words whitespace-pre-wrap" tabIndex={0}>{c.texto}</p>}
      {erro && <p role="alert" className="mt-3 text-sm text-[#ff8a55]">{erro}</p>}
      <div className="mt-3 flex gap-2">
        <button className="botao flex-1 bg-laranja text-noite" disabled={indo} onClick={() => responder(true)}>{indo ? 'Só um instante...' : c.botao}</button>
        <button className="botao bg-white/12" disabled={indo} onClick={() => responder(false)}>Cancelar</button>
      </div>
    </section>
  )
}
