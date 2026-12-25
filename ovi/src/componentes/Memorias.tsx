'use client'

import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useLista } from '@/ganchos/useLista'
import { CATEGORIAS_MEMORIA, type Memoria } from '@/lib/tipos'
import { Situacao } from './Painel'

const NOMES: Record<Memoria['categoria'], string> = { pessoal: 'Sobre você', preferencia: 'Preferências', projeto: 'Projetos', tarefa: 'Tarefas', contexto: 'Contexto', outro: 'Outras' }

export function Memorias({ versao }: { versao: number }) {
  const { lista, erro, carregar, fazer } = useLista<Memoria>('/api/memorias', versao)
  const [editando, setEditando] = useState<string | null>(null)
  const seletor = (padrao: string) => (
    <select name="categoria" defaultValue={padrao} className="campo w-auto" aria-label="Categoria">
      {CATEGORIAS_MEMORIA.map((c) => <option key={c} value={c}>{NOMES[c]}</option>)}
    </select>
  )
  const enviar = (id?: string) => async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = e.currentTarget
    if (await fazer(id ? `/api/memorias/${id}` : '/api/memorias', id ? 'PATCH' : 'POST', Object.fromEntries(new FormData(f)))) { setEditando(null); if (!id) f.reset() }
  }
  return (
    <>
      <p className="text-tinta-2">É isto que o OVI leva de uma conversa para outra. Só fica o que você quiser.</p>
      <form onSubmit={enviar()} className="mt-4 grid gap-2">
        <input name="conteudo" required maxLength={500} className="campo" placeholder="Algo para ele lembrar" aria-label="Nova memória" />
        <div className="flex gap-2">{seletor('pessoal')}<button className="botao flex-1 bg-tinta text-creme"><Plus size={18} />Guardar</button></div>
      </form>
      <Situacao carregando={!lista} erro={erro} tentar={carregar} vazio={lista?.length ? '' : 'Nada guardado ainda. Conte seu nome, um gosto ou um projeto.'} />
      {CATEGORIAS_MEMORIA.filter((c) => lista?.some((m) => m.categoria === c)).map((c) => (
        <section key={c} className="mt-6">
          <h3 className="mb-1 font-bold">{NOMES[c]}</h3>
          <ul>
            {lista!.filter((m) => m.categoria === c).map((m) => (
              <li key={m.id} className="border-b border-linha/70 last:border-0">
                {editando === m.id ? (
                  <form onSubmit={enviar(m.id)} className="grid gap-2 py-3">
                    <textarea name="conteudo" required maxLength={500} rows={2} className="campo" defaultValue={m.conteudo} autoFocus aria-label="Editar memória" />
                    <div className="flex flex-wrap gap-2">{seletor(m.categoria)}<button className="botao bg-tinta text-creme">Salvar</button><button type="button" className="botao" onClick={() => setEditando(null)}>Cancelar</button></div>
                  </form>
                ) : (
                  <div className="flex items-center gap-1 py-1.5">
                    <p className="min-w-0 flex-1 break-words">{m.conteudo}</p>
                    <button className="icone text-tinta-2" aria-label={`Editar: ${m.conteudo}`} onClick={() => setEditando(m.id)}><Pencil size={17} /></button>
                    <button className="icone text-tinta-2" aria-label={`Apagar: ${m.conteudo}`} onClick={() => fazer(`/api/memorias/${m.id}`, 'DELETE')}><Trash2 size={17} /></button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!!lista?.length && <button className="botao mt-8 w-full text-brasa hover:bg-creme-2" onClick={() => { if (confirm('Apagar TODAS as memórias? Não dá para desfazer.')) void fazer('/api/memorias', 'DELETE') }}>Apagar toda a memória</button>}
    </>
  )
}
