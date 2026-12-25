'use client'

import { ExternalLink } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { Ovi } from '@/ganchos/useOvi'
import { api } from '@/lib/api'
import type { Config, IdProvedor, RespostaConfig } from '@/lib/tipos'
import { Avisos } from './Avisos'
import { Google } from './Google'
import { Campo, Chave, Secao, useAjustar } from './Controles'
import type { Destino } from './Menu'
import { Pessoas } from './Pessoas'

function CampoChave({ nome, rotulo, r, salvar, dica }: { nome: string; rotulo: string; r: RespostaConfig; salvar(n: string, v: string): Promise<boolean>; dica?: ReactNode }) {
  const [v, setV] = useState('')
  const s = r.chaves[nome]
  return (
    <form className="grid gap-1.5" onSubmit={async (e) => { e.preventDefault(); if (await salvar(nome, v)) setV('') }}>
      <label className="font-medium" htmlFor={`chave-${nome}`}>{rotulo}</label>
      <div className="flex gap-2">
        <input id={`chave-${nome}`} type="password" autoComplete="off" spellCheck={false} className="campo" value={v} onChange={(e) => setV(e.target.value)}
          placeholder={s.definida ? (s.origem === 'ambiente' ? 'Definida no servidor' : `Salva${s.final ? ` (termina em ${s.final})` : ''}`) : 'Cole a chave aqui'} />
        <button className="botao bg-tinta text-creme" disabled={!v.trim()}>Salvar</button>
      </div>
      <span className="text-sm text-tinta-2">
        {dica}{' '}
        {s.origem === 'app' && <button type="button" className="font-semibold text-brasa underline underline-offset-3" onClick={() => salvar(nome, '')}>Remover chave salva</button>}
      </span>
    </form>
  )
}

/** Aparência para todos; inteligência, voz do servidor e pessoas só para quem administra. */
export function Ajustes({ ovi, irPara }: { ovi: Ovi; irPara(p: Destino): void }) {
  const { recado, setRecado, gravar, mudar, voz } = useAjustar(ovi)
  const r = ovi.ajustes
  if (!r) return <p className="py-10 text-center text-tinta-2">Sem conexão para carregar as configurações.</p>
  const c = r.config
  return (
    <>
      <Secao titulo="Aparência">
        <Campo nome="Tema">
          <select className="campo" value={c.tema} onChange={(e) => mudar({ tema: e.target.value as Config['tema'] })}>
            <option value="escuro">Escuro</option><option value="claro">Claro</option><option value="automatico">Igual ao do aparelho</option>
          </select>
        </Campo>
        <Chave nome="Animações dos olhos" dica="Se o seu aparelho pede menos movimento, elas já ficam paradas." valor={c.animacoes} mudar={(v) => mudar({ animacoes: v })} />
      </Secao>
      <Secao titulo="Notificações"><Avisos /></Secao>
      {r.eu.papel !== 'dono' && <Secao titulo="Google"><Google dono={false} /></Secao>}
      {r.eu.papel === 'dono' ? <Servidor {...{ ovi, r, c, recado, setRecado, gravar, mudar, voz }} /> : (
        <Secao titulo="Inteligência"><p className="text-tinta-2">{r.ativo ? `As respostas vêm de ${r.provedores[0]?.nome ?? 'uma IA'}, escolhida por quem administra este OVI.` : 'Nenhuma IA conectada ainda. Quem administra este OVI precisa conectar uma.'}</p></Secao>
      )}
      <Secao titulo="Histórico e privacidade">
        <div className="flex flex-wrap gap-2">
          <button className="botao bg-creme-2" onClick={() => irPara('conversas')}>Ver histórico</button>
          <button className="botao bg-creme-2" onClick={() => irPara('memoria')}>Gerenciar memória</button>
          <button className="botao bg-creme-2" onClick={() => irPara('perfil')}>Baixar ou apagar meus dados</button>
        </div>
        <button className="min-h-11 text-left font-semibold text-brasa underline underline-offset-3" onClick={() => mudar({ apresentado: false })}>Rever a apresentação</button>
      </Secao>
    </>
  )
}

