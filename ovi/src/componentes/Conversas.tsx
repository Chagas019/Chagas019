'use client'

import { Check, Pencil, Search, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLista } from '@/ganchos/useLista'
import type { Conversa } from '@/lib/tipos'
import { Situacao } from './Painel'

const quando = (d: string) => {
  const x = new Date(d)
  return x.toDateString() === new Date().toDateString()
    ? x.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    : x.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })
}

export function Conversas({ atual, versao, abrir, apagou }: { atual: string | null; versao: number; abrir(id: string): void; apagou(id: string): void }) {
  const [texto, setTexto] = useState('')
  const [busca, setBusca] = useState('')
  const [editando, setEditando] = useState<string | null>(null)
  useEffect(() => { const t = setTimeout(() => setBusca(texto), 250); return () => clearTimeout(t) }, [texto])
  const { lista, erro, carregar, fazer } = useLista<Conversa>(`/api/conversas?busca=${encodeURIComponent(busca)}`, versao)
  return (
    <>
      <label className="relative block">
        <Search size={18} className="absolute top-3 left-3.5 text-tinta-2" />
        <input type="search" className="campo pl-10" placeholder="Buscar nas conversas" aria-label="Buscar nas conversas" value={texto} onChange={(e) => setTexto(e.target.value)} />
      </label>
      <Situacao carregando={!lista} erro={erro} tentar={carregar} vazio={lista?.length ? '' : busca ? 'Nada com esse termo.' : 'Nenhuma conversa ainda. Mande um oi!'} />
      <ul className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-1">
        {lista?.map((c) => (
          <li key={c.id} className={`flex items-center rounded-2xl ${c.id === atual ? 'bg-creme-2' : ''}`}>
            {editando === c.id ? (
              <form className="flex flex-1 items-center gap-1 p-1" onSubmit={async (e) => {
                e.preventDefault()
                const titulo = String(new FormData(e.currentTarget).get('titulo'))
                if (await fazer(`/api/conversas/${c.id}`, 'PATCH', { titulo })) setEditando(null)
              }}>
                <input name="titulo" className="campo" defaultValue={c.titulo} required maxLength={120} autoFocus aria-label="Novo nome" />
                <button className="icone" aria-label="Salvar nome"><Check size={20} /></button>
              </form>
            ) : (
              <>
                <button onClick={() => abrir(c.id)} className="min-w-0 flex-1 rounded-2xl px-3 py-3 text-left hover:bg-creme-2">
                  <span className="block truncate font-medium">{c.titulo}</span>
                  <span className="text-sm text-tinta-2">{quando(c.atualizado_em)}</span>
                </button>
                <button className="icone text-tinta-2" aria-label={`Renomear ${c.titulo}`} onClick={() => setEditando(c.id)}><Pencil size={17} /></button>
                <button className="icone text-tinta-2" aria-label={`Apagar ${c.titulo}`} onClick={async () => {
                  if (confirm('Apagar esta conversa de vez?') && (await fazer(`/api/conversas/${c.id}`, 'DELETE'))) apagou(c.id)
                }}><Trash2 size={17} /></button>
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
