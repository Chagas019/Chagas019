'use client'

import { CloudRain, FlameKindling, ImageUp, Pause, Play, RotateCcw, SwitchCamera, Waves, Wind, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { alternarSom, nivelDosSons, sonsTocando, type Som } from '@/ganchos/sons'
import { relogio, type Foco } from '@/ganchos/useFoco'
import { Olhos } from './Olhos'

/** Câmera de verdade: a foto vai anexada à próxima mensagem. */
export function Camera({ aoFotografar }: { aoFotografar(foto: string): void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [frontal, setFrontal] = useState(false)
  const [erro, setErro] = useState('')
  const [pronta, setPronta] = useState(false)

  useEffect(() => {
    let fluxo: MediaStream | undefined, saiu = false
    setPronta(false)
    setErro('')
    const abrir = navigator.mediaDevices?.getUserMedia({ video: { facingMode: frontal ? 'user' : 'environment', width: { ideal: 1280 } } })
    if (!abrir) setErro('A câmera só funciona em endereço seguro (HTTPS). Dá para enviar uma foto pronta.')
    abrir?.then((f) => {
      fluxo = f
      if (saiu) return f.getTracks().forEach((t) => t.stop())
      video.current!.srcObject = f
      return video.current!.play().then(() => setPronta(true))
    }).catch((e: Error) => {
      if (saiu) return
      setErro(e.name === 'NotAllowedError' ? 'Sem permissão para a câmera. Libere no navegador ou envie uma foto pronta.' : 'Não achei uma câmera aqui. Dá para enviar uma foto pronta.')
    })
    return () => { saiu = true; fluxo?.getTracks().forEach((t) => t.stop()) }
  }, [frontal])

  const reduzir = (fonte: CanvasImageSource, w: number, h: number) => {
    const k = Math.min(1, 1280 / Math.max(w, h))
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) })
    c.getContext('2d')!.drawImage(fonte, 0, 0, c.width, c.height)
    aoFotografar(c.toDataURL('image/jpeg', 0.82))
  }
  return (
    <div className="absolute inset-0 grid place-items-center bg-[#0f0603]">
      <video ref={video} playsInline muted className={`absolute inset-0 size-full object-cover transition-opacity ${pronta ? '' : 'opacity-0'} ${frontal ? '-scale-x-100' : ''}`} />
      {erro && <p role="alert" className="relative max-w-[68%] pb-16 text-center">{erro}</p>}
      <div className="absolute inset-x-0 bottom-12 flex items-center justify-center gap-5">
        <label className="icone bg-black/50 text-white hover:bg-black/70" title="Enviar uma foto">
          <ImageUp size={21} />
          <input type="file" accept="image/*" className="sr-only" aria-label="Enviar uma foto" onChange={async (e) => {
            const f = e.target.files?.[0]
            if (!f) return
            try { const b = await createImageBitmap(f); reduzir(b, b.width, b.height) } catch { setErro('Não consegui abrir essa imagem. Tente JPG ou PNG.') }
          }} />
        </label>
        <button className="size-16 rounded-full border-4 border-white bg-chama transition active:scale-90 disabled:opacity-30" disabled={!pronta} aria-label="Tirar foto" title="Tirar foto"
          onClick={() => reduzir(video.current!, video.current!.videoWidth, video.current!.videoHeight)} />
        <button className="icone bg-black/50 text-white hover:bg-black/70" aria-label="Trocar de câmera" title="Trocar de câmera" onClick={() => setFrontal((f) => !f)}><SwitchCamera size={21} /></button>
      </div>
    </div>
  )
}

const VOLTA = 2 * Math.PI * 82

