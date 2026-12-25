'use client'

import { Activity, Brain, Flame, History, ListTodo, Repeat, Tag, Settings2, Sparkles, SquarePen, UserRound, type LucideIcon } from 'lucide-react'
import { useLista } from '@/ganchos/useLista'
import type { Conversa } from '@/lib/tipos'

export type Destino = 'conversas' | 'assistente' | 'ajustes' | 'perfil' | 'agenda' | 'habitos' | 'memoria' | 'rotinas' | 'precos' | 'atividade'

const PRINCIPAIS: [Destino, string, LucideIcon][] = [['conversas', 'Histórico', History], ['assistente', 'Assistente', Sparkles], ['ajustes', 'Configurações', Settings2], ['perfil', 'Perfil', UserRound]]
const SEUS: [Destino, string, LucideIcon][] = [['agenda', 'Agenda', ListTodo], ['habitos', 'Hábitos', Flame], ['memoria', 'Memória', Brain], ['rotinas', 'Rotinas', Repeat], ['precos', 'Preços', Tag], ['atividade', 'Atividade', Activity]]

export function Menu({ nome, ir, nova, abrir, atual, versao, recentes }: {
  nome: string; ir(d: Destino): void; nova(): void; abrir(id: string): void; atual: string | null; versao: number; recentes?: boolean
}) {
  const item = ([d, rotulo, Icone]: [Destino, string, LucideIcon]) => (
    <li key={d}><button className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left font-medium hover:bg-tinta/8" onClick={() => ir(d)}><Icone size={19} className="text-tinta-2" />{rotulo}</button></li>
  )
  return (
    <nav aria-label="Menu" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto [scrollbar-width:none]">
      <button className="botao justify-start bg-laranja px-3 text-noite" onClick={nova}><SquarePen size={19} />Nova conversa</button>
      <ul className="grid gap-0.5">{PRINCIPAIS.map(item)}</ul>
      <ul className="grid gap-0.5 border-t border-linha pt-3">{SEUS.map(item)}</ul>
      {recentes && <Recentes abrir={abrir} atual={atual} versao={versao} />}
      {nome && <p className="mt-auto truncate px-3 text-sm text-tinta-2">{nome}</p>}
    </nav>
  )
}

function Recentes({ abrir, atual, versao }: { abrir(id: string): void; atual: string | null; versao: number }) {
  const { lista } = useLista<Conversa>('/api/conversas', versao)
  if (!lista?.length) return null
  return (
    <div className="flex min-h-40 flex-col border-t border-linha pt-3">
      <h2 className="px-3 pb-1 text-sm font-medium tracking-normal text-tinta-2">Recentes</h2>
      <ul className="min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
        {lista.slice(0, 20).map((c) => (
          <li key={c.id}><button aria-current={c.id === atual || undefined} title={c.titulo} onClick={() => abrir(c.id)}
            className="block min-h-10 w-full truncate rounded-xl px-3 text-left text-[0.9375rem] hover:bg-tinta/8 aria-[current]:bg-tinta/10">{c.titulo}</button></li>
        ))}
      </ul>
    </div>
  )
}
