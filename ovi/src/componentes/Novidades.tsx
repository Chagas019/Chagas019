'use client'

import { Bot, Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Droplets, Ghost, LocateFixed, MapPin, Mic, Moon, Mountain, Search, Squirrel, Square, Sun, Wind, type LucideIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { calarNota, lerGravacao, nivelDosSons, tocarNota, tocarVoz, type Efeito } from '@/ganchos/sons'
import { api } from '@/lib/api'
import { ceu, descreverCeu, type Clima } from '@/lib/clima'
import type { EstadoOlhos } from '@/lib/tipos'
import { jogadaDoOvi, linhaFeita, type Casa } from '@/lib/velha'
import { Olhos } from './Olhos'

const ler = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const guardar = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* sem armazenamento */ } }

/** Jogo da velha contra o OVI. */
export function TelaVelha({ animar }: { animar: boolean }) {
  const [t, setT] = useState<Casa[]>(() => Array(9).fill(null))
  const [vez, setVez] = useState<'X' | 'O'>('X')
  const [placar, setPlacar] = useState({ X: 0, O: 0 })
  const comeca = useRef<'X' | 'O'>('X')
  const linha = linhaFeita(t)
  const quem = linha ? t[linha[0]] : null
  const fim = !!linha || t.every(Boolean)

  const jogar = useCallback((i: number, c: 'X' | 'O') => {
    const novo = t.map((x, k) => (k === i ? c : x))
    setT(novo)
    setVez(c === 'X' ? 'O' : 'X')
    if (linhaFeita(novo)) setPlacar((p) => ({ ...p, [c]: p[c] + 1 }))
  }, [t])
  useEffect(() => {
    if (vez !== 'O' || fim) return
    const r = setTimeout(() => jogar(jogadaDoOvi(t), 'O'), 750)
    return () => clearTimeout(r)
  }, [vez, fim, t, jogar])
  const denovo = () => { comeca.current = comeca.current === 'X' ? 'O' : 'X'; setT(Array(9).fill(null)); setVez(comeca.current) }

  const estado: EstadoOlhos = quem === 'O' ? 'feliz' : quem === 'X' ? 'surpreso' : !fim && vez === 'O' ? 'pensando' : 'inativo'
  const frase = quem === 'O' ? 'Ganhei! Eu vi tudo.' : quem === 'X' ? 'Ué, você ganhou!' : fim ? 'Deu velha!' : vez === 'O' ? 'Deixa eu ver...' : 'Sua vez'
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-[calc(var(--w)*0.012)] pt-[calc(var(--w)*0.1)] pb-[calc(var(--w)*0.125)]">
      <div className="flex items-center gap-[calc(var(--w)*0.035)]">
      <Olhos estado={estado} animar={animar} className="h-[calc(var(--w)*0.21)] w-auto flex-none" />
      <div className="velha" data-fim={fim || undefined}>
        {t.map((c, i) => (
          <button key={i} aria-label={`Casa ${i + 1}: ${c === 'X' ? 'sua' : c === 'O' ? 'do OVI' : 'livre'}`} aria-disabled={!!c || fim || vez === 'O'} data-casa={c ?? ''} data-linha={linha?.includes(i) || undefined}
            onClick={() => { if (!c && !fim && vez === 'X') jogar(i, 'X') }}>
            {c && <svg viewBox="0 0 100 100" className="surge" aria-hidden>{c === 'X' ? <path d="M27 27L73 73M73 27L27 73" /> : <circle cx="50" cy="50" r="26" />}</svg>}
          </button>
        ))}
      </div>
      </div>
      <div className="grid justify-items-center">
        <p role="status" className="text-lg font-semibold">{frase}</p>
        {fim ? <button className="botao min-h-11 bg-chama py-1 text-black" onClick={denovo}>Jogar de novo</button> : <p className="grid min-h-11 place-items-center text-sm text-white/70">Você {placar.X}, OVI {placar.O}</p>}
      </div>
    </div>
  )
}

const CORES = [['Azul', '#0a9dff', 0], ['Laranja', '#fd4e19', 2], ['Branco', '#ffffff', 3], ['Verde', '#2fc46b', 5]] as const

