'use client'

import { Check, Flame, Plus, Trash2 } from 'lucide-react'
import { useLista } from '@/ganchos/useLista'
import type { Habito } from '@/lib/habitos'
import { Situacao } from './Painel'

const letra = (dia: string) => new Date(`${dia}T12:00`).toLocaleDateString('pt-BR', { weekday: 'narrow' })

export function Habitos({ versao, aoCumprir }: { versao: number; aoCumprir(): void }) {
  const fuso = Intl.DateTimeFormat().resolvedOptions().timeZone
  const { lista, erro, carregar, fazer } = useLista<Habito>(`/api/habitos?fuso=${encodeURIComponent(fuso)}`, versao)
  const marcar = async (h: Habito) => {
    const feitoHoje = !h.feitoHoje
    if (await fazer(`/api/habitos/${h.id}`, 'PATCH', { feitoHoje, fuso }) && feitoHoje) aoCumprir()
  }
  return (
    <>
      <p className="text-tinta-2">Um toque por dia e a sequência cresce. Também vale contar para ele: &ldquo;bebi água&rdquo;.</p>
      <form className="mt-4 flex gap-2" onSubmit={async (e) => {
        e.preventDefault()
        const f = e.currentTarget, nome = String(new FormData(f).get('nome')).trim()
        if (nome && await fazer('/api/habitos', 'POST', { nome, fuso })) f.reset()
      }}>
        <input name="nome" required maxLength={60} className="campo" placeholder="Ler 10 páginas" aria-label="Novo hábito" />
        <button className="botao flex-none bg-tinta text-creme"><Plus size={18} />Criar</button>
      </form>
      <Situacao carregando={!lista} erro={erro} tentar={carregar} vazio={lista?.length ? '' : 'Nenhum hábito ainda. Comece com um bem fácil.'} />
      <ul className="mt-4">
        {lista?.map((h) => (
          <li key={h.id} className="flex items-center gap-3 border-b border-linha/70 py-3 last:border-0">
            <button aria-pressed={h.feitoHoje} aria-label={`${h.nome}: feito hoje`} onClick={() => void marcar(h)}
              className={`grid size-12 flex-none place-items-center rounded-full transition active:scale-90 ${h.feitoHoje ? 'bg-laranja text-noite' : 'border-2 border-linha bg-transparent text-transparent hover:text-linha'}`}><Check size={24} strokeWidth={3} /></button>
            <div className="min-w-0 flex-1">
              <p className="font-semibold break-words">{h.nome}</p>
              <p className="flex items-center gap-1 text-sm text-tinta-2">
                <Flame size={15} className={h.sequencia ? 'text-brasa' : ''} aria-hidden />{h.sequencia} {h.sequencia === 1 ? 'dia' : 'dias seguidos'}{h.recorde > h.sequencia && `, recorde ${h.recorde}`}
              </p>
              <div className="mt-1.5 flex gap-1.5" role="img" aria-label={`${h.semana.filter((d) => d.feito).length} dos últimos 7 dias`}>
                {h.semana.map((d) => <span key={d.dia} className={`grid size-6 place-items-center rounded-full text-xs uppercase ${d.feito ? 'bg-laranja font-semibold text-noite' : 'bg-creme-2 text-tinta-2'}`}>{letra(d.dia)}</span>)}
              </div>
            </div>
            <button className="icone text-tinta-2" aria-label={`Apagar: ${h.nome}`} onClick={() => { if (confirm(`Apagar "${h.nome}" e todo o histórico dele?`)) void fazer(`/api/habitos/${h.id}`, 'DELETE') }}><Trash2 size={17} /></button>
          </li>
        ))}
      </ul>
    </>
  )
}
