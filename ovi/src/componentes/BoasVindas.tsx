'use client'

import { useRef, useState, type ReactNode } from 'react'
import type { Ovi } from '@/ganchos/useOvi'
import { api } from '@/lib/api'
import type { Config, EstadoOlhos, RespostaConfig } from '@/lib/tipos'
import { Campo, Chave } from './Controles'
import { Janela } from './Janela'
import { Olhos } from './Olhos'

/** Primeiro acesso: apresenta, ensina e deixa ajustar. Dá para pular a qualquer momento. */
export function BoasVindas({ ovi, fim }: { ovi: Ovi; fim(): void }) {
  const r = ovi.ajustes!
  const [passo, setPasso] = useState(0)
  const [nome, setNome] = useState(r.eu.nome)
  const [c, setC] = useState<Config>(r.config)
  const [erro, setErro] = useState('')
  const [indo, setIndo] = useState(false)
  const titulo = useRef<HTMLHeadingElement>(null)
  const ir = (p: number) => { setPasso(p); requestAnimationFrame(() => titulo.current?.focus()) }

  const concluir = async (pulou: boolean) => {
    setIndo(true)
    try {
      if (!pulou && nome.trim() && nome.trim() !== r.eu.nome) await api('/api/conta', 'PATCH', { nome: nome.trim() })
      // Pular não muda nada além de não mostrar de novo.
      ovi.setAjustes(await api<RespostaConfig>('/api/config', 'PUT', { config: { ...(pulou ? r.config : { ...c, personalidade: { ...c.personalidade, nome: c.personalidade.nome.trim() || 'OVI' } }), apresentado: true } }))
      fim()
    } catch (e) { setErro((e as Error).message); setIndo(false) }
  }

  const PASSOS: { olhos: EstadoOlhos; titulo: string; corpo: ReactNode }[] = [
    { olhos: 'feliz', titulo: 'Oi! Eu sou o OVI', corpo: <p>Um assistente de verdade com dois olhos e muita curiosidade. Eu converso, escrevo, dou ideias, leio seus documentos e cuido da sua agenda. Meus olhos mostram o que está acontecendo: olho para cima quando penso e te encaro quando escuto.</p> },
    { olhos: 'respondendo', titulo: 'Fale do seu jeito', corpo: (
      <ul className="grid gap-3 text-left">
        <li><strong>Escreva</strong> no campo de baixo, como em qualquer conversa.</li>
        <li><strong>Fale</strong> tocando no microfone. Só escuto depois do seu toque, e a tela avisa enquanto escuto.</li>
        <li><strong>Mostre</strong> uma foto, um PDF ou um texto pelo clipe.</li>
        <li><strong>Explore</strong> arrastando o aparelho para cima: clima, mapa, foco, jogos e mais.</li>
      </ul>) },
    { olhos: 'surpreso', titulo: 'Me deixa do seu jeito', corpo: (
      <div className="grid gap-4 text-left">
        <Campo nome="Como posso te chamar?"><input className="campo" value={nome} maxLength={60} autoComplete="given-name" onChange={(e) => setNome(e.target.value)} /></Campo>
        <Campo nome="E eu, me chamo..."><input className="campo" value={c.personalidade.nome} maxLength={30} onChange={(e) => setC({ ...c, personalidade: { ...c.personalidade, nome: e.target.value } })} /></Campo>
        <Campo nome="Meu humor">
          <select className="campo" value={c.personalidade.humor} onChange={(e) => setC({ ...c, personalidade: { ...c.personalidade, humor: e.target.value as Config['personalidade']['humor'] } })}>
            <option value="brincalhao">Brincalhão</option><option value="equilibrado">Equilibrado</option><option value="serio">Sério</option>
          </select>
        </Campo>
        <Chave nome="Responder em voz alta" valor={c.voz.responderEmVoz} mudar={(v) => setC({ ...c, voz: { ...c.voz, responderEmVoz: v } })} />
      </div>) },
    { olhos: 'inativo', titulo: 'Seus dados são seus', corpo: (
      <div className="grid gap-4 text-left">
        <p>Suas conversas ficam na sua conta e ninguém mais as vê por aqui. Para responder, o que você escreve vai para a inteligência artificial conectada{r.ativo ? ` (${r.provedores[0] && r.eu.papel === 'membro' ? r.provedores[0].nome : r.provedores.find((p) => p.id === r.ativo!.provedor)?.nome})` : ''}. <a href="/privacidade" target="_blank" className="font-semibold text-brasa underline underline-offset-3">Saiba mais</a></p>
        <Chave nome="Posso guardar memórias sobre você?" dica="Nome, gostos e projetos, para eu não perguntar de novo. Você vê e apaga quando quiser." valor={c.memoriaAutomatica} mudar={(v) => setC({ ...c, memoriaAutomatica: v })} />
      </div>) },
  ]
  const p = PASSOS[passo], ultimo = passo === PASSOS.length - 1
  return (
    <Janela titulo="Boas-vindas" aoFechar={() => void concluir(true)}>
      <div className="grid gap-5 text-center">
        <Olhos estado={p.olhos} animar={c.animacoes} className="mx-auto h-28 w-auto" />
        <h2 ref={titulo} tabIndex={-1} className="manchete outline-none">{p.titulo}</h2>
        <div className="text-tinta-2 [&_strong]:text-tinta [&_.font-medium]:text-tinta">{p.corpo}</div>
        <p role="alert" className="text-sm font-medium text-brasa empty:hidden">{erro}</p>
        <p className="sr-only" role="status">Passo {passo + 1} de {PASSOS.length}</p>
        <div className="flex justify-center gap-2" aria-hidden>{PASSOS.map((_, i) => <i key={i} className={`h-1.5 rounded-full transition-all ${i === passo ? 'w-6 bg-laranja' : 'w-1.5 bg-tinta-2/50'}`} />)}</div>
        <div className="flex gap-2">
          {passo > 0 && <button className="botao bg-creme-2" onClick={() => ir(passo - 1)}>Voltar</button>}
          <button className="botao flex-1 bg-laranja text-noite" disabled={indo} onClick={() => (ultimo ? void concluir(false) : ir(passo + 1))}>{ultimo ? 'Começar' : 'Continuar'}</button>
        </div>
        {!ultimo && <button className="min-h-11 font-medium text-tinta-2 underline underline-offset-3" disabled={indo} onClick={() => void concluir(true)}>Pular apresentação</button>}
      </div>
    </Janela>
  )
}