/** Repita a sequência de cores e notas; cada rodada soma uma. */
export function TelaGenius({ animar }: { animar: boolean }) {
  const [fase, setFase] = useState<'pronto' | 'mostrando' | 'vez' | 'errou'>('pronto')
  const [acesa, setAcesa] = useState(-1)
  const [rodada, setRodada] = useState(0)
  const [recorde, setRecorde] = useState(0)
  const seq = useRef<number[]>([])
  const passo = useRef(0)
  const relogios = useRef<ReturnType<typeof setTimeout>[]>([])
  const parar = () => { relogios.current.forEach(clearTimeout); relogios.current = []; calarNota(-50) }
  useEffect(() => { setRecorde(Number(ler('ovi:genius')) || 0); return parar }, [])
  const em = (ms: number, f: () => void) => relogios.current.push(setTimeout(f, ms))
  const acender = (i: number, ms: number) => {
    setAcesa(i)
    tocarNota(-50, CORES[i][2], 0.8)
    em(ms, () => { setAcesa(-1); calarNota(-50) })
  }
  const mostrar = () => {
    parar()
    seq.current.push(Math.floor(Math.random() * 4))
    passo.current = 0
    setRodada(seq.current.length)
    setFase('mostrando')
    // Vai acelerando.
    const ritmo = Math.max(280, 640 - seq.current.length * 30)
    seq.current.forEach((c, k) => em(700 + k * ritmo, () => acender(c, ritmo * 0.68)))
    em(700 + seq.current.length * ritmo, () => setFase('vez'))
  }
  const comecar = () => { seq.current = []; mostrar() }
  const tocar = (i: number) => {
    if (fase !== 'vez') return
    parar()
    if (seq.current[passo.current] !== i) {
      setFase('errou')
      setAcesa(seq.current[passo.current])
      try { navigator.vibrate?.(180) } catch { /* sem vibração */ }
      const feitas = seq.current.length - 1
      if (feitas > recorde) { setRecorde(feitas); guardar('ovi:genius', String(feitas)) }
      return
    }
    acender(i, 240)
    if (++passo.current === seq.current.length) { setFase('mostrando'); em(520, mostrar) }
  }
  return (
    <div className="genius" data-genius={fase} data-acesa={acesa}>
      {CORES.map(([nome, cor], i) => (
        <button key={nome} aria-label={nome} data-acesa={acesa === i || undefined} style={{ '--cor': cor } as React.CSSProperties}
          onPointerDown={() => tocar(i)} onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); tocar(i) } }} />
      ))}
      <div className="miolo">
        <Olhos estado={fase === 'errou' ? 'surpreso' : fase === 'vez' ? 'inativo' : 'respondendo'} animar={animar} className="h-[34%] w-auto" />
        <p role="status" className="px-3 text-center leading-tight font-semibold">{fase === 'pronto' ? 'Repete comigo?' : fase === 'errou' ? `Errou! Chegou a ${rodada - 1}` : fase === 'vez' ? 'Sua vez' : 'Olha bem...'}</p>
        {fase === 'pronto' || fase === 'errou'
          ? <button className="botao min-h-11 bg-chama py-1 text-black" onClick={comecar}>{fase === 'errou' ? 'De novo' : 'Começar'}</button>
          : <p className="text-sm text-white/70">Rodada {rodada}</p>}
        {(fase === 'pronto' || fase === 'errou') && recorde > 0 && <p className="text-xs text-white/70">Recorde: {recorde}</p>}
      </div>
    </div>
  )
}

const EFEITOS: [Efeito, string, LucideIcon][] = [['esquilo', 'Esquilo', Squirrel], ['monstro', 'Monstro', Ghost], ['robo', 'Robô', Bot], ['eco', 'Eco', Mountain]]
const MAXIMO = 10_000

