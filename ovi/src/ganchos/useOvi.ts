'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api, conversar, ErroApi } from '@/lib/api'
import { ler as lerBicho } from '@/lib/bicho'
import { Frases, paraFalar } from '@/lib/fala'
import type { AcaoFeita, Comando, Confirmacao, Conversa, EstadoOlhos, Fonte, Mensagem, RespostaConfig } from '@/lib/tipos'
import { liberarSons } from './sons'
import { navegadorReconhece, ouvirNavegador, ouvirServidor, type Escuta } from './vozEntrada'
import { Falante } from './vozSaida'

export interface MensagemTela extends Omit<Mensagem, 'criado_em'> { erro?: { codigo: string; mensagem: string }; parcial?: boolean; imagem?: string; opcoes?: string[] }
type FaseEscuta = 'nao' | 'ouvindo' | 'transcrevendo'

const nova = (papel: 'user' | 'assistant', texto = ''): MensagemTela => ({ id: `tmp-${Math.random()}`, papel, texto, acoes: [], fontes: [] })

/** Para a resposta combinar com o que as barras da tela mostram. */
const resumoDoBicho = () => { const b = lerBicho(Date.now()); return { comida: Math.round(b.comida), energia: Math.round(b.energia), alegria: Math.round(b.alegria) } }

