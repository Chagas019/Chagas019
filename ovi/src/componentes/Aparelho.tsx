'use client'

import {
  Activity, CalendarCheck, HeartHandshake, Image as IconeCenario, PartyPopper, Clapperboard, FolderKanban, Lightbulb, Link2, Mic, Repeat, Scale, Tag, AudioLines, BookOpen, BatteryCharging, BatteryFull, BatteryLow, BatteryMedium, Brain, Camera as IconeCamera, CircleDot, CircleHelp, CloudRain, CloudSun, Dices, Eye, Fan, Flame, Hash, LayoutGrid, ListTodo, Map as IconeMapa, MessagesSquare, Moon, Music, Palette, Pencil, Rotate3d, Settings2, Speech, SquarePen, Sunrise, Timer, Wifi, Worm, WifiOff, Wind, type LucideIcon,
} from 'lucide-react'
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import type { Bicho } from '@/lib/bicho'
import { CAPAS, type Capa } from '@/lib/capas'
import type { Cenario as NomeCenario } from '@/lib/cenarios'
import type { Lugar } from '@/lib/tipos'
import { relogio as mostrarTempo, type Foco } from '@/ganchos/useFoco'
import { useGiro } from '@/ganchos/useGiro'
import type { Controle } from './Solido'
import { BotaoLateral } from './BotaoLateral'
import { Cenario } from './Cenario'
import { Camera, Costas, TelaFoco, TelaRespirar, TelaSons } from './Funcoes'

// Cada brinquedo só é baixado quando precisa; a tela inicial abre mais leve.
const pecas = {
  solido: () => import('./Solido'), brincadeiras: () => import('./Brincadeiras'), cuidar: () => import('./Cuidar'), cobrinha: () => import('./Cobrinha'), mapa: () => import('./Mapa'), novidades: () => import('./Novidades'),
  pinball: () => import('./Pinball'), quiz: () => import('./Quiz'), spinner: () => import('./Spinner'), capa: () => import('./TelaCapa'),
}
/** Com a tela já pronta, adianta os downloads: tudo abre na hora e continua abrindo sem internet. */
export const adiantarPecas = () => Promise.allSettled(Object.values(pecas).map((f) => f()))
const TelaCuidar = dynamic(() => pecas.cuidar().then((m) => m.TelaCuidar), { loading: () => null })
const TelaCenario = dynamic(() => pecas.cuidar().then((m) => m.TelaCenario), { loading: () => null })
const TelaDancar = dynamic(() => pecas.cuidar().then((m) => m.TelaDancar), { loading: () => null })
const Solido = dynamic(() => pecas.solido().then((m) => m.Solido), { ssr: false, loading: () => null })
const TelaDados = dynamic(() => pecas.brincadeiras().then((m) => m.TelaDados), { loading: () => null })
const TelaDesenhar = dynamic(() => pecas.brincadeiras().then((m) => m.TelaDesenhar), { loading: () => null })
const TelaEncarar = dynamic(() => pecas.brincadeiras().then((m) => m.TelaEncarar), { loading: () => null })
const TelaMusica = dynamic(() => pecas.brincadeiras().then((m) => m.TelaMusica), { loading: () => null })
const TelaCobrinha = dynamic(() => pecas.cobrinha().then((m) => m.TelaCobrinha), { loading: () => null })
const TelaMapa = dynamic(() => pecas.mapa().then((m) => m.TelaMapa), { loading: () => null })
const TelaClima = dynamic(() => pecas.novidades().then((m) => m.TelaClima), { loading: () => null })
const TelaGenius = dynamic(() => pecas.novidades().then((m) => m.TelaGenius), { loading: () => null })
const TelaPapagaio = dynamic(() => pecas.novidades().then((m) => m.TelaPapagaio), { loading: () => null })
const TelaVelha = dynamic(() => pecas.novidades().then((m) => m.TelaVelha), { loading: () => null })
const Pinball = dynamic(() => pecas.pinball().then((m) => m.Pinball), { loading: () => null })
const TelaQuiz = dynamic(() => pecas.quiz().then((m) => m.TelaQuiz), { loading: () => null })
const Spinner = dynamic(() => pecas.spinner().then((m) => m.Spinner), { loading: () => null })
const TelaCapa = dynamic(() => pecas.capa().then((m) => m.TelaCapa), { loading: () => null })

