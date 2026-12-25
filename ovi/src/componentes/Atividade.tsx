'use client'

import { Check, TriangleAlert } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { AcaoRegistrada, Confirmacao } from '@/lib/tipos'
import { Confirmar } from './Confirmar'
import { Situacao } from './Painel'

const formato = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const ORIGEM: Record<string, string> = { conversa: 'na conversa', rotina: 'numa rotina', confirmada: 'com a sua confirmação', 'segundo plano': 'sozinho' }

export function Atividade({ versao, resolvida }: { versao: number; resolvida(id: string): void }) {
  const [d, setD] = useState<{ acoes: AcaoRegistrada[]; pendentes: Confirmacao[] } | null>(null)
  const [erro, setErro] = useState('')
  const carregar = useCallback(async () => { try { setD(await api('/api/acoes')); setErro('') } catch (e) { setErro((e as Error).message) } }, [])
  useEffect(() => { void carregar() }, [carregar, versao])
  return (
    <>
      <p className="text-tinta-2">Tudo o que o OVI criou, mudou ou leu por você. Fica guardado por 90 dias.</p>
      <Situacao carregando={!d} erro={erro} tentar={carregar} vazio={d && !d.acoes.length && !d.pendentes.length ? 'Nada por aqui ainda.' : ''} />
      {!!d?.pendentes.length && (
        <section className="mt-5 grid gap-3"><h3 className="font-bold">Esperando você</h3>{d.pendentes.map((c) => <Confirmar key={c.id} c={c} aoResolver={() => { resolvida(c.id); void carregar() }} />)}</section>
      )}
      <ul className="mt-4">
        {d?.acoes.map((a) => (
          <li key={a.id} className="flex gap-3 border-b border-linha/70 py-3 last:border-0">
            {a.ok ? <Check size={18} className="mt-0.5 flex-none text-brasa" aria-label="Feito" /> : <TriangleAlert size={18} className="mt-0.5 flex-none text-brasa" aria-label="Não deu certo" />}
            <div className="min-w-0"><p className="break-words">{a.resumo}{!a.ok && ' (não deu certo)'}</p><p className="text-sm text-tinta-2">{formato.format(new Date(a.criado_em))}, {ORIGEM[a.origem] ?? a.origem}</p></div>
          </li>
        ))}
      </ul>
      {!!d?.acoes.length && <button className="mt-4 min-h-11 font-semibold text-brasa underline underline-offset-3" onClick={async () => { if (confirm('Limpar o registro de atividade?')) { await api('/api/acoes', 'DELETE').catch((e: Error) => setErro(e.message)); void carregar() } }}>Limpar registro</button>}
    </>
  )
}