export function useOvi() {
  const [ajustes, setAjustes] = useState<RespostaConfig | null>(null)
  const [conversaId, setConversaId] = useState<string | null>(null)
  const [mensagens, setMensagens] = useState<MensagemTela[]>([])
  const [gerando, setGerando] = useState(false)
  const [escrevendo, setEscrevendo] = useState(false)
  const [falando, setFalando] = useState(false)
  const [legenda, setLegenda] = useState('')
  const [escuta, setEscuta] = useState<FaseEscuta>('nao')
  const [parcial, setParcial] = useState('')
  const [humor, setHumor] = useState<'feliz' | 'surpreso' | 'tonto' | 'bravo' | 'erro' | 'triste' | 'curioso' | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [acaoAtual, setAcaoAtual] = useState<string | null>(null)
  /** Muda quando a IA mexe em agenda ou memória, para as telas abertas recarregarem. */
  const [versaoDados, setVersaoDados] = useState(0)
  const [modoVoz, setModoVoz] = useState(false)
  /** O que espera a confirmação da pessoa. */
  const [pendentes, setPendentes] = useState<Confirmacao[]>([])

  const nivel = useRef(0)
  const aoComandar = useRef<(c: Comando) => void>(() => {})
  const escutaRef = useRef<Escuta | null>(null)
  const pedido = useRef<AbortController | null>(null)
  const conversaRef = useRef<string | null>(null)
  const modoVozRef = useRef(false)
  const gerandoRef = useRef(false)
  const documentoRef = useRef<{ nome: string; texto: string } | undefined>(undefined)
  const ajustesRef = useRef<RespostaConfig | null>(null)
  const relogioHumor = useRef<ReturnType<typeof setTimeout>>(undefined)
  const ouvirRef = useRef<() => void>(() => {})
  ajustesRef.current = ajustes
  conversaRef.current = conversaId

  const mudarModoVoz = useCallback((v: boolean) => { modoVozRef.current = v; setModoVoz(v) }, [])
  const sentir = useCallback((h: 'feliz' | 'surpreso' | 'tonto' | 'bravo' | 'erro' | 'triste' | 'curioso') => {
    clearTimeout(relogioHumor.current)
    setHumor(h)
    relogioHumor.current = setTimeout(() => setHumor(null), { feliz: 2400, surpreso: 1500, tonto: 2800, bravo: 1900, erro: 3600, triste: 4200, curioso: 3200 }[h])
  }, [])

  /** Conversa contínua: assim que o OVI termina de falar, volta a ouvir. */
  const talvezOuvirDeNovo = useCallback(() => {
    if (modoVozRef.current && !gerandoRef.current && !falanteRef.current?.ocupado && ajustesRef.current?.config.voz.conversaContinua)
      setTimeout(() => { if (modoVozRef.current && !gerandoRef.current && !escutaRef.current) ouvirRef.current() }, 250)
  }, [])

  const falanteRef = useRef<Falante | null>(null)
  const falante = useCallback(() => {
    falanteRef.current ??= new Falante(
      nivel,
      (f) => { setFalando(f); if (!f) talvezOuvirDeNovo() },
      (m) => { mudarModoVoz(false); setAviso(m) },
    )
    falanteRef.current.aoFrase = setLegenda
    if (ajustesRef.current) falanteRef.current.voz = ajustesRef.current.config.voz
    return falanteRef.current
  }, [mudarModoVoz, talvezOuvirDeNovo])

  const carregarAjustes = useCallback(async () => {
    try { setAjustes(await api<RespostaConfig>('/api/config')) } catch (e) { if ((e as ErroApi).codigo !== 'pedir_senha') setAviso(navigator.onLine ? (e as Error).message : null) }
  }, [])
  useEffect(() => {
    void carregarAjustes()
    addEventListener('online', carregarAjustes)
    return () => removeEventListener('online', carregarAjustes)
  }, [carregarAjustes])
  const entrou = !!ajustes
  useEffect(() => { if (entrou) api<{ pendentes: Confirmacao[] }>('/api/acoes').then((r) => setPendentes(r.pendentes), () => { /* aparecem em Atividade */ }) }, [entrou])
  useEffect(() => { if (ajustes) falanteRef.current?.volume(ajustes.config.voz.volume) }, [ajustes])
  useEffect(() => () => { pedido.current?.abort(); escutaRef.current?.cancelar(); falanteRef.current?.parar() }, [])

  const enviar = useCallback(async (texto: string, op: { porVoz?: boolean; refazer?: boolean; imagem?: string; documento?: { nome: string; texto: string } } = {}) => {
    if (gerandoRef.current || !texto.trim()) return
    const voz = ajustesRef.current?.config.voz
    const emVoz = op.porVoz || !!voz?.responderEmVoz
    documentoRef.current = op.refazer ? documentoRef.current : op.documento
    const boca = falante()
    boca.parar()
    if (emVoz) boca.desbloquear()

    gerandoRef.current = true
    setGerando(true)
    setEscrevendo(false)
    setAviso(null)
    setMensagens((m) => {
      if (!op.refazer) return [...m, { ...nova('user', texto), imagem: op.imagem, documento: op.documento?.nome }, { ...nova('assistant'), parcial: true }]
      const ultima = m.findLastIndex((x) => x.papel === 'user')
      return [...m.slice(0, ultima + 1), { ...nova('assistant'), parcial: true }]
    })
    const mudar = (f: (m: MensagemTela) => MensagemTela) => setMensagens((l) => [...l.slice(0, -1), f(l[l.length - 1])])
    const frases = new Frases()
    const controle = new AbortController()
    pedido.current = controle
    let deuErro = false
    const comandos: Comando[] = []
    liberarSons()

    try {
      const fluxo = conversar({
        conversaId: conversaRef.current, texto, imagem: op.imagem, documento: op.documento, porVoz: !!op.porVoz, refazer: !!op.refazer,
        fuso: Intl.DateTimeFormat().resolvedOptions().timeZone, bicho: resumoDoBicho(),
      }, controle.signal)
      let concluiu = false
      for await (const e of fluxo) {
        if (e.t === 'inicio') { conversaRef.current = e.conversaId; setConversaId(e.conversaId) }
        else if (e.t === 'humor') { if (e.v !== 'neutro') sentir(e.v) }
        else if (e.t === 'texto') {
          setAcaoAtual(null)
          if (e.v.trim()) setEscrevendo(true)
          mudar((m) => ({ ...m, texto: m.texto + e.v }))
          if (emVoz) frases.empurrar(e.v).forEach((f) => boca.dizer(f))
        } else if (e.t === 'acao') {
          if (e.fase === 'inicio') { setAcaoAtual(e.rotulo); setEscrevendo(false) }
          if (e.fase === 'fim' || e.nome === 'pesquisar_na_internet') {
            const a: AcaoFeita = { nome: e.nome, rotulo: e.rotulo, ok: e.ok ?? true }
            if (e.fase === 'fim') { setAcaoAtual(null); setVersaoDados((v) => v + 1) }
            mudar((m) => ({ ...m, acoes: [...m.acoes, a] }))
          }
        } else if (e.t === 'confirmar') setPendentes((l) => [...l, e.v])
        else if (e.t === 'opcoes') mudar((m) => ({ ...m, opcoes: e.v }))
        else if (e.t === 'aparelho') comandos.push(e.v)
        else if (e.t === 'fonte') {
          const f: Fonte = { url: e.url, titulo: e.titulo }
          mudar((m) => ({ ...m, fontes: [...m.fontes, f] }))
        } else if (e.t === 'fim') { concluiu = true; mudar((m) => ({ ...m, id: e.mensagemId || m.id })) }
        else if (e.t === 'erro') throw new ErroApi(e.codigo, e.mensagem)
      }
      if (!concluiu) throw new ErroApi('interrompido', 'A resposta foi cortada no meio. Tente de novo.')
      if (emVoz) frases.fechar().forEach((f) => boca.dizer(f))
      comandos.forEach((c) => aoComandar.current(c))
    } catch (e) {
      if (controle.signal.aborted) {
        setMensagens((l) => (l.at(-1)?.papel === 'assistant' && !l.at(-1)!.texto && !l.at(-1)!.acoes.length ? l.slice(0, -1) : l))
      } else {
        deuErro = true
        const erro = { codigo: (e as ErroApi).codigo ?? 'sem_conexao', mensagem: e instanceof ErroApi ? e.message : 'A conexão com o servidor caiu. Tente de novo.' }
        mudar((m) => ({ ...m, erro }))
        mudarModoVoz(false)
        sentir('erro')
      }
    } finally {
      setMensagens((l) => l.map((m) => (m.parcial ? { ...m, parcial: false } : m)))
      if (pedido.current === controle) pedido.current = null
      gerandoRef.current = false
      setGerando(false)
      setEscrevendo(false)
      setAcaoAtual(null)
      if (!deuErro && !controle.signal.aborted) talvezOuvirDeNovo()
    }
  }, [falante, mudarModoVoz, sentir, talvezOuvirDeNovo])

  const ouvir = useCallback(() => {
    const c = ajustesRef.current?.config
    if (!c || escutaRef.current || gerandoRef.current) return
    falante().parar()
    setAviso(null)
    setParcial('')
    setEscuta('ouvindo')
    const fim = () => { escutaRef.current = null; setEscuta('nao'); setParcial('') }
    const avisos = {
      nivel,
      parcial: setParcial,
      transcrevendo: () => setEscuta('transcrevendo'),
      final: (t: string) => {
        fim()
        if (t) void enviar(t, { porVoz: true })
        else { mudarModoVoz(false); setAviso('Não ouvi nada. Toque no microfone para tentar de novo.') }
      },
      erro: (m: string) => { fim(); mudarModoVoz(false); setAviso(m); sentir('erro') },
    }
    const usarNavegador = c.voz.ouvir === 'navegador'
    if (usarNavegador && !navegadorReconhece())
      return avisos.erro('Este navegador não reconhece fala sozinho. Use Chrome, Edge ou Safari, ou ative a escuta pelo servidor em Ajustes → Voz.')
    escutaRef.current = (usarNavegador ? ouvirNavegador : ouvirServidor)(avisos)
  }, [enviar, falante, mudarModoVoz, sentir])
  ouvirRef.current = ouvir

  /** Um botão só: começa a ouvir; tocando de novo, encerra a fala e envia. */
  const microfone = useCallback(() => {
    if (escutaRef.current) { if (escuta === 'ouvindo') escutaRef.current.parar(); return }
    falante().desbloquear()
    liberarSons()
    mudarModoVoz(true)
    ouvir()
  }, [escuta, falante, mudarModoVoz, ouvir])

  /** Interrompe tudo: escuta, geração e fala. */
  const parar = useCallback(() => {
    mudarModoVoz(false)
    escutaRef.current?.cancelar()
    escutaRef.current = null
    setEscuta('nao')
    setParcial('')
    pedido.current?.abort()
    falanteRef.current?.parar()
  }, [mudarModoVoz])

  const calarFala = useCallback(() => { falanteRef.current?.parar() }, [])

  const lerEmVoz = useCallback((texto: string) => {
    const f = falante()
    f.desbloquear()
    f.parar()
    const quebra = new Frases()
    ;[...quebra.empurrar(texto), ...quebra.fechar()].forEach((x) => f.dizer(paraFalar(x)))
  }, [falante])

  const novaConversa = useCallback(() => { parar(); conversaRef.current = null; setConversaId(null); setMensagens([]); setAviso(null) }, [parar])
  const abrirConversa = useCallback(async (id: string) => {
    parar()
    try {
      const c = await api<Conversa & { mensagens: Mensagem[] }>(`/api/conversas/${id}`)
      conversaRef.current = c.id
      setConversaId(c.id)
      setMensagens(c.mensagens)
      setAviso(null)
    } catch (e) { setAviso((e as Error).message) }
  }, [parar])

  const refazer = useCallback(() => {
    const u = mensagens.findLast((m) => m.papel === 'user')
    // Se o servidor nem chegou a criar a conversa, é um envio novo.
    if (!u) return
    if (conversaRef.current) void enviar(u.texto, { refazer: true, imagem: u.imagem })
    else { setMensagens([]); void enviar(u.texto, { imagem: u.imagem, documento: documentoRef.current }) }
  }, [enviar, mensagens])

  const ocupado = gerando || falando || escuta !== 'nao'
  const estado: EstadoOlhos = useMemo(() => {
    if (humor === 'surpreso' || humor === 'erro') return humor
    if (escuta === 'ouvindo') return 'ouvindo'
    if (humor === 'tonto') return 'tonto'
    if (gerando && acaoAtual) return 'processando'
    if (escuta === 'transcrevendo' || (gerando && !escrevendo)) return 'pensando'
    if (humor === 'feliz') return 'feliz'
    if (humor === 'bravo' || humor === 'triste' || humor === 'curioso') return humor
    if (escrevendo || falando) return 'respondendo'
    return 'inativo'
  }, [humor, escuta, gerando, escrevendo, falando, acaoAtual])

  return {
    ajustes, setAjustes, carregarAjustes, conversaId, mensagens, gerando, falando, legenda, escuta, parcial, estado, aviso, setAviso, acaoAtual,
    pendentes, setPendentes, versaoDados, modoVoz, nivel, ocupado, enviar, microfone, parar, calarFala, lerEmVoz, novaConversa, abrirConversa, refazer, sentir, falante, aoComandar,
  }
}
export type Ovi = ReturnType<typeof useOvi>