/** -1 atalhos (arrastar para cima), 0 olhos, 1 conversa (arrastar para baixo). */
export type Posicao = -1 | 0 | 1
export type Brinquedo = 'cuidar' | 'dancar' | 'cenario' | 'camera' | 'spinner' | 'pinball' | 'foco' | 'sons' | 'respirar' | 'encarar' | 'desenhar' | 'dados' | 'musica' | 'velha' | 'genius' | 'papagaio' | 'clima' | 'quiz' | 'cobrinha' | 'capa' | 'mapa' | null
export type Atalho = NonNullable<Brinquedo> | 'voz' | 'dia' | 'historia' | 'dormir' | 'agenda' | 'habitos' | 'memoria' | 'conversas' | 'precos' | 'rotinas' | 'atividade' | 'nova' | 'organizar' | 'roteiro' | 'ideias' | 'pagina' | 'comparar' | 'projeto' | 'ajustes'

/** Contorno ondulado dos botões azuis. */
function ondulado(amplitude: number, giro: number) {
  const n = 72
  return `M${Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2
    const r = 50 * ((1 + amplitude * Math.cos(4 * (t - giro))) / (1 + amplitude))
    return `${(50 + r * Math.cos(t)).toFixed(1)} ${(50 + r * Math.sin(t)).toFixed(1)}`
  }).join('L')}Z`
}
const FORMAS = [ondulado(0.17, 0.3), ondulado(0, 0), ondulado(0.13, Math.PI / 4)]

const ATALHOS: [Atalho | 'virar', string, LucideIcon][] = [
  ['cuidar', 'Cuidar do OVI', HeartHandshake],
  ['dancar', 'Dançar', PartyPopper],
  ['camera', 'Câmera', IconeCamera],
  ['voz', 'Conversar por voz', AudioLines],
  ['dia', 'Meu dia', Sunrise],
  ['clima', 'Clima', CloudSun],
  ['mapa', 'Mapa', IconeMapa],
  ['habitos', 'Hábitos', Flame],
  ['historia', 'Viver uma história', BookOpen],
  ['organizar', 'Organizar meu dia', CalendarCheck],
  ['pagina', 'Resumir uma página', Link2],
  ['comparar', 'Comparar produtos', Scale],
  ['roteiro', 'Roteiro de vídeo', Clapperboard],
  ['ideias', 'Ideias de conteúdo', Lightbulb],
  ['projeto', 'Planejar um projeto', FolderKanban],
  ['quiz', 'Quiz', CircleHelp],
  ['cobrinha', 'Cobrinha', Worm],
  ['desenhar', 'Desenhar', Pencil],
  ['papagaio', 'Papagaio', Speech],
  ['velha', 'Jogo da velha', Hash],
  ['genius', 'Repete comigo', LayoutGrid],
  ['encarar', 'Não pisque', Eye],
  ['musica', 'Música', Music],
  ['dados', 'Dados', Dices],
  ['spinner', 'Spinner', Fan],
  ['foco', 'Foco', Timer],
  ['pinball', 'Pinball', CircleDot],
  ['sons', 'Sons', CloudRain],
  ['respirar', 'Respirar', Wind],
  ['dormir', 'Soneca', Moon],
  ['capa', 'Cor da capa', Palette],
  ['cenario', 'Cenário', IconeCenario],
  ['virar', 'Virar o aparelho', Rotate3d],
  ['agenda', 'Agenda', ListTodo],
  ['memoria', 'Memória', Brain],
  ['conversas', 'Conversas', MessagesSquare],
  ['rotinas', 'Rotinas', Repeat],
  ['precos', 'Preços', Tag],
  ['atividade', 'Atividade', Activity],
  ['nova', 'Nova conversa', SquarePen],
  ['ajustes', 'Configurações', Settings2],
]
/** Embaixo dos botões cabem poucas letras. */
const NOME_CURTO: Partial<Record<Atalho | 'virar', string>> = { cuidar: 'Cuidar', voz: 'Conversar', historia: 'História', organizar: 'Organizar', pagina: 'Resumir', comparar: 'Comparar', roteiro: 'Roteiro', ideias: 'Ideias', projeto: 'Projeto', velha: 'Velha', capa: 'Capa', virar: 'Virar', nova: 'Nova', ajustes: 'Ajustes' }
const CAMADAS = 14
/** Barrinhas da tecla de voz, ao longo da curva: x, y, altura e giro. */
const BARRAS = [[25, 18, 8, 8], [36, 21, 15, 18], [47, 26.5, 21, 30], [57.5, 35, 24, 42], [66, 45.5, 21, 54], [73, 57.5, 15, 66], [78, 70, 8, 76]] as const

