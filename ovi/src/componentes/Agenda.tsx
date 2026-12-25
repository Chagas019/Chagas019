'use client'

import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useLista } from '@/ganchos/useLista'
import type { Item, TipoItem } from '@/lib/tipos'
import { Situacao } from './Painel'

const ABAS: { id: TipoItem; nome: string; novo: string; vazio: string }[] = [
  { id: 'tarefa', nome: 'Tarefas', novo: 'Nova tarefa', vazio: 'Nada pendente. Peça "crie uma lista de..." ou escreva acima.' },
  { id: 'compromisso', nome: 'Compromissos', novo: 'Novo compromisso', vazio: 'Agenda livre. Diga "marca dentista sexta às 15h".' },
  { id: 'lembrete', nome: 'Lembretes', novo: 'Lembrar de...', vazio: 'Sem lembretes. Diga "me lembra daqui a 10 minutos de...".' },
]
const formato = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export function Agenda({ versao }: { versao: number }) {
  const [aba, setAba] = useState<TipoItem>('tarefa')
  const { lista, erro, carregar, fazer } = useLista<Item>('/api/itens', versao)
  const [avisos, setAvisos] = useState(() => ('Notification' in window ? Notification.permission : 'denied'))
  const info = ABAS.find((a) => a.id === aba)!
  const daAba = lista?.filter((i) => i.tipo === aba) ?? []
  const grupos = [...new Set(daAba.map((i) => i.lista))].sort()

  async function criar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = e.currentTarget
    const d = new FormData(f)
    const quando = d.get('quando')
    const ok = await fazer('/api/itens', 'POST', {
      tipo: aba, titulo: d.get('titulo'), lista: d.get('lista') || undefined, quando: quando ? new Date(String(quando)).toISOString() : null,
    })
    if (ok) f.reset()
  }

  return (
    <>
      <div role="tablist" className="flex gap-1 rounded-full bg-creme-2 p-1">
        {ABAS.map((a) => (
          <button key={a.id} role="tab" aria-selected={aba === a.id} onClick={() => setAba(a.id)}
            className={`min-h-10 flex-1 rounded-full px-2 text-sm font-semibold transition-colors ${aba === a.id ? 'bg-tinta text-noite' : 'text-tinta-2'}`}>
            {a.nome}
          </button>
        ))}
      </div>
      <form key={aba} onSubmit={criar} className="mt-4 grid gap-2">
        <div className="flex gap-2">
          <input name="titulo" required maxLength={500} className="campo" placeholder={info.novo} aria-label={info.novo} />
          <button className="icone bg-tinta text-creme hover:bg-tinta" aria-label="Adicionar"><Plus size={22} /></button>
        </div>
        {aba === 'tarefa'
          ? <input name="lista" maxLength={80} className="campo" placeholder="Lista ou projeto (opcional)" aria-label="Lista ou projeto" />
          : <input name="quando" type="datetime-local" required className="campo" aria-label="Data e hora" />}
      </form>
      {aba !== 'tarefa' && (
        <p className="mt-3 text-sm text-tinta-2">
          Os avisos tocam enquanto o OVI estiver aberto.{' '}
          {avisos === 'default' && <button className="font-semibold text-brasa underline underline-offset-3" onClick={async () => setAvisos(await Notification.requestPermission())}>Permitir notificações</button>}
        </p>
      )}
      <Situacao carregando={!lista} erro={erro} tentar={carregar} vazio={daAba.length ? '' : info.vazio} />
      {grupos.map((g) => (
        <section key={g} className="mt-5">
          {g && <h3 className="mb-1 font-bold">{g}</h3>}
          <ul>
            {daAba.filter((i) => i.lista === g).map((i) => (
              <li key={i.id} className="flex items-center gap-1 border-b border-linha/70 last:border-0">
                <label className="flex min-w-0 flex-1 items-center gap-3 py-3">
                  <input type="checkbox" checked={i.concluido} onChange={() => fazer(`/api/itens/${i.id}`, 'PATCH', { concluido: !i.concluido }, (l) => l.map((x) => (x.id === i.id ? { ...x, concluido: !i.concluido } : x)))} className="size-5 flex-none accent-laranja" />
                  <span className="min-w-0">
                    <span className={`block break-words ${i.concluido ? 'text-tinta-2 line-through' : ''}`}>{i.titulo}</span>
                    {i.quando && <span className={`text-sm ${!i.concluido && new Date(i.quando) < new Date() ? 'text-brasa' : 'text-tinta-2'}`}>{formato.format(new Date(i.quando))}</span>}
                    {i.detalhes && <span className="block text-sm text-tinta-2">{i.detalhes}</span>}
                  </span>
                </label>
                <button className="icone text-tinta-2" aria-label={`Apagar ${i.titulo}`} onClick={() => fazer(`/api/itens/${i.id}`, 'DELETE')}><Trash2 size={17} /></button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
