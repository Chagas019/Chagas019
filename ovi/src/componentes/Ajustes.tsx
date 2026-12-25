'use client'

import { ExternalLink } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { navegadorReconhece } from '@/ganchos/vozEntrada'
import type { Ovi } from '@/ganchos/useOvi'
import { api } from '@/lib/api'
import type { Config, IdProvedor, RespostaConfig } from '@/lib/tipos'

const Secao = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <section className="border-b border-linha py-6 first:pt-2 last:border-0"><h3 className="mb-4 text-lg font-bold">{titulo}</h3><div className="grid gap-4">{children}</div></section>
)
const Campo = ({ nome, dica, children }: { nome: string; dica?: ReactNode; children: ReactNode }) => (
  <label className="grid gap-1.5"><span className="font-medium">{nome}</span>{children}{dica && <span className="text-sm text-tinta-2">{dica}</span>}</label>
)
const Chave = ({ nome, dica, valor, mudar }: { nome: string; dica?: string; valor: boolean; mudar(v: boolean): void }) => (
  <label className="flex items-center justify-between gap-4">
    <span><span className="font-medium">{nome}</span>{dica && <span className="block text-sm text-tinta-2">{dica}</span>}</span>
    <input type="checkbox" role="switch" checked={valor} onChange={(e) => mudar(e.target.checked)}
      className="relative h-7 w-12 flex-none appearance-none rounded-full bg-tinta-2/45 transition-colors before:absolute before:top-1 before:left-1 before:size-5 before:rounded-full before:bg-white before:transition-transform checked:bg-laranja checked:before:translate-x-5" />
  </label>
)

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

