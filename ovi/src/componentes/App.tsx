'use client'

import { ArrowUp, BellRing, FileText, Menu as IconeMenu, Mic, Paperclip, Share, Square, SquarePen, VolumeX, WifiOff, X } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import { atenuarSons, definirSons, ronronar, volumeDosSons } from '@/ganchos/sons'
import { useBicho } from '@/ganchos/useBicho'
import { useFoco } from '@/ganchos/useFoco'
import { useOvi } from '@/ganchos/useOvi'
import { useSacudir } from '@/ganchos/useSacudir'
import { api } from '@/lib/api'
import { pedido } from '@/lib/bicho'
import { CAPAS, type Capa } from '@/lib/capas'
import { CENARIOS, type Cenario } from '@/lib/cenarios'
import { copiarTexto } from '@/lib/copiar'
import { ACEITA, lerDocumento, lerImagem, type Documento } from '@/lib/documentos'
import { marcarLembretes, noAppDoIphone, pedir } from '@/lib/nativo'
import { notificar } from '@/lib/notificar'
import { guardarOffline } from '@/lib/offline'
import type { Comando, EstadoOlhos, Item, Lugar, RespostaConfig } from '@/lib/tipos'
import { adiantarPecas, Aparelho, type Atalho, type Brinquedo, type Posicao } from './Aparelho'
import { Janela } from './Janela'
import { Marca } from './Marca'
import { Menu, type Destino } from './Menu'
import { Olhos, type Piscadela } from './Olhos'
import { Painel, Situacao } from './Painel'

// Sem o `loading`, a tela inteira ficaria parada enquanto a parte nova baixa.
const Carregando = () => <Situacao carregando erro="" tentar={() => {}} />
const Mensagem = dynamic(() => import('./Mensagens').then((m) => m.Mensagem), { loading: () => null })
const Agenda = dynamic(() => import('./Agenda').then((m) => m.Agenda), { loading: Carregando })
const Ajustes = dynamic(() => import('./Ajustes').then((m) => m.Ajustes), { loading: Carregando })
const Assistente = dynamic(() => import('./Assistente').then((m) => m.Assistente), { loading: Carregando })
const Atividade = dynamic(() => import('./Atividade').then((m) => m.Atividade), { loading: Carregando })
const Precos = dynamic(() => import('./Precos').then((m) => m.Precos), { loading: Carregando })
const Rotinas = dynamic(() => import('./Rotinas').then((m) => m.Rotinas), { loading: Carregando })
const Confirmar = dynamic(() => import('./Confirmar').then((m) => m.Confirmar), { loading: () => null })
const BoasVindas = dynamic(() => import('./BoasVindas').then((m) => m.BoasVindas), { loading: () => null })
const Conversas = dynamic(() => import('./Conversas').then((m) => m.Conversas), { loading: Carregando })
const Habitos = dynamic(() => import('./Habitos').then((m) => m.Habitos), { loading: Carregando })
const Memorias = dynamic(() => import('./Memorias').then((m) => m.Memorias), { loading: Carregando })
const Perfil = dynamic(() => import('./Perfil').then((m) => m.Perfil), { loading: Carregando })

type Tela = Destino | 'menu' | null

/** A última cidade procurada no clima, para o "meu dia". */
const cidadeDoClima = () => { try { const l = localStorage.getItem('ovi:clima'); return l && !l.startsWith('lat=') ? new URLSearchParams(l).get('cidade') : null } catch { return null } }

/** Atalhos que deixam o começo da frase pronto para a pessoa completar. */
const IDEIAS: Partial<Record<Atalho, string>> = {
  organizar: 'Me ajuda a organizar meu dia. Hoje eu preciso: ',
  roteiro: 'Escreve um roteiro de vídeo curto, com gancho, cenas e falas, sobre: ',
  ideias: 'Me dá 10 ideias de conteúdo sobre: ',
  pagina: 'Resume esta página para mim: ',
  comparar: 'Pesquisa e compara opções, com preço e link, de: ',
  projeto: 'Quero planejar um projeto em etapas, com tarefas. O projeto é: ',
}

