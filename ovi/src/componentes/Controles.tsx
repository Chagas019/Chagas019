'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Ovi } from '@/ganchos/useOvi'
import { api } from '@/lib/api'
import type { Config, RespostaConfig } from '@/lib/tipos'

export const Secao = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <section className="border-b border-linha py-6 first:pt-2 last:border-0"><h3 className="mb-4 text-lg font-bold">{titulo}</h3><div className="grid gap-4">{children}</div></section>
)
export const Campo = ({ nome, dica, children }: { nome: string; dica?: ReactNode; children: ReactNode }) => (
  <label className="grid gap-1.5"><span className="font-medium">{nome}</span>{children}{dica && <span className="text-sm text-tinta-2">{dica}</span>}</label>
)
export const Chave = ({ nome, dica, valor, mudar }: { nome: string; dica?: string; valor: boolean; mudar(v: boolean): void }) => (
  <label className="flex items-center justify-between gap-4 text-left">
    <span><span className="font-medium">{nome}</span>{dica && <span className="block text-sm text-tinta-2">{dica}</span>}</span>
    <input type="checkbox" role="switch" checked={valor} onChange={(e) => mudar(e.target.checked)}
      className="relative h-7 w-12 flex-none appearance-none rounded-full bg-tinta-2/45 transition-colors before:absolute before:top-1 before:left-1 before:size-5 before:rounded-full before:bg-white before:transition-transform checked:bg-laranja checked:before:translate-x-5" />
  </label>
)
export interface Recado { ok: boolean; texto: string }
export const Aviso = ({ r }: { r: Recado | null }) => <p role="status" className={`break-words text-sm font-medium empty:hidden ${r?.ok ? 'text-tinta' : 'text-brasa'}`}>{r?.texto}</p>

/** Edita as preferências na tela e grava sozinho meio segundo depois, ou ao fechar o painel. */
export function useAjustar(ovi: Ovi) {
  const [recado, setRecado] = useState<Recado | null>(null)
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pendente = useRef<Config | null>(null)
  const gravar = async () => {
    clearTimeout(espera.current)
    const config = pendente.current
    pendente.current = null
    if (!config) return true
    try {
      const n = await api<RespostaConfig>('/api/config', 'PUT', { config })
      // Não atropela o que foi digitado enquanto salvava.
      ovi.setAjustes((a) => (pendente.current && a ? { ...n, config: a.config } : n))
      return true
    } catch (e) { setRecado({ ok: false, texto: `Não salvei: ${(e as Error).message}` }); return false }
  }
  const gravarRef = useRef(gravar)
  gravarRef.current = gravar
  useEffect(() => () => { void gravarRef.current() }, [])

  const mudar = (m: Partial<Config>) => {
    const r = ovi.ajustes
    if (!r) return
    const config = { ...r.config, ...m }
    pendente.current = config
    ovi.setAjustes({ ...r, config })
    clearTimeout(espera.current)
    espera.current = setTimeout(() => void gravarRef.current(), 500)
  }
  return {
    recado, setRecado, gravar, mudar,
    voz: (m: Partial<Config['voz']>) => ovi.ajustes && mudar({ voz: { ...ovi.ajustes.config.voz, ...m } }),
    jeito: (m: Partial<Config['personalidade']>) => ovi.ajustes && mudar({ personalidade: { ...ovi.ajustes.config.personalidade, ...m } }),
  }
}
