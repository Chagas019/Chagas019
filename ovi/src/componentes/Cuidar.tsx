'use client'

import { Apple, Coffee, Cookie, Heart, IceCreamCone, Moon, Pizza, Smile, Utensils, Zap, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { clique } from '@/lib/clique'
import { CENARIOS, NOMES_CENARIOS, type Cenario as NomeCenario } from '@/lib/cenarios'
import { aceita, COMIDAS, diasJuntos, pedido, type Bicho, type Comida } from '@/lib/bicho'
import { Batida } from '@/lib/batida'
import type { EstadoOlhos } from '@/lib/tipos'
import { Cenario } from './Cenario'
import { Olhos } from './Olhos'

const ICONES: Record<Comida, LucideIcon> = { maca: Apple, pizza: Pizza, sorvete: IceCreamCone, biscoito: Cookie, cafe: Coffee }
const MEDIDAS = [['comida', 'Comida', Utensils], ['energia', 'Energia', Zap], ['alegria', 'Alegria', Smile]] as const
const GOSTOU = ['Nham!', 'Que delícia!', 'Mais um?', 'Comi com os olhos!']

/** Dar comida, carinho e descanso. Dá para arrastar a comida até ele ou só tocar nela. */
export function TelaCuidar({ bicho, animar, aoGanhar, aoDormir }: { bicho: Bicho; animar: boolean; aoGanhar(g: { comida?: number; energia?: number; alegria?: number }): void; aoDormir(): void }) {
  const [humor, setHumor] = useState<EstadoOlhos>('inativo')
  const [frase, setFrase] = useState('')
  const boca = useRef<HTMLButtonElement>(null)
  const pego = useRef<{ x: number; y: number; andou: boolean } | null>(null)
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(relogio.current), [])
  const reagir = (h: EstadoOlhos, f: string) => {
    clearTimeout(relogio.current)
    setHumor(h); setFrase(f)
    relogio.current = setTimeout(() => { setHumor('inativo'); setFrase('') }, 2200)
  }
  const dar = async (c: Comida, el: HTMLElement) => {
    if (!aceita(bicho, c)) { volta(el); return reagir('curioso', c === 'cafe' ? 'Já tô ligadão!' : 'Não cabe mais nada!') }
    const a = el.getBoundingClientRect(), b = boca.current!.getBoundingClientRect(), d = new DOMMatrix(getComputedStyle(el).transform)
    const x = d.e + b.x + b.width / 2 - a.x - a.width / 2, y = d.f + b.y + b.height / 2 - a.y - a.height / 2
    if (animar) await el.animate([{ transform: `translate(${d.e}px, ${d.f}px)` }, { transform: `translate(${x}px, ${y}px) scale(0.1)`, opacity: 0.4 }], { duration: 260, easing: 'ease-in' }).finished.catch(() => {})
    el.style.transform = ''
    ;[0, 110, 220].forEach((ms) => setTimeout(() => clique(true, 10), ms))
    aoGanhar(COMIDAS[c][1])
    reagir('feliz', GOSTOU[Math.floor(Math.random() * GOSTOU.length)])
  }
  const volta = (el: HTMLElement) => {
    const de = el.style.transform
    el.style.transform = ''
    if (de && animar) el.animate([{ transform: de }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(0.3, 1.4, 0.5, 1)' })
  }
  const soltar = (c: Comida, e: PointerEvent<HTMLElement>) => {
    const p = pego.current, r = boca.current!.getBoundingClientRect()
    if (!p?.andou) return
    if (e.clientX > r.x && e.clientX < r.right && e.clientY > r.y && e.clientY < r.bottom + 24) void dar(c, e.currentTarget)
    else volta(e.currentTarget)
  }
  const dias = diasJuntos(bicho, bicho.em)
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-[calc(var(--w)*0.022)] pt-[9%] pb-[11%]" data-cuidar>
      <button ref={boca} aria-label="Fazer carinho" onClick={() => { aoGanhar({ alegria: 2 }); reagir('mimado', 'Hmm... aí mesmo') }} className="rounded-full focus-visible:outline-white">
        <Olhos estado={humor === 'inativo' && pedido(bicho) ? 'triste' : humor} animar={animar} className="h-[calc(var(--w)*0.26)] w-auto" />
      </button>
      <p role="status" className="min-h-6 font-semibold">{frase || pedido(bicho) || (dias === 1 ? 'Nosso primeiro dia' : `Juntos há ${dias} dias`)}</p>
      <dl className="grid w-[62%] gap-1.5">
        {MEDIDAS.map(([k, nome, Icone]) => (
          <div key={k} className="grid grid-cols-[1.25rem_1fr] items-center gap-2">
            <dt><Icone size={17} aria-hidden /><span className="sr-only">{nome}</span></dt>
            <dd className="h-2.5 overflow-hidden rounded-full bg-white/15" role="meter" aria-label={nome} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(bicho[k])}>
              <span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${bicho[k]}%`, background: bicho[k] < 25 ? '#f2304c' : 'var(--color-chama)' }} />
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-1 flex gap-[calc(var(--w)*0.012)]">
        {(Object.keys(COMIDAS) as Comida[]).map((c) => {
          const Icone = ICONES[c]
          return (
            <button key={c} aria-label={`Dar ${COMIDAS[c][0].toLowerCase()}`} title={COMIDAS[c][0]} data-comida={c}
              className="relative z-10 grid size-11 cursor-grab touch-none place-items-center rounded-full bg-white/12 hover:bg-white/20 focus-visible:outline-white active:z-20 active:cursor-grabbing"
              onPointerDown={(e) => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); pego.current = { x: e.clientX, y: e.clientY, andou: false } }}
              onPointerMove={(e) => {
                const p = pego.current
                if (!p || !e.currentTarget.hasPointerCapture(e.pointerId)) return
                const x = e.clientX - p.x, y = e.clientY - p.y
                if (Math.hypot(x, y) > 8) p.andou = true
                if (p.andou) e.currentTarget.style.transform = `translate(${x}px, ${y}px)`
              }}
              onPointerUp={(e) => soltar(c, e)} onPointerCancel={(e) => volta(e.currentTarget)}
              onClick={(e) => { const andou = pego.current?.andou; pego.current = null; if (!andou) void dar(c, e.currentTarget) }}>
              <Icone size={23} strokeWidth={1.9} />
            </button>
          )
        })}
        <button aria-label="Colocar para dormir" title="Soneca: recupera energia" className="grid size-11 place-items-center rounded-full bg-chama text-black focus-visible:outline-white" onClick={aoDormir}><Moon size={22} /></button>
      </div>
    </div>
  )
}

export function TelaCenario({ cenario, aoCenario, animar }: { cenario: NomeCenario; aoCenario(c: NomeCenario): void; animar: boolean }) {
  return (
    <div className="absolute inset-0 isolate grid place-content-center justify-items-center gap-[calc(var(--w)*0.03)]">
      <Cenario nome={cenario} ativo animar={animar} />
      <Olhos estado="inativo" animar={animar} className="h-[calc(var(--w)*0.3)] w-auto" />
      <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Cenário">
        {NOMES_CENARIOS.map((c) => (
          <button key={c} aria-pressed={c === cenario} onClick={() => aoCenario(c)}
            className="min-h-11 rounded-full bg-black/60 px-2 text-[0.8125rem] font-semibold ring-1 ring-white/35 transition active:scale-95 focus-visible:outline-white aria-pressed:bg-white aria-pressed:text-black">{CENARIOS[c]}</button>
        ))}
      </div>
    </div>
  )
}

const FAIXAS = 15
/** Ouve a música do ambiente e dança. A análise é toda aqui no aparelho: nada é gravado nem enviado. */
export function TelaDancar({ animar, aoDancar }: { animar: boolean; aoDancar(): void }) {
  const [fase, setFase] = useState<'parado' | 'abrindo' | 'ouvindo'>('parado')
  const [erro, setErro] = useState('')
  const [bpm, setBpm] = useState<number | null>(null)
  const [animado, setAnimado] = useState(false)
  const corpo = useRef<HTMLDivElement>(null)
  const barras = useRef<HTMLDivElement>(null)
  const vivo = useRef(true)
  const fim = useRef<(() => void) | undefined>(undefined)
  const dancou = useRef(aoDancar)
  dancou.current = aoDancar
  const parar = () => { fim.current?.(); fim.current = undefined; if (vivo.current) { setFase('parado'); setBpm(null); setAnimado(false) } }
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; fim.current?.(); fim.current = undefined } }, [])
  const comecar = async () => {
    setErro('')
    if (!navigator.mediaDevices?.getUserMedia) return setErro('Este navegador não deixa ouvir aqui.')
    setFase('abrindo')
    // Criado já no toque: o iPhone só libera o áudio assim.
    const audio = new AudioContext()
    try {
      const fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      const fechar = () => { fluxo.getTracks().forEach((t) => t.stop()); void audio.close() }
      if (!vivo.current) return fechar()
      await audio.resume()
      const medidor = audio.createAnalyser()
      medidor.fftSize = 1024
      medidor.smoothingTimeConstant = 0.35
      audio.createMediaStreamSource(fluxo).connect(medidor)
      const dados = new Uint8Array(medidor.frequencyBinCount), batida = new Batida(), hz = audio.sampleRate / 1024
      const graves = [Math.max(1, Math.round(45 / hz)), Math.max(3, Math.round(170 / hz))]
      let quadro = 0, antes = performance.now(), lado = 1, n = 0, ultima = -1e9, x = 0, vx = 0, y = 0, vy = 0, mexendo = false
      const passo = (agora: number) => {
        quadro = requestAnimationFrame(passo)
        const dt = Math.min(0.04, (agora - antes) / 1000)
        antes = agora
        medidor.getByteFrequencyData(dados)
        let g = 0
        for (let i = graves[0]; i <= graves[1]; i++) g += dados[i]
        if (batida.empurrar(g / (graves[1] - graves[0] + 1) / 255, agora)) {
          n++; lado = -lado; vy -= 9; ultima = agora
          if (n % 4 === 0) setBpm(batida.bpm())
          if (n === 8) dancou.current()
        }
        const agita = agora - ultima < 1600
        if (agita !== mexendo) { mexendo = agita; setAnimado(agita); if (!agita) setBpm(null) }
        vx += (((agita ? lado : 0) - x) * 130 - vx * 14) * dt; x += vx * dt
        vy += (-y * 190 - vy * 13) * dt; y += vy * dt
        if (animar && corpo.current) corpo.current.style.transform = `translate(${(x * 7).toFixed(2)}%, ${(y * 26).toFixed(2)}%) rotate(${(x * 11).toFixed(2)}deg) scale(${(1 - y * 0.12).toFixed(3)}, ${(1 + y * 0.18).toFixed(3)})`
        const b = barras.current?.children
        if (b) for (let i = 0; i < b.length; i++) {
          // Do grave ao agudo, em passos iguais de altura musical.
          const k = Math.min(dados.length - 1, Math.max(1, Math.round((60 * 2 ** (i * 0.47)) / hz)))
          ;(b[i] as HTMLElement).style.transform = `scaleY(${(0.06 + (dados[k] / 255) * 0.94).toFixed(3)})`
        }
      }
      quadro = requestAnimationFrame(passo)
      fluxo.getTracks()[0].onended = parar
      fim.current = () => { cancelAnimationFrame(quadro); fechar(); if (corpo.current) corpo.current.style.transform = '' }
      setFase('ouvindo')
    } catch (e) {
      void audio.close()
      if (!vivo.current) return
      setFase('parado')
      setErro((e as Error).name === 'NotAllowedError' ? 'Preciso do microfone para ouvir a música.' : 'Não consegui abrir o microfone.')
    }
  }
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-[calc(var(--w)*0.03)] pt-[8%] pb-[12%]" data-dancar={fase} data-batendo={animado || undefined}>
      <div ref={corpo}><Olhos estado={animado ? 'feliz' : fase === 'ouvindo' ? 'curioso' : 'inativo'} animar={animar} className="h-[calc(var(--w)*0.34)] w-auto" /></div>
      <div ref={barras} aria-hidden className="flex h-[calc(var(--w)*0.1)] w-[58%] items-end gap-1">{Array.from({ length: FAIXAS }, (_, i) => <i key={i} className="h-full flex-1 origin-bottom rounded-sm bg-chama" style={{ transform: 'scaleY(0.06)' }} />)}</div>
      <p role="status" className="max-w-[70%] text-center font-semibold">{erro || (fase === 'ouvindo' ? (animado ? (bpm ? `Cerca de ${bpm} batidas por minuto` : 'Achei o ritmo!') : 'Põe uma música perto de mim') : 'Bora dançar?')}</p>
      {fase === 'ouvindo'
        ? <button className="botao bg-white/15" onClick={parar}><Heart size={17} />Chega por hoje</button>
        : <><button className="botao bg-laranja text-noite" disabled={fase === 'abrindo'} onClick={() => void comecar()}>Ouvir a música</button><p className="text-xs text-white/70">O som não é gravado nem enviado.</p></>}
    </div>
  )
}