const SITUACAO: Partial<Record<EstadoOlhos, string>> = { ouvindo: 'Ouvindo você', pensando: 'Pensando', processando: 'Trabalhando nisso', respondendo: 'Respondendo' }
const REACAO: Partial<Record<EstadoOlhos, string>> = { tonto: 'Eita, rodou tudo', bravo: 'Ei, isso é o meu olho!', mimado: 'Hmm... aí mesmo', dormindo: 'Zzz... toque para me acordar', erro: 'Opa, tropecei aqui' }
const SONO = 90_000
const DIVERTE: readonly Brinquedo[] = ['spinner', 'pinball', 'encarar', 'desenhar', 'dados', 'musica', 'velha', 'genius', 'papagaio', 'quiz', 'cobrinha']

export function App() {
  const ovi = useOvi()
  const [tela, setTela] = useState<Tela>(null)
  const [pos, setPos] = useState<Posicao>(0)
  const [brinquedo, setBrinquedo] = useState<Brinquedo>(null)
  const [temaDoQuiz, setTemaDoQuiz] = useState<string>()
  const [lugarDoMapa, setLugarDoMapa] = useState<Lugar>()
  const [capa, setCapa] = useState<Capa>('fume')
  useEffect(() => { const c = localStorage.getItem('ovi:capa'); if (c && c in CAPAS) setCapa(c as Capa) }, [])
  const mudarCapa = (c: Capa) => { setCapa(c); try { localStorage.setItem('ovi:capa', c) } catch { /* sem armazenamento */ } }
  const [cenario, setCenario] = useState<Cenario>('nenhum')
  useEffect(() => { const c = localStorage.getItem('ovi:cenario'); if (c && c in CENARIOS) setCenario(c as Cenario) }, [])
  const mudarCenario = (c: Cenario) => { setCenario(c); try { localStorage.setItem('ovi:cenario', c) } catch { /* sem armazenamento */ } }
  const [foto, setFoto] = useState<string | null>(null)
  const [volume, setVolume] = useState(1)
  const [texto, setTexto] = useState('')
  const [documento, setDocumento] = useState<Documento | null>(null)
  const [lendo, setLendo] = useState(false)
  const [semRede, setSemRede] = useState(false)
  const [pedirVoz, setPedirVoz] = useState(false)
  const [vencidos, setVencidos] = useState<Item[]>([])
  const campo = useRef<HTMLTextAreaElement>(null)
  const seletor = useRef<HTMLInputElement>(null)
  const rolagem = useRef<HTMLDivElement>(null)
  const colado = useRef(true)
  const vistos = useRef(new Set<string>())
  const { sentir, parar, ajustes } = ovi
  const vazio = ovi.mensagens.length === 0
  const fechar = useCallback(() => setTela(null), [])

  useEffect(() => { const f = () => location.reload(); addEventListener('ovi:senha', f); return () => removeEventListener('ovi:senha', f) }, [])

  useEffect(() => {
    const ver = () => setSemRede(!navigator.onLine)
    ver()
    addEventListener('online', ver)
    addEventListener('offline', ver)
    return () => { removeEventListener('online', ver); removeEventListener('offline', ver) }
  }, [])

  const tema = ajustes?.config.tema
  useEffect(() => {
    if (!tema) return
    document.documentElement.dataset.tema = tema
    document.cookie = `ovi_tema=${tema}; path=/; max-age=31536000; samesite=lax`
  }, [tema])

  // Depois que tudo carregou e a pessoa já pode usar, baixa o resto e deixa o app pronto para abrir sem internet.
  const carregou = !!ajustes
  useEffect(() => {
    if (!carregou || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return
    void import('./Mensagens')
    const t = setTimeout(() => void adiantarPecas().then(guardarOffline).catch(() => { /* fica para a próxima */ }), 3500)
    return () => clearTimeout(t)
  }, [carregou])

  // Lembretes e compromissos: o servidor diz quando é o próximo, e o app só pergunta de novo nessa hora (ou a cada 5 min).
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>, vivo = true
    const ver = async () => {
      clearTimeout(t)
      const v = await api<{ itens: Item[]; proximo: string | null }>('/api/itens/vencidos').catch(() => null)
      if (!vivo) return
      clearTimeout(t)
      t = setTimeout(ver, Math.max(1000, Math.min(300_000, v?.proximo ? new Date(v.proximo).getTime() - Date.now() + 500 : 300_000)))
      if (!v) return
      setVencidos(v.itens)
      const novos = v.itens.filter((i) => !vistos.current.has(i.id + i.quando))
      if (!novos.length) return
      sentir('surpreso')
      for (const i of novos) {
        vistos.current.add(i.id + i.quando)
        void notificar(i.tipo === 'lembrete' ? 'OVI: lembrete' : 'OVI: compromisso', i.titulo, `item-${i.id}`)
      }
    }
    const voltou = () => { if (!document.hidden) void ver() }
    void ver()
    document.addEventListener('visibilitychange', voltou)
    return () => { vivo = false; clearTimeout(t); document.removeEventListener('visibilitychange', voltou) }
  }, [sentir, ovi.versaoDados, tela])

  // App do iPhone: os próximos lembretes ficam marcados no próprio aparelho.
  useEffect(() => {
    if (!noAppDoIphone()) return
    const marcar = () => void api<Item[]>('/api/itens').then(marcarLembretes).catch(() => { /* sem rede, valem os que já estão marcados */ })
    const voltou = () => { if (!document.hidden) marcar() }
    marcar()
    addEventListener('ovi:lembretes', marcar)
    document.addEventListener('visibilitychange', voltou)
    return () => { removeEventListener('ovi:lembretes', marcar); document.removeEventListener('visibilitychange', voltou) }
  }, [ovi.versaoDados, tela])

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
  const { bicho, ganhar } = useBicho(dormindo)
  useEffect(() => { if (DIVERTE.includes(brinquedo)) ganhar({ alegria: 12, energia: -3 }) }, [brinquedo, ganhar])
  const piscadela = useRef<Piscadela | null>(null)
  const cutucoes = useRef<number[]>([])
  const acordouEm = useRef(-1e9)
  const mimar = (sim: boolean) => {
    setMimado(sim)
    ronronar(sim)
    try { navigator.vibrate?.(sim ? Array.from({ length: 60 }, () => [25, 55]).flat() : 0) } catch { /* sem vibração */ }
    if (!sim) { sentir('feliz'); ganhar({ alegria: 8 }) }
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
    void notificar('OVI: foco concluído', `${minutos} minutos. Mandou bem!`)
  })
  const fotografar = (f: string) => { setFoto(f); setBrinquedo(null); setPos(0); sentir('surpreso'); campo.current?.focus() }
  const meuDia = () => {
    if (ovi.gerando) return
    colado.current = true
    const cidade = cidadeDoClima()
    void ovi.enviar(`Me conta como vai ser o meu dia: o que tem na agenda, o que está pendente, meus hábitos de hoje e o clima${cidade ? ` em ${cidade}` : ''}.`)
  }
  const editar = useCallback((t: string) => { setTexto(t); requestAnimationFrame(() => { campo.current?.focus(); campo.current?.setSelectionRange(t.length, t.length) }) }, [])
  const dizer = (t: string) => { if (ovi.gerando) return; colado.current = true; void ovi.enviar(t, { porVoz: ovi.modoVoz }) }
  const historia = () => { if (ovi.gerando) return; ovi.novaConversa(); dizer('Quero viver uma história em que eu escolho o caminho. Me surpreenda no tema e já começa!') }
  const obedecer = (c: Comando) => {
    if (c.acao === 'foco') foco.iniciar(c.minutos)
    else if (c.acao === 'parar_foco') foco.zerar()
    else if (c.acao === 'sons') definirSons(c.sons)
    else if (c.acao === 'capa') mudarCapa(c.capa)
    else if (c.acao === 'cenario') mudarCenario(c.cenario)
    else if (c.acao === 'volume') mudarVolume(c.volume)
    else if (c.acao === 'mapa') setTimeout(() => { usarAtalho('mapa'); setLugarDoMapa(c.lugar) }, 1600)
    // Um instante para dar tempo de ler a resposta antes de a tela mudar.
    else setTimeout(() => { if (c.acao === 'abrir') { usarAtalho(c.tela); if (c.tela === 'quiz') setTemaDoQuiz(c.tema) } else if (c.acao === 'dormir') usarAtalho('dormir') }, 1600)
  }
  ovi.aoComandar.current = obedecer
  const usarAtalho = (a: Atalho) => {
    setTemaDoQuiz(undefined)
    setLugarDoMapa(undefined)
    if (a === 'voz') { setPos(0); if (ovi.escuta === 'nao' && !ovi.gerando) falarComigo() }
    else if (a === 'dia') meuDia()
    else if (a === 'historia') historia()
    else if (a === 'dormir') { setPos(0); setBrinquedo(null); setTimeout(() => setDormindo(true), 60) }
    else if (a === 'nova') { ovi.novaConversa(); setPos(0); campo.current?.focus() }
    else if (a === 'agenda' || a === 'habitos' || a === 'memoria' || a === 'conversas' || a === 'precos' || a === 'rotinas' || a === 'atividade' || a === 'ajustes') setTela(a)
    else if (a in IDEIAS) {
      const inicio = IDEIAS[a]!
      setPos(0)
      setTexto(inicio)
      requestAnimationFrame(() => { campo.current?.focus(); campo.current?.setSelectionRange(inicio.length, inicio.length) })
    } else {
      // Dois usos do microfone ao mesmo tempo se atrapalham.
      if (a === 'dancar' && ovi.escuta !== 'nao') ovi.parar()
      setBrinquedo(a as Brinquedo)
    }
  }

  /** Nada é ouvido antes de a pessoa saber para onde vai o áudio e concordar. */
  const falarComigo = () => {
    colado.current = true
    setBrinquedo(null)
    setPos(0)
    if (ajustes && !ajustes.config.aceitouVoz) setPedirVoz(true)
    else ovi.microfone()
  }
  /** Tecla de voz do aparelho: interrompe a fala em andamento ou liga e desliga as respostas faladas. */
  const trocarVoz = () => {
    if (ovi.falando) return ovi.calarFala()
    if (!ajustes) return
    const c = ajustes.config, liga = !c.voz.responderEmVoz
    void api<RespostaConfig>('/api/config', 'PUT', { config: { ...c, voz: { ...c.voz, responderEmVoz: liga } } })
      .then((r) => { setAjustes(r); setAviso(liga ? 'Agora eu respondo em voz alta.' : 'Agora eu respondo só por texto.') }, (e: Error) => setAviso(e.message))
  }
  const aceitarVoz = async () => {
    setPedirVoz(false)
    ovi.microfone()
    if (ajustes) await api<RespostaConfig>('/api/config', 'PUT', { config: { ...ajustes.config, aceitouVoz: true } }).then(setAjustes, (e: Error) => setAviso(e.message))
  }
  const anexar = async (f?: File) => {
    if (!f) return
    setLendo(true)
    setAviso(null)
    try {
      if (f.type.startsWith('image/')) { setFoto(await lerImagem(f)); setDocumento(null); sentir('surpreso') }
      else { setDocumento(await lerDocumento(f)); setFoto(null) }
      campo.current?.focus()
    } catch (e) { setAviso((e as Error).message); sentir('erro') } finally { setLendo(false); if (seletor.current) seletor.current.value = '' }
  }
  const compartilhar = async () => {
    const quem = ajustes?.config.personalidade.nome ?? 'OVI'
    const tudo = ovi.mensagens.filter((m) => m.texto).map((m) => `${m.papel === 'user' ? 'Eu' : quem}: ${m.texto}`).join('\n\n')
    try {
      if (navigator.share) await navigator.share({ title: `Conversa com ${quem}`, text: tudo })
      else setAviso((await copiarTexto(tudo)) ? 'Conversa copiada. É só colar onde quiser.' : 'Não consegui copiar a conversa.')
    } catch (e) { if ((e as Error).name !== 'AbortError') setAviso('Não consegui compartilhar por aqui.') }
  }
  const comecarOutra = () => { ovi.novaConversa(); setBrinquedo(null); setPos(0); fechar(); campo.current?.focus() }
  const abrirConversa = (id: string) => { colado.current = true; void ovi.abrirConversa(id); setBrinquedo(null); setPos(1); fechar() }

  // Toque numa notificação ou volta da tela do Google.
  const irRef = useRef<(t: string) => void>(() => {})
  irRef.current = (t) => {
    if (t.startsWith('conversa=')) abrirConversa(t.slice(9))
    else if (t === 'agenda' || t === 'precos' || t === 'rotinas') setTela(t)
  }
  useEffect(() => {
    if (!carregou) return
    const ver = () => {
      const m = /^#(ir|google)=([\w=-]+)$/.exec(location.hash)
      if (!m) return
      history.replaceState(null, '', '/')
      if (m[1] === 'ir') return irRef.current(m[2])
      setAviso({ ligada: 'Google conectado. Já posso ver seus e-mails e sua agenda quando você pedir.', cancelada: 'A conexão com o Google foi cancelada.', vencida: 'O pedido de conexão venceu. Tente de novo em Configurações.', faltou_permissao: 'Faltou marcar alguma permissão na tela do Google. Conecte de novo e deixe todas marcadas.' }[m[2]] ?? 'Não consegui conectar ao Google. Confira as credenciais em Configurações.')
      if (m[2] === 'ligada') sentir('feliz')
    }
    const chegou = (e: MessageEvent) => { if (e.data?.tipo === 'ir') irRef.current(String(e.data.tela)) }
    ver()
    addEventListener('hashchange', ver)
    navigator.serviceWorker?.addEventListener('message', chegou)
    return () => { removeEventListener('hashchange', ver); navigator.serviceWorker?.removeEventListener('message', chegou) }
  }, [carregou, sentir, setAviso])
  // Widget e Siri, no app do iPhone. Só o app consegue mandar isto: nenhum link liga o microfone.
  const atalhoRef = useRef<(a: Atalho) => void>(() => {})
  atalhoRef.current = (a) => usarAtalho(a)
  useEffect(() => {
    if (!carregou || !noAppDoIphone()) return
    const ir = (a: unknown) => { if (a === 'voz' || a === 'agenda' || a === 'dia') atalhoRef.current(a) }
    const chegou = (e: Event) => ir((e as CustomEvent).detail)
    addEventListener('ovi:nativo', chegou)
    void pedir('pronto').then(ir, () => {})
    return () => removeEventListener('ovi:nativo', chegou)
  }, [carregou])

  const enviar = () => {
    if ((!texto.trim() && !foto && !documento) || ovi.gerando || semRede) return
    colado.current = true
    void ovi.enviar(texto.trim() || (documento ? 'Resume este documento para mim.' : 'O que você vê nesta foto?'), { imagem: foto ?? undefined, documento: documento ? { nome: documento.nome, texto: documento.texto } : undefined })
    setTexto('')
    setFoto(null)
    setDocumento(null)
  }
  const responderAviso = async (i: Item, m: object) => {
    setVencidos((v) => v.filter((x) => x.id !== i.id))
    try { await api(`/api/itens/${i.id}`, 'PATCH', m) } catch (e) { ovi.setAviso((e as Error).message) }
  }
  const abrirAjustes = useCallback(() => setTela('ajustes'), [])
  const [versaoLista, setVersaoLista] = useState(0)
  useEffect(() => { if (!ovi.gerando) setVersaoLista((v) => v + 1) }, [ovi.gerando, ovi.conversaId, tela])
  const semIa = ajustes && !ajustes.ativo
  const situacao = ovi.escuta === 'transcrevendo' ? 'Entendendo o que você disse' : ovi.falando && ovi.estado !== 'pensando' ? 'Falando' : SITUACAO[ovi.estado] ?? ''
  // Cumprimenta ao abrir e depois deixa só os olhos.
  const [saudando, setSaudando] = useState(true)
  const querendo = bicho && pedido(bicho)
  const [pedindo, setPedindo] = useState(false)
  // Na primeira vez, conta só depois das boas-vindas.
  const chegou = carregou && ajustes?.config.apresentado !== false
  useEffect(() => { if (!chegou) return; const t = setTimeout(() => setSaudando(false), 6000); return () => clearTimeout(t) }, [chegou])
  // Se falta algo, ele pede uma vez, com calma, e só insiste se passar para outra necessidade.
  useEffect(() => {
    if (saudando || !querendo) return
    setPedindo(true)
    sentir('triste')
    const t = setTimeout(() => setPedindo(false), 7000)
    return () => clearTimeout(t)
  }, [saudando, querendo, sentir])
  const primeiroNome = ajustes?.eu.nome.split(' ')[0]
  const frase = ovi.legenda || ovi.acaoAtual || situacao || reacao || (saudando && !semIa && ajustes ? `Oi${primeiroNome ? `, ${primeiroNome}` : ''}!` : pedindo && querendo && !semIa ? querendo : '')
  const recado = semIa && !frase ? (
    ajustes.eu.papel === 'membro' ? <p data-longo>Quem administra este OVI ainda precisa conectar uma inteligência artificial.</p>
      : <><p>Olhos eu já tenho. Falta o cérebro.</p><button className="botao bg-laranja text-noite" onClick={abrirAjustes}>Conectar uma IA</button></>
  ) : frase ? <p role="status" data-longo={frase.length > 34 || undefined}>{frase}</p> : null

  return (
    <div className="flex h-dvh">
    <aside className="hidden w-68 flex-none flex-col border-r border-linha bg-creme/60 p-4 lg:flex">
      <div className="mb-5 flex items-center gap-2.5 px-2"><Marca className="h-8 w-auto" /><span className="truncate text-xl font-semibold tracking-tight">{ajustes?.config.personalidade.nome ?? 'OVI'}</span></div>
      <Menu recentes nome={ajustes?.eu.nome ?? ''} ir={setTela} nova={comecarOutra} abrir={abrirConversa} atual={ovi.conversaId} versao={versaoLista} />
    </aside>
    <div className="flex min-w-0 flex-1 flex-col">
      <header className="flex flex-none items-center gap-1 px-2 pt-[max(0.25rem,env(safe-area-inset-top))]">
        <button className="icone lg:invisible" aria-label="Abrir menu" title="Menu" onClick={() => setTela('menu')}><IconeMenu size={22} /></button>
        <h1 className="flex-1 truncate text-center text-base font-semibold tracking-normal text-tinta-2 lg:invisible">{ajustes?.config.personalidade.nome ?? 'OVI'}</h1>
        {!vazio && !ovi.gerando && <button className="icone" aria-label="Compartilhar conversa" title="Compartilhar conversa" onClick={compartilhar}><Share size={20} /></button>}
        <button className="icone lg:hidden" aria-label="Nova conversa" title="Nova conversa" onClick={comecarOutra}><SquarePen size={20} /></button>
      </header>
      {semRede && <p role="status" className="mx-3 flex items-center justify-center gap-2 rounded-2xl bg-creme-2 px-4 py-2 text-sm"><WifiOff size={17} className="flex-none" />Sem internet. Conversar com a IA precisa dela; jogos, desenho, foco, sons e respiração funcionam.</p>}
      <main className="flex min-h-0 flex-1 flex-col">
          <Aparelho pos={pos} aoMudarPos={setPos} brinquedo={brinquedo} aoSairDoBrinquedo={() => { setBrinquedo(null); setPos(0) }} aoAtalho={usarAtalho}
            volume={volume} aoVolume={mudarVolume} ouvindo={ovi.escuta === 'ouvindo'}
            animar={ajustes?.config.animacoes ?? true} foco={foco} capa={capa} aoCapa={mudarCapa} cenario={cenario} aoCenario={mudarCenario} bicho={bicho} aoGanhar={ganhar} temaDoQuiz={temaDoQuiz} lugarDoMapa={lugarDoMapa} aoFotografar={fotografar} aoTontear={() => sentir('tonto')} aoMimar={mimar}
            aoDesenhar={(d) => { colado.current = true; void ovi.enviar('Adivinha o que eu desenhei!', { imagem: d }) }}
            recado={recado} aoDormir={() => { if (performance.now() - acordouEm.current > 1500) usarAtalho('dormir') }} falando={ovi.falando} vozLigada={ajustes?.config.voz.responderEmVoz ?? false} aoVoz={trocarVoz} aoMicrofone={falarComigo}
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
                      ler={ovi.lerEmVoz} refazer={ovi.refazer} ajustes={abrirAjustes} escolher={ovi.gerando || i < ovi.mensagens.length - 1 ? undefined : dizer}
                      reenviar={ovi.gerando ? undefined : dizer} editar={editar} />
                  ))}
                  {vazio && <li className="cartao text-center">Ainda não conversamos por aqui. Manda um oi!</li>}
                </ol>
              </div>
            } />

        <div className="h-3 flex-none" />
      </main>

      <footer className="mx-auto w-full max-w-2xl px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
        {vencidos.map((i) => (
          <div key={i.id} role="alert" className="mb-2 flex flex-wrap items-center gap-2 rounded-3xl bg-laranja p-2 pl-4 text-noite">
            <BellRing size={20} className="flex-none" /><p className="min-w-0 flex-1 font-semibold break-words">{i.titulo}</p>
            {i.tipo === 'lembrete' && <button className="botao" onClick={() => responderAviso(i, { quando: new Date(Date.now() + 600_000).toISOString() })}>+10 min</button>}
            <button className="botao bg-tinta text-creme" onClick={() => responderAviso(i, i.tipo === 'lembrete' ? { avisado: true, concluido: true } : { avisado: true })}>Ok</button>
          </div>
        ))}
        {!ovi.gerando && ovi.pendentes.slice(0, 1).map((c) => (
          <div key={c.id} className="mb-2"><Confirmar c={c} aoResolver={(t, fez) => { ovi.setPendentes((l) => l.filter((x) => x.id !== c.id)); setAviso(t); if (fez) sentir('feliz') }} /></div>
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
        {(documento || lendo) && (
          <div className="mb-2 flex items-center gap-3 rounded-3xl bg-creme-2 p-2 pl-4">
            <FileText size={22} className="flex-none text-chama" />
            <div className="min-w-0 flex-1 py-1 text-sm"><p className="truncate font-semibold">{documento?.nome ?? 'Lendo o arquivo...'}</p>{documento && <p className="text-tinta-2">{documento.aviso ?? 'Pergunte algo ou só envie para um resumo.'}</p>}</div>
            {documento && <button className="icone" aria-label="Descartar documento" onClick={() => setDocumento(null)}><X size={18} /></button>}
          </div>
        )}
        <form className="flex items-end gap-1 rounded-[1.75rem] border border-linha bg-campo p-1.5 shadow-[0_10px_40px_-12px_#ff5a1a40] focus-within:border-tinta-2" onSubmit={(e) => { e.preventDefault(); enviar() }}>
          {ovi.escuta === 'nao' && !ovi.gerando && (
            <>
              <input ref={seletor} type="file" hidden accept={ACEITA} data-anexo onChange={(e) => void anexar(e.target.files?.[0])} />
              <button type="button" className="icone text-tinta-2" aria-label="Anexar foto ou documento" title="Anexar foto, PDF ou texto" disabled={lendo} onClick={() => seletor.current?.click()}><Paperclip size={20} /></button>
            </>
          )}
          {ovi.escuta === 'nao' ? (
            <textarea ref={campo} rows={1} value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Mensagem" placeholder={`Fale com o ${ajustes?.config.personalidade.nome ?? 'OVI'}`} maxLength={100_000}
              className="max-h-[32vh] min-h-11 min-w-0 flex-1 resize-none bg-transparent px-2 py-2.5 leading-6 outline-none placeholder:text-tinta-2"
              onKeyDown={(e) => {
                // No celular, Enter quebra linha; no computador, envia.
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && matchMedia('(pointer: fine)').matches) { e.preventDefault(); enviar() }
              }} />
          ) : (
            <>
              <textarea ref={campo} hidden readOnly value={texto} />
              {ovi.escuta === 'ouvindo' && <span className="gravando" role="img" aria-label="Microfone ligado" title="Microfone ligado" />}
              <p className="min-h-11 min-w-0 flex-1 px-3 py-2.5 text-tinta-2" aria-live="polite">{ovi.parcial || (ovi.escuta === 'ouvindo' ? 'Pode falar...' : 'Só um instante...')}</p>
              <button type="button" className="icone" aria-label="Cancelar" title="Cancelar" onClick={ovi.parar}><X size={21} /></button>
            </>
          )}
          {ovi.falando && <button type="button" className="icone" aria-label="Interromper a fala" title="Interromper a fala" onClick={ovi.calarFala}><VolumeX size={21} /></button>}
          {ovi.gerando ? (
            <button type="button" className="icone bg-tinta text-creme hover:bg-tinta" aria-label="Parar" title="Parar" onClick={ovi.parar}><Square size={16} fill="currentColor" /></button>
          ) : (
            <>
              <button type="button" disabled={!ajustes || semRede || ovi.escuta === 'transcrevendo'} aria-pressed={ovi.escuta === 'ouvindo'}
                aria-label={ovi.escuta === 'ouvindo' ? 'Terminar e enviar' : 'Falar'} title={ovi.escuta === 'ouvindo' ? 'Terminar e enviar' : 'Falar'}
                className="icone bg-laranja text-noite hover:bg-laranja" onClick={falarComigo}>
                {ovi.escuta === 'ouvindo' ? <ArrowUp size={21} /> : <Mic size={21} />}
              </button>
              {ovi.escuta === 'nao' && <button className="icone bg-tinta text-creme hover:bg-tinta" aria-label="Enviar" title="Enviar" disabled={semRede || (!texto.trim() && !foto && !documento)}><ArrowUp size={21} /></button>}
            </>
          )}
        </form>
      </footer>

    </div>

      <Painel esquerda titulo="Menu" aberto={tela === 'menu'} aoFechar={fechar}>
        <Menu nome={ajustes?.eu.nome ?? ''} ir={setTela} nova={comecarOutra} abrir={abrirConversa} atual={ovi.conversaId} versao={versaoLista} />
      </Painel>
      <Painel esquerda titulo="Histórico" aberto={tela === 'conversas'} aoFechar={fechar}
        acao={<button className="icone" aria-label="Nova conversa" onClick={comecarOutra}><SquarePen size={20} /></button>}>
        <Conversas atual={ovi.conversaId} versao={ovi.versaoDados} abrir={abrirConversa} apagou={(id) => { if (id === ovi.conversaId) ovi.novaConversa() }} />
      </Painel>
      <Painel titulo="Agenda" aberto={tela === 'agenda'} aoFechar={fechar}><Agenda versao={ovi.versaoDados} /></Painel>
      <Painel titulo="Hábitos" aberto={tela === 'habitos'} aoFechar={fechar}><Habitos versao={ovi.versaoDados} aoCumprir={() => sentir('feliz')} /></Painel>
      <Painel titulo="Memória" aberto={tela === 'memoria'} aoFechar={fechar}><Memorias versao={ovi.versaoDados} /></Painel>
      <Painel titulo="Rotinas" aberto={tela === 'rotinas'} aoFechar={fechar}><Rotinas versao={ovi.versaoDados} abrir={abrirConversa} /></Painel>
      <Painel titulo="Preços" aberto={tela === 'precos'} aoFechar={fechar}><Precos versao={ovi.versaoDados} /></Painel>
      <Painel titulo="Atividade" aberto={tela === 'atividade'} aoFechar={fechar}><Atividade versao={ovi.versaoDados} resolvida={(id) => ovi.setPendentes((l) => l.filter((x) => x.id !== id))} /></Painel>
      <Painel titulo="Assistente" aberto={tela === 'assistente'} aoFechar={fechar}><Assistente ovi={ovi} irPara={setTela} /></Painel>
      <Painel titulo="Configurações" aberto={tela === 'ajustes'} aoFechar={fechar}><Ajustes ovi={ovi} irPara={setTela} /></Painel>
      <Painel titulo="Perfil" aberto={tela === 'perfil'} aoFechar={fechar}><Perfil ovi={ovi} /></Painel>

      {ajustes && !ajustes.config.apresentado && !tela && <BoasVindas ovi={ovi} fim={() => { sentir('feliz'); campo.current?.focus() }} />}
      {pedirVoz && (
        <Janela titulo="Usar o microfone" aoFechar={() => setPedirVoz(false)}>
          <div className="grid gap-4 text-center">
            <Olhos estado="ouvindo" animar={ajustes?.config.animacoes ?? true} className="mx-auto h-24 w-auto" />
            <h2 className="manchete">Posso te ouvir?</h2>
            <p className="text-tinta-2">Só escuto depois que você toca no microfone, e um ponto vermelho mostra enquanto ele está ligado. {ajustes?.config.voz.ouvir === 'servidor' ? 'O áudio vai para o serviço de voz conectado, vira texto e não fica guardado aqui.' : 'Quem transforma sua fala em texto é o seu navegador, que pode mandar o áudio para a empresa dele (Google, Apple ou Microsoft). Aqui só chega o texto.'}</p>
            <button className="botao bg-laranja text-noite" onClick={aceitarVoz}>Pode ouvir</button>
            <button className="botao bg-creme-2" onClick={() => setPedirVoz(false)}>Agora não</button>
          </div>
        </Janela>
      )}
    </div>
  )
}