export function Ajustes({ ovi, irPara }: { ovi: Ovi; irPara(p: 'memoria' | 'conversas'): void }) {
  const r = ovi.ajustes
  const [recado, setRecado] = useState<{ ok: boolean; texto: string } | null>(null)
  const [testando, setTestando] = useState(false)
  const [modelos, setModelos] = useState<string[]>([])
  const [vozes, setVozes] = useState<SpeechSynthesisVoice[]>([])
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pendente = useRef<Config | null>(null)

  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    const ler = () => setVozes(speechSynthesis.getVoices().filter((v) => /^pt/i.test(v.lang)))
    ler()
    speechSynthesis.addEventListener('voiceschanged', ler)
    return () => speechSynthesis.removeEventListener('voiceschanged', ler)
  }, [])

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
  useEffect(() => () => { void gravarRef.current() }, []) // fechar o painel salva o que faltava

  if (!r) return null
  const c = r.config
  const mudar = (m: Partial<Config>) => {
    const config = { ...c, ...m }
    pendente.current = config
    ovi.setAjustes({ ...r, config })
    clearTimeout(espera.current)
    espera.current = setTimeout(() => void gravar(), 500)
  }
  const voz = (m: Partial<Config['voz']>) => mudar({ voz: { ...c.voz, ...m } })
  const jeito = (m: Partial<Config['personalidade']>) => mudar({ personalidade: { ...c.personalidade, ...m } })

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
          dica={r.ativo?.provedor === 'anthropic' ? 'O Claude já pesquisa sozinho; esta chave só é usada com os outros provedores.' : <>Chave da Tavily. {link('https://app.tavily.com', 'Criar chave')}</>} />
      </Secao>

      <Secao titulo="Personalidade">
        <Campo nome="Nome"><input className="campo" maxLength={30} defaultValue={c.personalidade.nome} onBlur={(e) => e.target.value.trim() && jeito({ nome: e.target.value.trim() })} /></Campo>
        <Campo nome="Humor">
          <select className="campo" value={c.personalidade.humor} onChange={(e) => jeito({ humor: e.target.value as Config['personalidade']['humor'] })}>
            <option value="brincalhao">Brincalhão</option><option value="equilibrado">Equilibrado</option><option value="serio">Sério</option>
          </select>
        </Campo>
        <Campo nome="Tamanho das respostas">
          <select className="campo" value={c.personalidade.tamanho} onChange={(e) => jeito({ tamanho: e.target.value as Config['personalidade']['tamanho'] })}>
            <option value="curto">Curtas</option><option value="medio">Conforme o assunto</option><option value="detalhado">Detalhadas</option>
          </select>
        </Campo>
        <Campo nome="Instruções suas" dica="Como ele deve tratar você, gírias, assuntos preferidos...">
          <textarea className="campo" rows={3} maxLength={2000} value={c.personalidade.instrucoes} onChange={(e) => jeito({ instrucoes: e.target.value })} />
        </Campo>
      </Secao>

      <Secao titulo="Voz">
        <Chave nome="Responder em voz alta" dica="Também quando você digita. Falando no microfone, ele sempre responde falando." valor={c.voz.responderEmVoz} mudar={(v) => voz({ responderEmVoz: v })} />
        <Chave nome="Conversa contínua" dica="Volta a ouvir sozinho depois de falar." valor={c.voz.conversaContinua} mudar={(v) => voz({ conversaContinua: v })} />
        <Campo nome={`Volume: ${Math.round(c.voz.volume * 100)}%`}><input type="range" min={0} max={1} step={0.05} value={c.voz.volume} onChange={(e) => voz({ volume: +e.target.value })} className="h-8 accent-laranja" /></Campo>
        <Campo nome={`Velocidade: ${c.voz.velocidade.toFixed(2).replace('.', ',')}x`}><input type="range" min={0.5} max={2} step={0.05} value={c.voz.velocidade} onChange={(e) => voz({ velocidade: +e.target.value })} className="h-8 accent-laranja" /></Campo>
        <Campo nome="Quem escuta" dica={c.voz.ouvir === 'navegador' && !navegadorReconhece() ? 'Este navegador não reconhece fala. Escolha o servidor.' : undefined}>
          <select className="campo" value={c.voz.ouvir} onChange={(e) => voz({ ouvir: e.target.value as 'navegador' | 'servidor' })}>
            <option value="navegador">Navegador (grátis)</option><option value="servidor">Servidor (Whisper e similares)</option>
          </select>
        </Campo>
        <Campo nome="Quem fala">
          <select className="campo" value={c.voz.falar} onChange={(e) => voz({ falar: e.target.value as 'navegador' | 'servidor' })}>
            <option value="navegador">Navegador (grátis)</option><option value="servidor">Servidor (voz mais natural)</option>
          </select>
        </Campo>
        {c.voz.falar === 'navegador' && (
          <Campo nome="Voz do navegador" dica={vozes.length ? undefined : 'Não encontrei vozes em português neste aparelho.'}>
            <select className="campo" value={c.voz.vozNavegador} onChange={(e) => voz({ vozNavegador: e.target.value })}>
              <option value="">Automática</option>{vozes.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
            </select>
          </Campo>
        )}
        {(c.voz.ouvir === 'servidor' || c.voz.falar === 'servidor') && (
          <>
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
          </>
        )}
        <button className="botao bg-creme-2" onClick={async () => { ovi.falante().desbloquear(); if (await gravar()) ovi.lerEmVoz('Oi! Eu sou o OVI. Tá me ouvindo bem?') }}>Ouvir a voz</button>
        <p role="alert" className="text-sm font-medium text-brasa empty:hidden">{ovi.aviso}</p>
      </Secao>

      <Secao titulo="Aparência, memória e histórico">
        <Chave nome="Animações dos olhos" valor={c.animacoes} mudar={(v) => mudar({ animacoes: v })} />
        <Chave nome="Guardar memórias sozinho" dica="Desligado, só guarda quando você pedir." valor={c.memoriaAutomatica} mudar={(v) => mudar({ memoriaAutomatica: v })} />
        <div className="flex flex-wrap gap-2">
          <button className="botao bg-creme-2" onClick={() => irPara('memoria')}>Gerenciar memória</button>
          <button className="botao bg-creme-2" onClick={() => irPara('conversas')}>Ver histórico</button>
          {r.protegidoPorSenha && <button className="botao text-brasa" onClick={async () => { await api('/api/sessao', 'DELETE'); location.reload() }}>Sair</button>}
        </div>
      </Secao>
    </>
  )
}