interface Bateria extends EventTarget { level: number; charging: boolean }

function Situacao() {
  const [hora, setHora] = useState('')
  const [rede, setRede] = useState(true)
  const [bateria, setBateria] = useState<{ nivel: number; carregando: boolean } | null>(null)
  useEffect(() => {
    const ver = () => { setHora(new Date().toLocaleTimeString('pt-BR', { hour: 'numeric', minute: '2-digit' })); setRede(navigator.onLine) }
    ver()
    const t = setInterval(ver, 5000)
    addEventListener('online', ver)
    addEventListener('offline', ver)
    let b: Bateria | undefined
    const verBateria = () => b && setBateria({ nivel: b.level, carregando: b.charging })
    // Só alguns navegadores contam a bateria; nos outros o ícone não aparece.
    void (navigator as { getBattery?(): Promise<Bateria> }).getBattery?.().then((x) => {
      b = x
      verBateria()
      b.addEventListener('levelchange', verBateria)
      b.addEventListener('chargingchange', verBateria)
    }).catch(() => {})
    return () => {
      clearInterval(t)
      removeEventListener('online', ver)
      removeEventListener('offline', ver)
      b?.removeEventListener('levelchange', verBateria)
      b?.removeEventListener('chargingchange', verBateria)
    }
  }, [])
  const Pilha = !bateria ? null : bateria.carregando ? BatteryCharging : bateria.nivel > 0.7 ? BatteryFull : bateria.nivel > 0.25 ? BatteryMedium : BatteryLow
  const Rede = rede ? Wifi : WifiOff
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 text-white">
      <span className="justify-self-end">{Pilha && <Pilha size={22} aria-label={`Bateria em ${Math.round(bateria!.nivel * 100)}%`} />}</span>
      <time className="text-2xl font-medium tracking-wider tabular-nums">{hora}</time>
      <Rede size={20} aria-label={rede ? 'Com internet' : 'Sem internet'} />
    </div>
  )
}

interface Props {
  pos: Posicao
  aoMudarPos(p: Posicao): void
  brinquedo: Brinquedo
  aoSairDoBrinquedo(): void
  aoAtalho(a: Atalho): void
  volume: number
  aoVolume(v: number): void
  ouvindo: boolean
  animar: boolean
  foco: Foco
  capa: Capa
  aoCapa(c: Capa): void
  cenario: NomeCenario
  aoCenario(c: NomeCenario): void
  bicho: Bicho | null
  aoGanhar(g: Partial<Pick<Bicho, 'comida' | 'energia' | 'alegria'>>): void
  temaDoQuiz?: string
  lugarDoMapa?: Lugar
  aoFotografar(foto: string): void
  aoDesenhar(desenho: string): void
  aoTontear(): void
  aoMimar(sim: boolean): void
  /** O que o OVI diz ou faz agora, escrito embaixo dos olhos. */
  recado: ReactNode
  aoDormir(): void
  falando: boolean
  vozLigada: boolean
  aoVoz(): void
  aoMicrofone(): void
  olhos: ReactNode
  conversa: ReactNode
}

