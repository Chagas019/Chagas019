'use client'

import { MessageSquare, Play, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useLista } from '@/ganchos/useLista'
import { api } from '@/lib/api'
import type { Rotina } from '@/lib/tipos'
import { Avisos } from './Avisos'
import { Situacao } from './Painel'

const LETRAS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'], DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
const PRONTAS = [
  { titulo: 'Resumo do dia', hora: '07:00', dias: '0123456', pedido: 'Faz o resumo do meu dia: compromissos, lembretes, tarefas pendentes e a previsão do tempo da minha cidade, se você souber qual é.' },
  { titulo: 'Notícias da manhã', hora: '08:00', dias: '12345', pedido: 'Traz as 5 notícias mais importantes de hoje no Brasil, uma frase para cada, com os links.' },
  { titulo: 'Fechamento da semana', hora: '18:00', dias: '5', pedido: 'Olha minhas tarefas e compromissos: o que ficou pendente esta semana e o que vem na próxima? Sugere por onde começar.' },
]
const proxima = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const VAZIA = { titulo: '', pedido: '', hora: '08:00', dias: '0123456' }

export function Rotinas({ versao, abrir }: { versao: number; abrir(id: string): void }) {
  const { lista, erro, carregar, fazer } = useLista<Rotina>('/api/rotinas', versao)
  const [n, setN] = useState(VAZIA)
  const [rodando, setRodando] = useState('')
  const [falha, setFalha] = useState('')
  const testar = async (id: string) => {
    setRodando(id)
    setFalha('')
    try { abrir((await api<{ conversaId: string }>(`/api/rotinas/${id}`, 'POST')).conversaId) } catch (e) { setFalha((e as Error).message); void carregar() } finally { setRodando('') }
  }
  return (
    <>
      <p className="text-tinta-2">Pedidos que o OVI faz sozinho na hora marcada. O resultado fica numa conversa e chega por notificação.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {PRONTAS.map((p) => <button key={p.titulo} type="button" className="botao border border-linha bg-tinta/6 px-4 text-sm font-medium hover:bg-tinta/12" onClick={() => setN(p)}>{p.titulo}</button>)}
      </div>
      <form className="mt-4 grid gap-3" onSubmit={async (e) => {
        e.preventDefault()
        if (await fazer('/api/rotinas', 'POST', { ...n, fuso: Intl.DateTimeFormat().resolvedOptions().timeZone })) setN(VAZIA)
      }}>
        <div className="flex gap-2">
          <input required maxLength={60} className="campo" placeholder="Nome da rotina" aria-label="Nome da rotina" value={n.titulo} onChange={(e) => setN({ ...n, titulo: e.target.value })} />
          <input required type="time" className="campo w-32! flex-none" aria-label="Horário" value={n.hora} onChange={(e) => setN({ ...n, hora: e.target.value })} />
        </div>
        <textarea required minLength={3} maxLength={2000} rows={3} className="campo" placeholder="O que o OVI deve fazer?" aria-label="O que o OVI deve fazer" value={n.pedido} onChange={(e) => setN({ ...n, pedido: e.target.value })} />
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Dias da semana">
          {LETRAS.map((l, i) => {
            const sim = n.dias.includes(String(i))
            return <button key={i} type="button" aria-pressed={sim} aria-label={DIAS[i]} className={`size-11 flex-none rounded-full font-semibold ${sim ? 'bg-laranja text-noite' : 'bg-creme-2 text-tinta-2'}`} onClick={() => setN({ ...n, dias: sim ? n.dias.replace(String(i), '') : [...n.dias, String(i)].sort().join('') })}>{l}</button>
          })}
        </div>
        <button className="botao justify-self-start bg-tinta text-creme" disabled={!n.dias}><Plus size={18} />Criar rotina</button>
      </form>
      {falha && <p role="alert" className="mt-3 text-sm text-brasa">{falha}</p>}
      <Situacao carregando={!lista} erro={erro} tentar={carregar} vazio={lista?.length ? '' : 'Nenhuma rotina. Escolha uma pronta acima ou escreva a sua.'} />
      <ul className="mt-4">
        {lista?.map((r) => (
          <li key={r.id} className="border-b border-linha/70 py-4 last:border-0">
            <label className="flex items-center gap-3">
              <span className="min-w-0 flex-1"><span className="block font-semibold break-words">{r.titulo}</span><span className="block text-sm text-tinta-2">{r.ativa ? `Próxima: ${proxima.format(new Date(r.proxima))}` : 'Desligada'}</span></span>
              <input type="checkbox" role="switch" aria-label={`Ligar ${r.titulo}`} checked={r.ativa} onChange={() => fazer(`/api/rotinas/${r.id}`, 'PATCH', { ativa: !r.ativa })} className="size-5 accent-laranja" />
            </label>
            <p className="mt-1 text-sm break-words">{r.pedido}</p>
            {r.erro && <p className="mt-1 text-sm text-brasa">Última vez não funcionou: {r.erro}</p>}
            <div className="mt-1 -ml-2 flex">
              <button className="botao px-3 text-sm" disabled={!!rodando} onClick={() => testar(r.id)}><Play size={16} />{rodando === r.id ? 'Fazendo...' : 'Fazer agora'}</button>
              {r.conversa_id && <button className="botao px-3 text-sm" onClick={() => abrir(r.conversa_id!)}><MessageSquare size={16} />Ver respostas</button>}
              <button className="icone ml-auto text-tinta-2" aria-label={`Apagar ${r.titulo}`} onClick={() => fazer(`/api/rotinas/${r.id}`, 'DELETE')}><Trash2 size={17} /></button>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-6 border-t border-linha pt-5"><Avisos /></div>
    </>
  )
}