type Partes = Pick<ReturnType<typeof useAjustar>, 'recado' | 'setRecado' | 'gravar' | 'mudar' | 'voz'> & { ovi: Ovi; r: RespostaConfig; c: Config }
function Servidor({ ovi, r, c, recado, setRecado, gravar, mudar, voz }: Partes) {
  const [testando, setTestando] = useState(false)
  const [modelos, setModelos] = useState<string[]>([])

  const salvarChave = async (nome: string, valor: string) => {
    if (!(await gravar())) return false
    try {
      ovi.setAjustes(await api<RespostaConfig>('/api/config', 'PUT', { chaves: { [nome]: valor } }))
      setRecado({ ok: true, texto: valor ? 'Chave guardada com segurança no servidor.' : 'Chave removida.' })
      return true
    } catch (e) { setRecado({ ok: false, texto: (e as Error).message }); return false }
  }
  const testar = async () => {
    if (!(await gravar())) return
    setTestando(true)
    setRecado(null)
    try {
      const t = await api<{ texto: string; modelo: string; ms: number }>('/api/config/testar', 'POST')
      setRecado({ ok: true, texto: `${t.modelo} respondeu em ${(t.ms / 1000).toFixed(1).replace('.', ',')} s: "${t.texto}"` })
      ovi.sentir('feliz')
    } catch (e) { setRecado({ ok: false, texto: (e as Error).message }); ovi.sentir('surpreso') } finally { setTestando(false) }
  }

  const alvo: IdProvedor = c.provedor === 'auto' ? (r.ativo?.provedor ?? 'anthropic') : c.provedor
  const info = r.provedores.find((p) => p.id === alvo)!
  const link = (url: string, t: string) => <a href={url} target="_blank" rel="noreferrer" className="font-semibold text-brasa underline underline-offset-3">{t} <ExternalLink size={13} className="inline" /></a>

  return (
    <>
      <Secao titulo="Inteligência">
        <p className="text-tinta-2">{r.ativo ? <>Em uso: <strong className="text-tinta">{r.provedores.find((p) => p.id === r.ativo!.provedor)!.nome}</strong>, modelo {r.ativo.modelo}.</> : 'Nenhuma IA conectada. Escolha um provedor e cole a chave.'}</p>
        <Campo nome="Provedor">
          <select className="campo" value={c.provedor} onChange={(e) => { setModelos([]); setRecado(null); mudar({ provedor: e.target.value as Config['provedor'] }) }}>
            <option value="auto">Automático (o primeiro com chave)</option>
            {r.provedores.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
          </select>
        </Campo>
        {alvo === 'local' && (
          <Campo nome="Endereço" dica="Servidor compatível com a API da OpenAI. No Ollama: http://localhost:11434/v1">
            <input className="campo" type="url" defaultValue={c.urlLocal} placeholder="http://localhost:11434/v1" onBlur={(e) => mudar({ urlLocal: e.target.value.trim() })} />
          </Campo>
        )}
        <CampoChave key={alvo} nome={alvo} rotulo={`Chave de API: ${info.nome}`} r={r} salvar={salvarChave}
          dica={alvo === 'local' ? 'Opcional para IA local.' : <>{link(info.ondePegar, 'Criar chave')} ou defina {info.env} no servidor.</>} />
        <Campo nome="Modelo" dica={<button type="button" className="font-semibold text-brasa underline underline-offset-3" onClick={async () => {
          try { if (await gravar()) { const l = await api<string[]>(`/api/config/modelos?provedor=${alvo}`); setModelos(l); setRecado({ ok: true, texto: `${l.length} modelos encontrados. Veja as sugestões no campo Modelo.` }) } } catch (e) { setRecado({ ok: false, texto: (e as Error).message }) }
        }}>Buscar modelos disponíveis</button>}>
          <input className="campo" list="modelos" value={c.modelos[alvo] ?? ''} placeholder={info.modeloPadrao} onChange={(e) => mudar({ modelos: { ...c.modelos, [alvo]: e.target.value } })} />
          <datalist id="modelos">{modelos.map((m) => <option key={m} value={m} />)}</datalist>
        </Campo>
        <button className="botao bg-laranja text-noite" disabled={testando || !r.ativo} onClick={testar}>{testando ? 'Testando...' : 'Testar conexão'}</button>
        <p role="status" className={`break-words text-sm font-medium empty:hidden ${recado?.ok ? 'text-tinta' : 'text-brasa'}`}>{recado?.texto}</p>
        <CampoChave nome="tavily" rotulo="Pesquisa na internet" r={r} salvar={salvarChave}
          dica={r.ativo?.provedor === 'anthropic' ? 'O Claude já pesquisa sozinho; esta chave só é usada com os outros provedores.' : <>{r.pesquisa.disponivel ? `Já funciona pelo ${r.pesquisa.via}.` : 'Precisa de uma chave da Tavily ou do Gemini.'} Chave da Tavily (opcional). {link('https://app.tavily.com', 'Criar chave')}</>} />
      </Secao>

      <Secao titulo="Google">
        <Google key={`${r.chaves.google_id?.definida}${r.chaves.google_segredo?.definida}`} dono chaves={<>
          <CampoChave nome="google_id" rotulo="ID do cliente" r={r} salvar={salvarChave} />
          <CampoChave nome="google_segredo" rotulo="Chave secreta do cliente" r={r} salvar={salvarChave} />
          <p role="status" className="text-sm font-medium empty:hidden">{recado?.texto}</p>
        </>} />
      </Secao>

      <Secao titulo="Voz pelo servidor">
        <details><summary className="min-h-11 py-2 font-medium">Configurar serviço de voz</summary>
          <div className="mt-2 grid gap-4">
            <p className="text-sm text-tinta-2">Usado por quem escolher "Servidor" em Assistente. A voz do navegador é grátis e não precisa disto.</p>
            <Campo nome="Provedor de voz">
              <select className="campo" value={c.voz.provedor} onChange={(e) => voz({ provedor: e.target.value as Config['voz']['provedor'] })}>
                <option value="openai">OpenAI</option><option value="groq">Groq (escuta)</option><option value="personalizado">Outro compatível</option>
              </select>
            </Campo>
            {c.voz.provedor === 'personalizado' && <Campo nome="Endereço do serviço de voz"><input className="campo" type="url" defaultValue={c.voz.urlPersonalizada} placeholder="http://localhost:8000/v1" onBlur={(e) => voz({ urlPersonalizada: e.target.value.trim() })} /></Campo>}
            <CampoChave nome="voz" rotulo="Chave de voz" r={r} salvar={salvarChave} dica="Se ficar vazia, usa a chave de IA do mesmo provedor." />
            <details className="grid gap-4"><summary className="font-medium">Modelos de voz (avançado)</summary>
              <div className="mt-3 grid gap-4">
                <Campo nome="Modelo de escuta"><input className="campo" value={c.voz.modeloOuvir} placeholder="Padrão do provedor" onChange={(e) => voz({ modeloOuvir: e.target.value })} /></Campo>
                <Campo nome="Modelo de fala"><input className="campo" value={c.voz.modeloFalar} placeholder="Padrão do provedor" onChange={(e) => voz({ modeloFalar: e.target.value })} /></Campo>
                <Campo nome="Nome da voz"><input className="campo" value={c.voz.vozServidor} placeholder="nova" onChange={(e) => voz({ vozServidor: e.target.value })} /></Campo>
              </div>
            </details>
          </div>
        </details>
      </Secao>
      {r.eu.comConta && <Pessoas c={c} mudar={mudar} />}
    </>
  )
}