/** Papagaio: grava um pouquinho e repete com outra voz. O som não sai do aparelho. */
export function TelaPapagaio({ animar }: { animar: boolean }) {
  const [fase, setFase] = useState<'parado' | 'abrindo' | 'gravando' | 'repetindo'>('parado')
  const [efeito, setEfeito] = useState<Efeito>('esquilo')
  const [erro, setErro] = useState('')
  const [temVoz, setTemVoz] = useState(false)
  const nivel = useRef(0)
  const voz = useRef<AudioBuffer | null>(null)
  const gravador = useRef<MediaRecorder | null>(null)
  const calar = useRef<(() => void) | undefined>(undefined)
  const vivo = useRef(true)
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => {
    vivo.current = true
    return () => {
      vivo.current = false
      clearTimeout(relogio.current)
      calar.current?.()
      if (gravador.current?.state === 'recording') gravador.current.stop()
      gravador.current?.stream.getTracks().forEach((t) => t.stop())
    }
  }, [])
  useEffect(() => {
    if (fase !== 'repetindo') { nivel.current = 0; return }
    const t = setInterval(() => { nivel.current = Math.min(1, nivelDosSons() * 2) }, 50)
    return () => clearInterval(t)
  }, [fase])

  const repetir = (e: Efeito) => {
    if (!voz.current) return
    calar.current?.()
    setFase('repetindo')
    calar.current = tocarVoz(voz.current, e, () => { calar.current = undefined; if (vivo.current) setFase('parado') })
  }
  const gravar = async () => {
    calar.current?.()
    calar.current = undefined
    setErro('')
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return setErro('Este navegador não deixa gravar aqui.')
    setFase('abrindo')
    try {
      const fluxo = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!vivo.current) return fluxo.getTracks().forEach((t) => t.stop())
      const g = (gravador.current = new MediaRecorder(fluxo))
      const partes: Blob[] = []
      g.ondataavailable = (e) => { partes.push(e.data) }
      g.onstop = async () => {
        clearTimeout(relogio.current)
        fluxo.getTracks().forEach((t) => t.stop())
        if (!vivo.current) return
        try {
          voz.current = await lerGravacao(new Blob(partes, { type: g.mimeType }))
          if (!vivo.current) return
          setTemVoz(true)
          repetir(efeito)
        } catch { setFase('parado'); setErro('Não peguei nada. Fala um pouquinho mais.') }
      }
      g.start()
      setFase('gravando')
      relogio.current = setTimeout(() => { if (g.state === 'recording') g.stop() }, MAXIMO)
    } catch (e) {
      if (!vivo.current) return
      setFase('parado')
      setErro((e as Error).name === 'NotAllowedError' ? 'Sem permissão para o microfone. Libere no navegador.' : 'Não consegui abrir o microfone.')
    }
  }
  return (
    <div className="absolute inset-0 grid grid-rows-[1fr_auto_auto] justify-items-center gap-2 pt-[12%] pb-[13%]" data-papagaio={fase}>
      <span className="grid min-h-0 place-items-center"><Olhos estado={fase === 'gravando' ? 'ouvindo' : fase === 'repetindo' ? 'respondendo' : 'inativo'} nivel={nivel} animar={animar} className="h-[calc(var(--w)*0.32)] w-auto" /></span>
      <div className="grid justify-items-center gap-1.5">
        <p role="status" className="max-w-[17rem] text-center font-semibold">{erro || { parado: temVoz ? 'Troque a voz ou grave outra' : 'Fala que eu repito', abrindo: 'Abrindo o microfone...', gravando: 'Tô ouvindo...', repetindo: 'Olha você aí!' }[fase]}</p>
        <button className={`botao ${fase === 'gravando' ? 'bg-white text-black' : 'bg-laranja text-black'}`} disabled={fase === 'abrindo'} onClick={() => (fase === 'gravando' ? gravador.current?.stop() : void gravar())}>
          {fase === 'gravando' ? <><Square size={15} fill="currentColor" />Pronto, repete</> : <><Mic size={18} />Gravar</>}
        </button>
      </div>
      <div className="flex gap-1" role="group" aria-label="Voz">
        {EFEITOS.map(([id, nome, Icone]) => (
          <button key={id} aria-pressed={efeito === id} disabled={fase === 'gravando' || fase === 'abrindo'} onClick={() => { setEfeito(id); repetir(id) }}
            className={`grid min-h-13 min-w-15 justify-items-center gap-0.5 rounded-2xl px-1 py-1.5 text-xs font-medium disabled:opacity-40 ${efeito === id ? 'bg-chama text-black' : 'text-white hover:bg-white/10'}`}>
            <Icone size={21} strokeWidth={1.8} />{nome}
          </button>
        ))}
      </div>
    </div>
  )
}

function IconeCeu({ codigo, dia = true, tamanho }: { codigo: number; dia?: boolean; tamanho: number }) {
  const Icone = { limpo: dia ? Sun : Moon, nuvens: codigo === 2 && dia ? CloudSun : Cloud, neblina: CloudFog, chuva: CloudRain, neve: CloudSnow, trovoada: CloudLightning }[ceu(codigo)]
  return <Icone size={tamanho} strokeWidth={1.7} aria-hidden />
}
/** Cidade escolhida na tela do clima, para o resumo do dia. */
export const cidadeDoClima = () => { const l = ler('ovi:clima'); return l && !l.startsWith('lat=') ? new URLSearchParams(l).get('cidade') : null }