/** Foco: gire o anel para escolher os minutos. */
export function TelaFoco({ foco }: { foco: Foco }) {
  const svg = useRef<SVGSVGElement>(null)
  const girando = useRef(false)
  const parado = !foco.rodando && foco.resta === foco.minutos * 60
  const fracao = parado ? foco.minutos / 60 : foco.resta / 3600
  const angulo = (e: PointerEvent) => {
    const r = svg.current!.getBoundingClientRect()
    const a = Math.atan2(e.clientX - r.x - r.width / 2, -(e.clientY - r.y - r.height / 2)) / (2 * Math.PI)
    const m = Math.round(((a + 1) % 1) * 60) || 60
    // Não deixa pular de 60 para 1 quando o dedo passa do topo.
    if (Math.abs(m - foco.minutos) > 30) foco.ajustar(foco.minutos > 30 ? 60 : 1)
    else foco.ajustar(m)
  }
  return (
    <div className="absolute inset-[9%]">
      <svg ref={svg} viewBox="-100 -100 200 200" className={`absolute inset-0 size-full touch-none ${parado ? 'cursor-grab' : ''}`} role="slider" tabIndex={parado ? 0 : -1}
        aria-label="Minutos de foco" aria-valuemin={1} aria-valuemax={60} aria-valuenow={foco.minutos} aria-disabled={!parado}
        onMouseDown={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          const d = ({ ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 } as Record<string, number>)[e.key]
          if (d && parado) { e.preventDefault(); foco.ajustar(Math.max(1, Math.min(60, foco.minutos + d))) }
        }}
        onPointerDown={(e) => { if (parado) { girando.current = true; e.currentTarget.setPointerCapture(e.pointerId) } }}
        onPointerMove={(e) => { if (girando.current) angulo(e) }}
        onPointerUp={() => { girando.current = false }} onPointerCancel={() => { girando.current = false }}>
        <circle r="98" fill="transparent" />
        {Array.from({ length: 60 }, (_, i) => <line key={i} y1={i % 5 ? -95 : -92} y2="-97" stroke="#fff" strokeWidth={i % 5 ? 0.8 : 1.6} opacity={i % 5 ? 0.35 : 0.8} transform={`rotate(${i * 6})`} />)}
        <circle r="82" fill="none" stroke="#2b170d" strokeWidth="13" />
        <circle r="82" fill="none" stroke="var(--color-chama)" strokeWidth="13" strokeLinecap="round" strokeDasharray={`${VOLTA * fracao} ${VOLTA}`} transform="rotate(-90)" />
        {parado && <circle r="9" cy="-82" fill="#fff" transform={`rotate(${foco.minutos * 6})`} />}
      </svg>
      <div className="pointer-events-none absolute inset-0 grid place-content-center justify-items-center gap-2">
        <span role="timer" className="text-5xl font-medium tabular-nums">{relogio(Math.ceil(foco.resta))}</span>
        <span className="text-sm text-white/70">{foco.rodando ? 'Foco total' : parado ? 'Gire o anel' : 'Pausado'}</span>
        <div className="pointer-events-auto flex gap-2">
          <button className="icone bg-chama text-black hover:bg-chama" aria-label={foco.rodando ? 'Pausar foco' : 'Começar foco'} title={foco.rodando ? 'Pausar' : 'Começar'} onClick={foco.alternar}>{foco.rodando ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}</button>
          {!parado && <button className="icone bg-white/15 hover:bg-white/25" aria-label="Zerar foco" title="Zerar" onClick={foco.zerar}><RotateCcw size={19} /></button>}
        </div>
      </div>
    </div>
  )
}

const SONS: [Som, string, LucideIcon][] = [['chuva', 'Chuva', CloudRain], ['mar', 'Mar', Waves], ['fogueira', 'Fogueira', FlameKindling], ['vento', 'Vento', Wind]]

/** Dá para misturar; continua tocando quando a pessoa volta aos olhos. */
export function TelaSons() {
  const [ligados, setLigados] = useState<Som[]>(sonsTocando)
  const grade = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const t = setInterval(() => {
      const n = nivelDosSons()
      grade.current?.style.setProperty('--nivel', String(Math.min(1, n * 1.6)))
      grade.current?.setAttribute('data-nivel', n.toFixed(3))
    }, 90)
    return () => clearInterval(t)
  }, [])
  return (
    <div ref={grade} className="absolute inset-[13%] bottom-[16%] grid grid-cols-2 gap-3" style={{ '--nivel': 0 } as CSSProperties} data-nivel="0">
      {SONS.map(([id, nome, Icone]) => {
        const on = ligados.includes(id)
        return (
          <button key={id} aria-pressed={on} onClick={() => setLigados(alternarSom(id))}
            className={`som grid place-content-center justify-items-center gap-1.5 rounded-[2rem] font-semibold ${on ? 'bg-chama text-black' : 'bg-[#24130c] text-white hover:bg-[#38200f]'}`}>
            <Icone size={32} strokeWidth={1.8} />{nome}
          </button>
        )
      })}
    </div>
  )
}

