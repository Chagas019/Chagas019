'use client'

import { ArrowUp, BellRing, Mic, Square, SquarePen, VolumeX, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { atenuarSons, definirSons, ronronar, volumeDosSons } from '@/ganchos/sons'
import { useFoco } from '@/ganchos/useFoco'
import { useOvi } from '@/ganchos/useOvi'
import { useSacudir } from '@/ganchos/useSacudir'
import { api } from '@/lib/api'
import { CAPAS, type Capa } from '@/lib/capas'
import type { Comando, EstadoOlhos, Item, Lugar, RespostaConfig } from '@/lib/tipos'
import { Agenda } from './Agenda'
import { Ajustes } from './Ajustes'
import { Aparelho, type Atalho, type Brinquedo, type Posicao } from './Aparelho'
import { Conversas } from './Conversas'
import { Habitos } from './Habitos'
import { Memorias } from './Memorias'
import { Mensagem } from './Mensagens'
import { cidadeDoClima } from './Novidades'
import { Olhos, type Piscadela } from './Olhos'
import { Painel } from './Painel'

type Tela = 'conversas' | 'agenda' | 'habitos' | 'memoria' | 'ajustes' | null

const IDEIAS = [
  ['Organizar meu dia', 'Me ajuda a organizar meu dia. Hoje eu preciso: '],
  ['Roteiro de vídeo', 'Escreve um roteiro de vídeo curto, com gancho, cenas e falas, sobre: '],
  ['Ideias de conteúdo', 'Me dá 10 ideias de conteúdo sobre: '],
  ['Resumir um texto', 'Resume isto em poucos pontos:\n\n'],
  ['Planejar um projeto', 'Quero planejar um projeto em etapas, com tarefas. O projeto é: '],
] as const

const SITUACAO: Partial<Record<EstadoOlhos, string>> = { ouvindo: 'Ouvindo você', pensando: 'Pensando', respondendo: 'Respondendo' }
const REACAO: Partial<Record<EstadoOlhos, string>> = { tonto: 'Eita, rodou tudo', bravo: 'Ei, isso é o meu olho!', mimado: 'Hmm... aí mesmo', dormindo: 'Zzz... toque para me acordar' }
const SONO = 90_000

export function App() {
  const ovi = useOvi()
  const [tela, setTela] = useState<Tela>(null)
  const [pos, setPos] = useState<Posicao>(0)
  const [brinquedo, setBrinquedo] = useState<Brinquedo>(null)
  const [temaDoQuiz, setTemaDoQuiz] = useState<string>()
  const [lugarDoMapa, setLugarDoMapa] = useState<Lugar>()
  const [capa, setCapa] = useState<Capa>('preto')
  useEffect(() => { const c = localStorage.getItem('ovi:capa'); if (c && c in CAPAS) setCapa(c as Capa) }, [])
  const mudarCapa = (c: Capa) => { setCapa(c); try { localStorage.setItem('ovi:capa', c) } catch { /* sem armazenamento */ } }
  const [foto, setFoto] = useState<string | null>(null)
  const [volume, setVolume] = useState(1)
  const [texto, setTexto] = useState('')
  const [vencidos, setVencidos] = useState<Item[]>([])
  const campo = useRef<HTMLTextAreaElement>(null)
  const rolagem = useRef<HTMLDivElement>(null)
  const colado = useRef(true)
  const vistos = useRef(new Set<string>())
  const { sentir, parar, ajustes } = ovi
  const vazio = ovi.mensagens.length === 0

  useEffect(() => { const f = () => location.reload(); addEventListener('ovi:senha', f); return () => removeEventListener('ovi:senha', f) }, [])

  // Lembretes e compromissos: confere a cada 15 s enquanto o app está aberto.
  useEffect(() => {
    const ver = async () => {
      const v = await api<Item[]>('/api/itens/vencidos').catch(() => null)
      if (!v) return
      setVencidos(v)
      const novos = v.filter((i) => !vistos.current.has(i.id + i.quando))
      if (!novos.length) return
      sentir('surpreso')
      for (const i of novos) {
        vistos.current.add(i.id + i.quando)
        if ('Notification' in window && Notification.permission === 'granted')
          try { new Notification(i.tipo === 'lembrete' ? 'OVI: lembrete' : 'OVI: compromisso', { body: i.titulo, icon: '/icone-512.png' }) } catch { /* no Android só via service worker; o aviso na tela cobre */ }
      }
    }
    void ver()
    const t = setInterval(ver, 15_000)
    return () => clearInterval(t)
  }, [sentir, ovi.versaoDados])

  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) { parar(); setBrinquedo(null); setPos(0) } }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [parar])

  useEffect(() => { const r = rolagem.current; if (r && colado.current) r.scrollTop = r.scrollHeight }, [ovi.mensagens, ovi.acaoAtual, ovi.parcial, vazio])
  useEffect(() => {
    const c = campo.current!
    c.style.height = 'auto'
    c.style.height = `${Math.min(c.scrollHeight, innerHeight * 0.32)}px`
  }, [texto])

  // Pensando, mostra os olhos; quando a resposta escrita chega, a conversa desce. Por voz, os olhos ficam.
  const ultima = ovi.mensagens.at(-1)
  const porVoz = ovi.modoVoz || !!ajustes?.config.voz.responderEmVoz
  const temResposta = ovi.gerando && !!ultima?.texto
  const temErro = !!ultima?.erro
  useEffect(() => { if (ovi.gerando) { setBrinquedo(null); setPos(0) } }, [ovi.gerando])
  const mostrou = useRef(true)
  useEffect(() => { if ((temResposta && !porVoz) || temErro) { mostrou.current = true; setPos(1) } }, [temResposta, temErro, porVoz])
  // Resposta que chegou inteira de uma vez, sem passar pelo estado "escrevendo".
  useEffect(() => {
    if (ovi.gerando) mostrou.current = false
    else if (!mostrou.current) { mostrou.current = true; if (ultima?.papel === 'assistant' && ultima.texto && !porVoz) setPos(1) }
  }, [ovi.gerando, ultima, porVoz])

  const salvo = ajustes?.config.voz.volume
  useEffect(() => { if (salvo !== undefined) setVolume(salvo) }, [salvo])
  const relogioVolume = useRef<ReturnType<typeof setTimeout>>(undefined)
  const { setAviso, setAjustes, falante } = ovi
  const mudarVolume = useCallback((v: number) => {
    setVolume(v)
    if (!ajustes) return
    falante().volume(v)
    clearTimeout(relogioVolume.current)
    relogioVolume.current = setTimeout(() => {
      api<RespostaConfig>('/api/config', 'PUT', { config: { ...ajustes.config, voz: { ...ajustes.config.voz, volume: v } } }).then(setAjustes, (e: Error) => setAviso(e.message))
    }, 400)
  }, [ajustes, falante, setAjustes, setAviso])
  useEffect(() => { volumeDosSons(volume) }, [volume])
  useEffect(() => { atenuarSons(ovi.escuta === 'ouvindo' ? 0 : ovi.falando ? 0.2 : 1) }, [ovi.escuta, ovi.falando])
  const [mimado, setMimado] = useState(false)
  const [dormindo, setDormindo] = useState(false)
  const piscadela = useRef<Piscadela | null>(null)
  const cutucoes = useRef<number[]>([])
  const acordouEm = useRef(-1e9)
  const mimar = (sim: boolean) => {
    setMimado(sim)
    ronronar(sim)
    try { navigator.vibrate?.(sim ? Array.from({ length: 60 }, () => [25, 55]).flat() : 0) } catch { /* sem vibração */ }
    if (!sim) sentir('feliz')
  }
  useEffect(() => () => ronronar(false), [])
  const cutucar = (e: React.MouseEvent) => {
    const agora = performance.now()
    if (agora - acordouEm.current < 500) return
    const r = e.currentTarget.getBoundingClientRect()
    const esquerdo = e.detail ? e.clientX < r.x + r.width / 2 : Math.random() < 0.5
    piscadela.current = { lado: esquerdo ? 'esq' : 'dir', em: agora }
    cutucoes.current = [...cutucoes.current.filter((t) => agora - t < 2600), agora]
    if (cutucoes.current.length >= 4) sentir('bravo'); else sentir('feliz')
  }
  useSacudir(() => { if (!brinquedo) sentir('tonto') })
  // Sem ninguém por perto, ele cochila; qualquer toque ou tecla acorda.
  const livre = !brinquedo && !ovi.ocupado && pos === 0 && !tela
  useEffect(() => { if (!livre) setDormindo(false) }, [livre])
  useEffect(() => {
    if (!livre || dormindo) return
    let ultimo = Date.now()
    const mexeu = () => { ultimo = Date.now() }
    const nomes = ['pointerdown', 'pointermove', 'keydown'] as const
    nomes.forEach((n) => addEventListener(n, mexeu, { passive: true }))
    const t = setInterval(() => { if (Date.now() - ultimo > SONO) setDormindo(true) }, 3000)
    return () => { clearInterval(t); nomes.forEach((n) => removeEventListener(n, mexeu)) }
  }, [livre, dormindo])
  useEffect(() => {
    if (!dormindo) return
    const acordar = () => { acordouEm.current = performance.now(); setDormindo(false); sentir('surpreso') }
    addEventListener('pointerdown', acordar)
    addEventListener('keydown', acordar)
    return () => { removeEventListener('pointerdown', acordar); removeEventListener('keydown', acordar) }
  }, [dormindo, sentir])
  const calmo = ovi.estado === 'inativo' || ovi.estado === 'feliz' || ovi.estado === 'bravo'
  const estado: EstadoOlhos = mimado && calmo ? 'mimado' : dormindo && ovi.estado === 'inativo' ? 'dormindo' : ovi.estado
  const reacao = REACAO[estado]
  const foco = useFoco((minutos) => {
    sentir('feliz')
    setBrinquedo(null)
    setPos(0)
    ovi.setAviso(`Acabaram os ${minutos} min de foco. Respira, estica e me conta como foi!`)
    if ('Notification' in window && Notification.permission === 'granted')
      try { new Notification('OVI: foco concluído', { body: `${minutos} minutos. Mandou bem!`, icon: '/icone-512.png' }) } catch { /* idem */ }
  })
  const fotografar = (f: string) => { setFoto(f); setBrinquedo(null); setPos(0); sentir('surpreso'); campo.current?.focus() }
  const meuDia = () => {
    if (ovi.gerando) return
    colado.current = true
    const cidade = cidadeDoClima()
    void ovi.enviar(`Me conta como vai ser o meu dia: o que tem na agenda, o que está pendente, meus hábitos de hoje e o clima${cidade ? ` em ${cidade}` : ''}.`)
  }
  const dizer = (t: string) => { if (ovi.gerando) return; colado.current = true; void ovi.enviar(t, { porVoz: ovi.modoVoz }) }
  const historia = () => { if (ovi.gerando) return; ovi.novaConversa(); dizer('Quero viver uma história em que eu escolho o caminho. Me surpreenda no tema e já começa!') }
  const obedecer = (c: Comando) => {
    if (c.acao === 'foco') foco.iniciar(c.minutos)
    else if (c.acao === 'parar_foco') foco.zerar()
    else if (c.acao === 'sons') definirSons(c.sons)
    else if (c.acao === 'capa') mudarCapa(c.capa)
    else if (c.acao === 'volume') mudarVolume(c.volume)
    else if (c.acao === 'mapa') setTimeout(() => { usarAtalho('mapa'); setLugarDoMapa(c.lugar) }, 1600)
    // Um instante para dar tempo de ler a resposta antes de a tela mudar.
    else setTimeout(() => { if (c.acao === 'abrir') { usarAtalho(c.tela); if (c.tela === 'quiz') setTemaDoQuiz(c.tema) } else if (c.acao === 'dormir') usarAtalho('dormir') }, 1600)
  }
  ovi.aoComandar.current = obedecer
  const usarAtalho = (a: Atalho) => {
    setTemaDoQuiz(undefined)
    setLugarDoMapa(undefined)
    if (a === 'voz') { setPos(0); if (ovi.escuta === 'nao' && !ovi.gerando) ovi.microfone() }
    else if (a === 'dia') meuDia()
    else if (a === 'historia') historia()
    else if (a === 'dormir') { setPos(0); setBrinquedo(null); setTimeout(() => setDormindo(true), 60) }
    else if (a === 'nova') { ovi.novaConversa(); setPos(0); campo.current?.focus() }
    else if (a === 'agenda' || a === 'habitos' || a === 'memoria' || a === 'conversas' || a === 'ajustes') setTela(a)
    else setBrinquedo(a)
  }

  const enviar = () => {
    if ((!texto.trim() && !foto) || ovi.gerando) return
    colado.current = true
    void ovi.enviar(texto.trim() || 'O que você vê nesta foto?', { imagem: foto ?? undefined })
    setTexto('')
    setFoto(null)
  }
  const responderAviso = async (i: Item, m: object) => {
    setVencidos((v) => v.filter((x) => x.id !== i.id))
    try { await api(`/api/itens/${i.id}`, 'PATCH', m) } catch (e) { ovi.setAviso((e as Error).message) }
  }
  const abrirAjustes = useCallback(() => setTela('ajustes'), [])
  const fechar = useCallback(() => setTela(null), [])
  const semIa = ajustes && !ajustes.ativo
  const situacao = ovi.escuta === 'transcrevendo' ? 'Entendendo o que você disse' : ovi.falando && ovi.estado !== 'pensando' ? 'Falando' : SITUACAO[ovi.estado] ?? ''

  return (
    <div className="flex h-dvh flex-col">
      <main className="flex min-h-0 flex-1 flex-col pt-[max(0.75rem,env(safe-area-inset-top))]">
        <h1 className="sr-only">OVI</h1>
          <Aparelho pos={pos} aoMudarPos={setPos} brinquedo={brinquedo} aoSairDoBrinquedo={() => { setBrinquedo(null); setPos(0) }} aoAtalho={usarAtalho}
            volume={volume} aoVolume={mudarVolume} ouvindo={ovi.escuta === 'ouvindo'}
            animar={ajustes?.config.animacoes ?? true} foco={foco} capa={capa} aoCapa={mudarCapa} temaDoQuiz={temaDoQuiz} lugarDoMapa={lugarDoMapa} aoFotografar={fotografar} aoTontear={() => sentir('tonto')} aoMimar={mimar}
            aoDesenhar={(d) => { colado.current = true; void ovi.enviar('Adivinha o que eu desenhei!', { imagem: d }) }}
            olhos={
              <button className="grid h-[62%] w-[64%] place-items-center rounded-full focus-visible:outline-white" aria-label="Fazer carinho no OVI" data-carinho onContextMenu={(e) => e.preventDefault()} onClick={cutucar}>
                <Olhos estado={estado} piscadela={piscadela} animar={ajustes?.config.animacoes ?? true} nivel={ovi.nivel} className="h-full w-auto max-w-full" />
              </button>
            }
            conversa={
              <div ref={rolagem} data-rola className="h-full touch-pan-y overflow-y-auto overscroll-contain [scrollbar-width:none]"
                onScroll={(e) => { const r = e.currentTarget; colado.current = r.scrollHeight - r.scrollTop - r.clientHeight < 80 }}>
                <ol className="mx-auto grid min-h-full max-w-xl grid-cols-[minmax(0,1fr)] content-center gap-2.5 px-[max(1rem,calc(var(--w)*0.05))] pt-[calc(var(--w)*0.1)] pb-14">
                  {ovi.mensagens.map((m, i) => (
                    <Mensagem key={i} m={m} ultima={i === ovi.mensagens.length - 1} acaoAtual={i === ovi.mensagens.length - 1 ? ovi.acaoAtual : null}
                      ler={ovi.lerEmVoz} refazer={ovi.refazer} ajustes={abrirAjustes} escolher={ovi.gerando || i < ovi.mensagens.length - 1 ? undefined : dizer} />
                  ))}
                  {vazio && <li className="cartao text-center">Ainda não conversamos por aqui. Manda um oi!</li>}
                </ol>
              </div>
            } />

        {pos !== 1 && (
          <div className={`flex-none px-5 pt-3 pb-3 text-center ${brinquedo ? 'invisible' : ''}`}>
            {ovi.legenda ? <p className="mx-auto line-clamp-3 max-w-xl text-lg font-semibold" aria-hidden>{ovi.legenda}</p> : (
              <>
                <p role="status" className={`text-sm font-medium text-tinta-2 ${vazio && !situacao ? 'hidden' : 'min-h-6'}`}>{ovi.acaoAtual ?? (situacao || reacao)}</p>
                {vazio && !situacao && (semIa ? (
                  <>
                    <h2 className="text-xl font-bold sm:text-2xl">{reacao ?? 'Olhos eu já tenho. Falta o cérebro.'}</h2>
                    <p className="mx-auto mt-1 max-w-md text-tinta-2">Conecte uma inteligência artificial com a sua chave de API e a gente começa a conversar.</p>
                    <button className="botao mt-3 bg-laranja text-tinta" onClick={abrirAjustes}>Conectar uma IA</button>
                  </>
                ) : (
                  <>
                    <h2 className="text-xl font-bold sm:text-2xl">{reacao ?? 'Tô de olho. O que vamos fazer?'}</h2>
                    <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:flex-wrap sm:justify-center">
                      <button className="botao flex-none bg-tinta px-4 text-sm text-creme" onClick={meuDia}>Meu dia</button>
                      <button className="botao flex-none border border-linha bg-white/60 px-4 text-sm font-medium hover:bg-white" onClick={historia}>Viver uma história</button>
                      {IDEIAS.map(([nome, inicio]) => (
                        <button key={nome} className="botao flex-none border border-linha bg-white/60 px-4 text-sm font-medium hover:bg-white" onClick={() => {
                          setTexto(inicio)
                          requestAnimationFrame(() => { campo.current?.focus(); campo.current?.setSelectionRange(inicio.length, inicio.length) })
                        }}>{nome}</button>
                      ))}
                    </div>
                  </>
                ))}
              </>
            )}
          </div>
        )}
        {pos === 1 && <div className="h-3 flex-none" />}
      </main>

      <footer className="mx-auto w-full max-w-2xl px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
        {vencidos.map((i) => (
          <div key={i.id} role="alert" className="mb-2 flex flex-wrap items-center gap-2 rounded-3xl bg-laranja p-2 pl-4">
            <BellRing size={20} className="flex-none" /><p className="min-w-0 flex-1 font-semibold break-words">{i.titulo}</p>
            {i.tipo === 'lembrete' && <button className="botao" onClick={() => responderAviso(i, { quando: new Date(Date.now() + 600_000).toISOString() })}>+10 min</button>}
            <button className="botao bg-tinta text-creme" onClick={() => responderAviso(i, i.tipo === 'lembrete' ? { avisado: true, concluido: true } : { avisado: true })}>Ok</button>
          </div>
        ))}
        {ovi.aviso && (
          <div role="alert" className="mb-2 flex items-center gap-2 rounded-2xl bg-creme-2 py-1 pr-1 pl-4 text-sm">
            <p className="flex-1">{ovi.aviso}</p><button className="icone" aria-label="Dispensar aviso" onClick={() => ovi.setAviso(null)}><X size={17} /></button>
          </div>
        )}
        {foto && (
          <div className="mb-2 flex items-center gap-3 rounded-3xl bg-creme-2 p-2">
            <img src={foto} alt="Foto para enviar" className="size-16 rounded-2xl object-cover" />
            <p className="flex-1 text-sm">Pergunte algo sobre a foto ou só envie.</p>
            <button className="icone" aria-label="Descartar foto" onClick={() => setFoto(null)}><X size={18} /></button>
          </div>
        )}
        <form className="flex items-end gap-1 rounded-[1.75rem] border border-linha bg-white p-1.5 shadow-[0_6px_28px_-12px_#5a2a1038] focus-within:border-tinta-2" onSubmit={(e) => { e.preventDefault(); enviar() }}>
          {ovi.escuta === 'nao' ? (
            <textarea ref={campo} rows={1} value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Mensagem" placeholder="Fale com o OVI"
              className="max-h-[32vh] min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 leading-6 outline-none placeholder:text-tinta-2"
              onKeyDown={(e) => {
                // No celular, Enter quebra linha; no computador, envia.
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && matchMedia('(pointer: fine)').matches) { e.preventDefault(); enviar() }
              }} />
          ) : (
            <>
              <textarea ref={campo} hidden readOnly value={texto} />
              <p className="min-h-11 min-w-0 flex-1 px-3 py-2.5 text-tinta-2" aria-live="polite">{ovi.parcial || (ovi.escuta === 'ouvindo' ? 'Pode falar...' : 'Só um instante...')}</p>
              <button type="button" className="icone" aria-label="Cancelar" title="Cancelar" onClick={ovi.parar}><X size={21} /></button>
            </>
          )}
          {ovi.falando && <button type="button" className="icone" aria-label="Interromper a fala" title="Interromper a fala" onClick={ovi.calarFala}><VolumeX size={21} /></button>}
          {ovi.gerando ? (
            <button type="button" className="icone bg-tinta text-creme hover:bg-tinta" aria-label="Parar" title="Parar" onClick={ovi.parar}><Square size={16} fill="currentColor" /></button>
          ) : (
            <>
              <button type="button" disabled={!ajustes || ovi.escuta === 'transcrevendo'} aria-pressed={ovi.escuta === 'ouvindo'}
                aria-label={ovi.escuta === 'ouvindo' ? 'Terminar e enviar' : 'Falar'} title={ovi.escuta === 'ouvindo' ? 'Terminar e enviar' : 'Falar'}
                className="icone bg-laranja text-tinta hover:bg-laranja" onClick={() => { colado.current = true; setBrinquedo(null); setPos(0); ovi.microfone() }}>
                {ovi.escuta === 'ouvindo' ? <ArrowUp size={21} /> : <Mic size={21} />}
              </button>
              {ovi.escuta === 'nao' && <button className="icone bg-tinta text-creme hover:bg-tinta" aria-label="Enviar" title="Enviar" disabled={!texto.trim() && !foto}><ArrowUp size={21} /></button>}
            </>
          )}
        </form>
      </footer>

      <Painel esquerda titulo="Conversas" aberto={tela === 'conversas'} aoFechar={fechar}
        acao={<button className="icone" aria-label="Começar nova conversa" onClick={() => { ovi.novaConversa(); setPos(0); fechar() }}><SquarePen size={20} /></button>}>
        <Conversas atual={ovi.conversaId} versao={ovi.versaoDados} abrir={(id) => { colado.current = true; void ovi.abrirConversa(id); setBrinquedo(null); setPos(1); fechar() }} apagou={(id) => { if (id === ovi.conversaId) ovi.novaConversa() }} />
      </Painel>
      <Painel titulo="Agenda" aberto={tela === 'agenda'} aoFechar={fechar}><Agenda versao={ovi.versaoDados} /></Painel>
      <Painel titulo="Hábitos" aberto={tela === 'habitos'} aoFechar={fechar}><Habitos versao={ovi.versaoDados} aoCumprir={() => sentir('feliz')} /></Painel>
      <Painel titulo="Memória" aberto={tela === 'memoria'} aoFechar={fechar}><Memorias versao={ovi.versaoDados} /></Painel>
      <Painel titulo="Ajustes" aberto={tela === 'ajustes'} aoFechar={fechar}><Ajustes ovi={ovi} irPara={setTela} /></Painel>
    </div>
  )
}