/** Previsão do tempo de verdade (Open-Meteo). */
export function TelaClima({ animar }: { animar: boolean }) {
  const [clima, setClima] = useState<Clima | null>(null)
  const [erro, setErro] = useState('')
  const [buscando, setBuscando] = useState(false)
  const buscar = useCallback(async (q: string) => {
    setBuscando(true)
    setErro('')
    try { setClima(await api<Clima>(`/api/clima?${q}`)); guardar('ovi:clima', q) } catch (e) { setErro((e as Error).message) }
    setBuscando(false)
  }, [])
  useEffect(() => { const q = ler('ovi:clima'); if (q) void buscar(q) }, [buscar])
  const localizar = () => {
    setErro('')
    if (!navigator.geolocation) return setErro('Este navegador não informa a localização.')
    setBuscando(true)
    navigator.geolocation.getCurrentPosition(
      // Duas casas decimais: cerca de 1 km, o bastante para a previsão.
      ({ coords: c }) => void buscar(`lat=${c.latitude.toFixed(2)}&lon=${c.longitude.toFixed(2)}`),
      () => { setBuscando(false); setErro('Não consegui a localização. Digite a cidade.') }, { timeout: 12_000, maximumAge: 600_000 })
  }
  if (!clima) return (
    <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 px-[13%]">
      <Olhos estado={buscando ? 'pensando' : 'inativo'} animar={animar} className="h-[calc(var(--w)*0.22)] w-auto" />
      <p role="status" className="text-center font-semibold">{erro || (buscando ? 'Olhando pela janela...' : 'Onde você está?')}</p>
      <form className="flex w-full items-center gap-1 rounded-full bg-white/12 p-1 pl-4" onSubmit={(e) => { e.preventDefault(); const c = String(new FormData(e.currentTarget).get('cidade')).trim(); if (c) void buscar(new URLSearchParams({ cidade: c }).toString()) }}>
        <input name="cidade" aria-label="Cidade" placeholder="Cidade, estado" autoComplete="address-level2" className="min-w-0 flex-1 bg-transparent text-base outline-none select-text placeholder:text-white/65" />
        <button className="icone bg-chama text-black hover:bg-chama" aria-label="Buscar cidade" disabled={buscando}><Search size={19} /></button>
      </form>
      <button className="botao text-chama" disabled={buscando} onClick={localizar}><LocateFixed size={18} />Usar minha localização</button>
    </div>
  )
  const { agora: a, dias } = clima
  const tempo = ceu(a.codigo), molhado = tempo === 'chuva' || tempo === 'trovoada'
  return (
    <div className="clima" data-ceu={tempo} data-dia={a.dia || undefined}>
      {(molhado || tempo === 'neve') && <div className="gotas" aria-hidden>{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-((i * 53) % 100) / 60}s` }} />)}</div>}
      <button className="relative flex min-h-11 max-w-[72%] items-center gap-1.5 text-sm font-medium" title="Trocar de lugar" aria-label={`Trocar de lugar: ${clima.lugar}`} onClick={() => setClima(null)}><MapPin size={16} className="flex-none" /><span className="truncate">{clima.lugar}</span></button>
      <div className="relative flex items-center gap-4">
        <Olhos estado={tempo === 'trovoada' ? 'surpreso' : a.temp >= 30 ? 'tonto' : 'inativo'} animar={animar} className="h-[calc(var(--w)*0.25)] w-auto" />
        <div>
          <p role="status" className="text-6xl font-medium tracking-tight tabular-nums">{a.temp}°</p>
          <p className="leading-tight font-semibold">{descreverCeu(a.codigo)}</p>
        </div>
      </div>
      <p className="relative flex items-center gap-3 text-sm"><span>Sensação {a.sensacao}°</span><span className="flex items-center gap-1"><Droplets size={15} aria-label="Umidade" />{a.umidade}%</span><span className="flex items-center gap-1"><Wind size={15} aria-label="Vento" />{a.vento} km/h</span></p>
      <ul className="relative flex gap-[calc(var(--w)*0.035)]">
        {dias.slice(0, 4).map((d, i) => (
          <li key={d.data} className="grid justify-items-center gap-0.5 text-sm">
            <span className="font-medium">{i ? new Date(`${d.data}T12:00`).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '') : 'hoje'}</span>
            <IconeCeu codigo={d.codigo} tamanho={24} />
            <span className="tabular-nums"><b>{d.max}°</b> {d.min}°</span>
            <span className="text-xs tabular-nums" aria-label={`Chance de chuva ${d.chuva}%`}>{d.chuva}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