const FASES = [['Inspire', 4, 1], ['Segure', 4, 1], ['Solte', 6, 0.55]] as const

/** Respiração 4-4-6, com os olhos inflando e murchando junto. */
export function TelaRespirar({ animar }: { animar: boolean }) {
  const [fase, setFase] = useState(-1)
  useEffect(() => {
    const t = setTimeout(() => setFase((f) => f + 1), fase < 0 ? 900 : FASES[fase % 3][1] * 1000)
    return () => clearTimeout(t)
  }, [fase])
  const [nome, segundos, escala] = fase < 0 ? (['Prepare-se', 0.9, 0.55] as const) : FASES[fase % 3]
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="absolute aspect-square w-[78%] rounded-full bg-[radial-gradient(circle,#ff6a2600_40%,#ff6a268c)] transition-transform ease-in-out" style={{ transform: `scale(${escala})`, transitionDuration: `${segundos}s` }} />
      <div className="grid h-[44%] place-items-center transition-transform ease-in-out" style={{ transform: `scale(${0.55 + escala * 0.45})`, transitionDuration: `${segundos}s` }}>
        <Olhos estado="inativo" animar={animar} className="h-full w-auto" />
      </div>
      <p role="status" className="absolute bottom-[13%] text-xl font-semibold">{nome}</p>
      {fase >= 3 && <p className="absolute top-[13%] text-sm text-white/70">{Math.floor(fase / 3)} {fase < 6 ? 'ciclo' : 'ciclos'}</p>}
    </div>
  )
}

const RESPOSTAS = [
  'Sim, e já vai tarde', 'Pode ir sem medo', 'Meus dois olhos viram que sim', 'Com certeza!', 'Tudo indica que sim', 'Vai com tudo', 'Hoje, sim',
  'Pergunta depois do café', 'Pisquei bem na hora, tenta de novo', 'Vi algo, mas está embaçado', 'Depende: você quer mesmo?', 'Dorme e pergunta amanhã',
  'Melhor não', 'Nem de olhos fechados', 'Vi e fingi que não vi', 'Não conta com isso', 'Olha... não', 'Só se for escondido',
]

/** Parte de trás: a cada virada, um palpite novo. */
export function Costas({ virado, aoVirar }: { virado: boolean; aoVirar(): void }) {
  const [resposta, setResposta] = useState('')
  const ultima = useRef(-1)
  const sortear = () => {
    let n = ultima.current
    while (n === ultima.current) n = Math.floor(Math.random() * RESPOSTAS.length)
    ultima.current = n
    setResposta('')
    return setTimeout(() => setResposta(RESPOSTAS[n]), 650)
  }
  useEffect(() => {
    if (!virado) return
    const t = sortear()
    return () => clearTimeout(t)
  }, [virado])
  return (
    <div className="costas" inert={!virado}>
      <p className="font-titulo text-lg font-bold tracking-wide text-white/80">Pense numa pergunta</p>
      <button className="visor" aria-label="Outro palpite" title="Outro palpite" onClick={sortear}>
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden><path d="M50 87Q46 87 43 82L11 27Q7 18 17 17H83Q93 18 89 27L57 82Q54 87 50 87Z" fill="var(--color-ferrugem)" className={resposta ? 'surge' : 'opacity-0'} /></svg>
        <span role="status" key={resposta} className={`relative -mt-[22%] block w-[52%] text-center text-[calc(var(--w)*0.037)] leading-tight font-bold ${resposta ? 'surge' : ''}`}>{resposta}</span>
      </button>
      <button className="botao bg-white/10 text-white hover:bg-white/20" onClick={aoVirar}>Virar de frente</button>
    </div>
  )
}