export function Aparelho({ pos, aoMudarPos, brinquedo, aoSairDoBrinquedo, aoAtalho, volume, aoVolume, ouvindo, animar, foco, capa, aoCapa, cenario, aoCenario, bicho, aoGanhar, temaDoQuiz, lugarDoMapa, aoFotografar, aoDesenhar, aoTontear, aoMimar, recado, aoDormir, falando, vozLigada, aoVoz, aoMicrofone, olhos, conversa }: Props) {
  const palco = useRef<HTMLDivElement>(null)
  const corpo = useRef<HTMLDivElement>(null)
  const solido = useRef<Controle>(null)
  const toques = useRef<HTMLDivElement>(null)
  /** O corpo em 3D entra quando carrega; sem placa de vídeo, fica o desenho simples. */
  const [forma, setForma] = useState<'esperando' | 'solido' | 'simples'>('esperando')
  /** O celular pode descartar o 3D em segundo plano: monta outro, sem insistir para sempre. */
  const [vez, setVez] = useState(0)
  const perdeu = () => {
    if (vez >= 8) return setForma('simples')
    setForma('esperando')
    setVez(vez + 1)
  }
  const [virado, setVirado] = useState(false)
  const giro = useGiro(corpo, setVirado, aoTontear, pos === 0 && !brinquedo, useCallback((...p: [number, number, number]) => solido.current?.pose(...p), []))
  const rolando = useRef<{ x: number; inicio: number; el: Element } | null>(null)
  const tela = useRef<HTMLDivElement>(null)
  const gesto = useRef<{ x: number; y: number; em: number; p: number; arrastando: boolean } | null>(null)
  const engolirClique = useRef(false)
  const mimo = useRef<{ relogio?: ReturnType<typeof setTimeout>; ativo: boolean }>({ ativo: false })
  const rodaEm = useRef(0)
  const [verVolume, setVerVolume] = useState(false)
  const [dica, setDica] = useState('')
  const mostrarDica = useCallback((t: string) => {
    setDica(t)
    clearTimeout(relogioDica.current)
    relogioDica.current = setTimeout(() => setDica(''), 1800)
  }, [])
  const relogioDica = useRef<ReturnType<typeof setTimeout>>(undefined)
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => { clearTimeout(relogio.current); clearTimeout(relogioDica.current); clearTimeout(mimo.current.relogio) }, [])

  const mudarVolume = useCallback((d: number) => {
    aoVolume(Math.round(Math.max(0, Math.min(1, volume + d)) * 10) / 10)
    setVerVolume(true)
    clearTimeout(relogio.current)
    relogio.current = setTimeout(() => setVerVolume(false), 1500)
  }, [aoVolume, volume])

  const descer = (e: PointerEvent) => {
    engolirClique.current = false
    if (brinquedo || e.button || (e.target as Element).closest('[data-rola]')) return
    gesto.current = { x: e.clientX, y: e.clientY, em: e.timeStamp, p: pos, arrastando: false }
    // Segurar o dedo nos olhos vira carinho; daí em diante, mexer não arrasta mais nada.
    if (pos === 0 && (e.target as Element).closest('[data-carinho]')) {
      const el = tela.current!, id = e.pointerId
      clearTimeout(mimo.current.relogio)
      mimo.current.relogio = setTimeout(() => {
        if (!gesto.current || gesto.current.arrastando) return
        gesto.current = null
        mimo.current.ativo = true
        try { el.setPointerCapture(id) } catch { /* já soltou */ }
        aoMimar(true)
      }, 380)
    }
  }
  const mover = (e: PointerEvent) => {
    const g = gesto.current
    const el = tela.current!
    if (rolando.current) { rolando.current.el.scrollLeft = rolando.current.inicio - (e.clientX - rolando.current.x); return }
    if (!g) return
    const dx = e.clientX - g.x, dy = e.clientY - g.y
    if (!g.arrastando) {
      if (Math.hypot(dx, dy) < 8) return
      if (Math.abs(dx) > Math.abs(dy)) {
        gesto.current = null
        const trilho = (e.target as Element).closest('.trilho')
        // Nos atalhos, arrastar de lado passa os botões (no toque o navegador já faz isso). No resto, gira o aparelho.
        if (trilho) { rolando.current = { x: e.clientX, inicio: trilho.scrollLeft, el: trilho }; el.setPointerCapture(e.pointerId) }
        else { palco.current!.setPointerCapture(e.pointerId); giro.pegar({ clientX: g.x, clientY: g.y, timeStamp: g.em }); giro.mover(e) }
        return
      }
      g.arrastando = true
      el.setPointerCapture(e.pointerId)
      el.dataset.arrastando = ''
    }
    // Acompanha o dedo, sem pular da conversa direto para os atalhos.
    g.p = Math.max(pos === 1 ? 0 : -1, Math.min(pos === -1 ? 0 : 1, pos + dy / (el.clientHeight * 0.5)))
    el.style.setProperty('--p', String(g.p))
  }
  const soltar = (e: PointerEvent) => {
    const g = gesto.current
    const el = tela.current!
    gesto.current = null
    clearTimeout(mimo.current.relogio)
    if (mimo.current.ativo) { mimo.current.ativo = false; engolirClique.current = true; aoMimar(false); return }
    if (rolando.current) { rolando.current = null; engolirClique.current = true; return }
    if (!g?.arrastando) return
    engolirClique.current = true
    delete el.dataset.arrastando
    const dy = e.clientY - g.y
    const ligeiro = Math.abs(dy) / Math.max(1, e.timeStamp - g.em) > 0.45
    const passo = e.type !== 'pointercancel' && (Math.abs(g.p - pos) > 0.35 || ligeiro) ? Math.sign(g.p - pos) : 0
    const nova = Math.max(-1, Math.min(1, pos + passo)) as Posicao
    el.style.setProperty('--p', String(nova))
    if (nova !== pos) aoMudarPos(nova)
  }

  /** Como o botão de início de um celular: volta para os olhos; se já está neles, abre os atalhos. */
  const inicio = () => {
    if (virado) giro.virar()
    else if (brinquedo) aoSairDoBrinquedo()
    else aoMudarPos(pos === 0 ? -1 : 0)
  }
  const [, luz, base, sombra] = CAPAS[capa]
  const aberta = pos === 1 && !brinquedo
  return (
    <div ref={palco} className="palco min-h-0 flex-1"
      onPointerDown={(e) => {
        // Pela borda ou pelas costas, o aparelho gira nos dois eixos.
        if (e.button || (e.target as Element).closest('.tela, button')) return
        e.currentTarget.setPointerCapture(e.pointerId)
        giro.pegar(e)
      }}
      onPointerMove={giro.mover} onPointerUp={giro.soltar} onPointerCancel={giro.soltar}>
    {forma !== 'simples' && <Solido key={vez} aoPerder={perdeu} aparelho={corpo} capa={capa} ouvindo={ouvindo} controle={solido} toques={toques} aoFicarPronto={() => setForma('solido')} aoFalhar={() => setForma('simples')} />}
    <div ref={corpo} className="aparelho" data-forma={forma} style={{ '--luz': luz, '--base': base, '--sombra': sombra } as React.CSSProperties} data-capa={capa} data-grande={aberta || undefined} data-virado={virado || undefined}>
      {Array.from({ length: CAMADAS }, (_, i) => <div key={i} className="lado" aria-hidden style={{ '--z': (i + 1) / (CAMADAS + 1) } as React.CSSProperties} />)}
      <Costas virado={virado} aoVirar={giro.virar} />
      <div className="frente" inert={virado}>
      <div className="carcaca" aria-hidden />

      <div ref={tela} className="tela" data-pos={pos} data-ouvindo={ouvindo || undefined} style={{ '--p': pos } as React.CSSProperties}
        onPointerDown={descer} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}
        onClickCapture={(e) => { if (engolirClique.current) { engolirClique.current = false; e.stopPropagation(); e.preventDefault() } }}
        onWheel={(e) => {
          if (brinquedo || pos === 1 || Math.abs(e.deltaY) < 12 || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.timeStamp - rodaEm.current < 600) return
          rodaEm.current = e.timeStamp
          aoMudarPos(Math.max(-1, Math.min(1, pos - Math.sign(e.deltaY))) as Posicao)
        }}>

        <div className="camada camada-olhos" inert={pos === 1 || !!brinquedo} data-some={!!brinquedo || undefined} data-recado={(pos === 0 && !!(dica || recado)) || undefined}>
          <Cenario nome={cenario} ativo={pos === 0 && !brinquedo && !virado} animar={animar} />
          {pos === 0 && <button className="puxador top-[calc(var(--w)*0.1)]" aria-label="Ver a conversa" title="Ver a conversa" onClick={() => aoMudarPos(1)}><i /></button>}
          {olhos}
          {pos === 0 && (dica || recado) && <div className="recado">{dica ? <p>{dica}</p> : recado}</div>}
          {pos === 0 && foco.rodando && <button className="absolute bottom-10 z-2 rounded-full px-4 py-2 font-semibold text-chama tabular-nums" aria-label="Abrir foco" onClick={() => aoAtalho('foco')}>{mostrarTempo(Math.ceil(foco.resta))}</button>}
          {pos === 0 && <button className="puxador bottom-1" aria-label="Atalhos" title="Atalhos" onClick={() => aoMudarPos(-1)}><i /></button>}
        </div>

        <div className="camada camada-atalhos" inert={pos !== -1 || !!brinquedo} data-some={!!brinquedo || undefined}>
          <Situacao />
          <ul className="trilho">
            {ATALHOS.map(([id, nome, Icone], i) => (
              <li key={id} style={{ '--i': i } as React.CSSProperties}>
                <button className="bolha" aria-label={nome} title={nome} onClick={() => (id === 'virar' ? giro.virar() : aoAtalho(id))}>
                  <svg viewBox="0 0 100 100" aria-hidden><path d={FORMAS[i % 3]} fill="currentColor" /></svg>
                  <Icone strokeWidth={1.9} />
                </button>
                <span aria-hidden>{NOME_CURTO[id] ?? nome}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="camada camada-conversa" inert={!aberta} data-some={!!brinquedo || undefined}>
          {conversa}
          <button className="puxador bottom-1" aria-label="Voltar aos olhos" title="Voltar aos olhos" onClick={() => aoMudarPos(0)}><i /></button>
        </div>

        {brinquedo && (
          <div className="camada entrar">
            {brinquedo === 'cuidar' && bicho && <TelaCuidar bicho={bicho} animar={animar} aoGanhar={aoGanhar} aoDormir={aoDormir} />}
            {brinquedo === 'dancar' && <TelaDancar animar={animar} aoDancar={() => aoGanhar({ alegria: 15 })} />}
            {brinquedo === 'cenario' && <TelaCenario cenario={cenario} aoCenario={aoCenario} animar={animar} />}
            {brinquedo === 'camera' && <Camera aoFotografar={aoFotografar} />}
            {brinquedo === 'encarar' && <TelaEncarar animar={animar} />}
            {brinquedo === 'desenhar' && <TelaDesenhar aoDesenhar={aoDesenhar} />}
            {brinquedo === 'dados' && <TelaDados />}
            {brinquedo === 'musica' && <TelaMusica animar={animar} />}
            {brinquedo === 'quiz' && <TelaQuiz animar={animar} temaInicial={temaDoQuiz} />}
            {brinquedo === 'mapa' && <TelaMapa animar={animar} lugarInicial={lugarDoMapa} />}
            {brinquedo === 'cobrinha' && <TelaCobrinha animar={animar} />}
            {brinquedo === 'capa' && <TelaCapa capa={capa} aoCapa={aoCapa} animar={animar} />}
            {brinquedo === 'velha' && <TelaVelha animar={animar} />}
            {brinquedo === 'genius' && <TelaGenius animar={animar} />}
            {brinquedo === 'papagaio' && <TelaPapagaio animar={animar} />}
            {brinquedo === 'clima' && <TelaClima animar={animar} />}
            {brinquedo === 'spinner' && <Spinner />}
            {brinquedo === 'pinball' && <Pinball />}
            {brinquedo === 'foco' && <TelaFoco foco={foco} />}
            {brinquedo === 'sons' && <TelaSons />}
            {brinquedo === 'respirar' && <TelaRespirar animar={animar} />}
            <button className="puxador bottom-1" aria-label="Voltar aos olhos" title="Voltar aos olhos" onClick={aoSairDoBrinquedo}><i /></button>
          </div>
        )}

        {pos === 0 && !brinquedo && (
          <div className="teclas">
            <button className="onda" aria-pressed={vozLigada} data-falando={falando || undefined} aria-label={falando ? 'Interromper a fala' : 'Responder em voz alta'} title={falando ? 'Interromper a fala' : vozLigada ? 'Voz ligada' : 'Voz desligada'} onClick={aoVoz}>
              <svg viewBox="0 0 100 100" aria-hidden><path d="M18 17Q71 24 81 79" />{BARRAS.map(([x, y, h, g], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${g})`}><rect x="-2.6" y={-h / 2} width="5.2" height={h} rx="2.6" style={{ '--i': i } as React.CSSProperties} /></g>)}</svg>
            </button>
            <button className="mic" data-ouvindo={ouvindo || undefined} aria-label={ouvindo ? 'Terminar de falar' : 'Falar com o OVI'} title={ouvindo ? 'Terminar de falar' : 'Falar com o OVI'} onClick={aoMicrofone}><span><Mic strokeWidth={2.4} /></span></button>
          </div>
        )}
        <span className="camera" aria-hidden />
        <svg viewBox="0 0 100 100" className="arco" data-ver={verVolume || undefined} aria-hidden>
          <path d="M14 78Q16 24 74 14" stroke="var(--color-chama)" strokeWidth="25" />
          <path d="M14 78Q16 24 74 14" stroke="#ffe2d1" strokeWidth="9" pathLength={1} strokeDasharray={`${volume} 2`} opacity={volume ? 1 : 0} />
        </svg>
        <span role="status" className="sr-only">{verVolume ? `Volume em ${Math.round(volume * 100)}%` : ''}</span>
      </div>
      <div className="vidro" aria-hidden />
      </div>
    </div>
    <div ref={toques} className="laterais" style={{ '--luz': luz, '--base': base } as React.CSSProperties} data-simples={forma === 'simples' || undefined}>
      <BotaoLateral nome="Aumentar volume" dica="Segure para falar comigo" aoTocar={() => mudarVolume(0.1)} aoSegurar={aoMicrofone} aoApertar={(s) => solido.current?.apertar(0, s)} mostrar={mostrarDica} />
      <BotaoLateral nome="Diminuir volume" dica="Segure para eu dormir" aoTocar={() => mudarVolume(-0.1)} aoSegurar={aoDormir} aoApertar={(s) => solido.current?.apertar(1, s)} mostrar={mostrarDica} />
      <BotaoLateral nome="Botão laranja" dica="Segure para abrir a câmera" aoTocar={aoMicrofone} aoSegurar={() => aoAtalho('camera')} aoApertar={(s) => solido.current?.apertar(2, s)} mostrar={mostrarDica} />
      <BotaoLateral nome="Botão de início" dica="Segure para me virar" aoTocar={inicio} aoSegurar={giro.virar} aoApertar={(s) => solido.current?.apertar(3, s)} mostrar={mostrarDica} />
    </div>
    </div>
  )
}
