'use client'

import { useEffect, useId, useRef, type RefObject } from 'react'
import type { EstadoOlhos } from '@/lib/tipos'
import { BRANCO, CONTORNO, COR, PUPILA_DIR, PUPILA_ESQ } from './desenho'

// O desenho nunca muda: só movemos as pupilas, fechamos as pálpebras (na cor do próprio contorno)
// e mexemos de leve no conjunto. (0,0) é exatamente a pose da imagem original.

type Vetor = { x: number; y: number }

const ALVO: Record<EstadoOlhos, Vetor> = {
  inativo: { x: 0, y: 0 },
  ouvindo: { x: -0.32, y: 0.34 },
  pensando: { x: 0.25, y: -1 },
  respondendo: { x: -0.2, y: 0.22 },
  feliz: { x: -0.1, y: -0.35 },
  surpreso: { x: -0.32, y: 0.3 },
  tonto: { x: 0, y: 0 },
  bravo: { x: -0.32, y: 0.3 },
  mimado: { x: 0, y: -0.2 },
  dormindo: { x: 0, y: 0.5 },
  processando: { x: 0, y: 0.55 },
  erro: { x: -0.15, y: 0.85 },
  triste: { x: -0.2, y: 0.7 },
  curioso: { x: -0.42, y: -0.25 },
}
/** Quanto a pálpebra fica fechada em cada estado, fora as piscadas. */
const FECHO: Partial<Record<EstadoOlhos, number>> = { bravo: 0.42, mimado: 1, dormindo: 1, erro: 0.34, triste: 0.36 }
/** Risco dos olhos fechados: arco para cima no carinho, para baixo no sono. */
const RISCO: Partial<Record<EstadoOlhos, string>> = {
  mimado: 'M392 715Q452 610 520 700M598 742Q664 640 722 730',
  dormindo: 'M390 690Q462 775 524 705M598 720Q668 802 724 735',
}
export interface Piscadela { lado: 'esq' | 'dir'; em: number }

/** Direção do olhar (-1 a 1) → deslocamento de cada pupila, sem passar da borda do olho. */
function deslocar(g: Vetor) {
  const y = g.y < 0 ? g.y * 34 : g.y * 120
  return {
    esq: { x: g.x < 0 ? g.x * 72 : g.x * 6, y },
    dir: { x: g.x < 0 ? g.x * 30 : g.x * 26, y: y * 0.92 },
  }
}

interface Props {
  estado: EstadoOlhos
  animar: boolean
  /** Volume do microfone ou da fala (0 a 1), lido a cada quadro. */
  nivel?: RefObject<number>
  /** Piscadela de um olho só, no instante "em" (performance.now). */
  piscadela?: RefObject<Piscadela | null>
  /** Quem usa controla a pálpebra (0 a 1); ele encara e não pisca sozinho. */
  palpebra?: RefObject<number>
  className?: string
}

export function Olhos({ estado, animar, nivel, piscadela, palpebra, className }: Props) {
  const recorte = useId()
  const conjunto = useRef<SVGGElement>(null)
  const esq = useRef<SVGGElement>(null)
  const dir = useRef<SVGGElement>(null)
  const cima = useRef<SVGPathElement>(null)
  const soEsq = useRef<SVGPathElement>(null)
  const soDir = useRef<SVGPathElement>(null)
  const risco = useRef<SVGPathElement>(null)
  const emenda = useRef<SVGPathElement>(null)
  const baixo = useRef<SVGGElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const estadoRef = useRef(estado)
  const mudouEm = useRef(0)

  useEffect(() => {
    estadoRef.current = estado
    mudouEm.current = performance.now()
  }, [estado])

  useEffect(() => {
    const reduzido = matchMedia('(prefers-reduced-motion: reduce)')
    const ponteiro = { x: 0, y: 0, em: -1e9 }
    const mover = (e: PointerEvent) => {
      const r = svg.current!.getBoundingClientRect()
      ponteiro.x = Math.max(-1, Math.min(1, (e.clientX - r.x - r.width / 2) / (innerWidth * 0.4)))
      ponteiro.y = Math.max(-1, Math.min(1, (e.clientY - r.y - r.height / 2) / (innerHeight * 0.5)))
      ponteiro.em = performance.now()
    }
    // Enquanto a pessoa digita, os olhos acompanham o texto.
    const digitar = (e: Event) => {
      const n = (e.target as HTMLTextAreaElement).value?.length ?? 0
      Object.assign(ponteiro, { x: ((n % 44) / 44) * 1.5 - 0.75, y: 0.8, em: performance.now() })
    }
    addEventListener('input', digitar)
    addEventListener('pointermove', mover, { passive: true })
    addEventListener('pointerdown', mover, { passive: true })

    const olhar = { x: 0, y: 0, vx: 0, vy: 0 }
    let escala = 1, vEscala = 0, pupila = 1, desconfia = 0, sorriso = 0, volume = 0, fecho = 0
    let piscaEm = performance.now() + 1800, piscaInicio = -1e9
    let passeio: Vetor = { x: 0, y: 0 }, passeioAte = 0
    let antes = performance.now(), quadro = 0

    const riscar = (o: string) => { risco.current?.setAttribute('opacity', o); emenda.current?.setAttribute('opacity', o) }
    const desenhar = (fecha: number, y: number, giro: number) => {
      const d = deslocar(olhar)
      const p = (v: Vetor, cx: number, cy: number) =>
        `translate(${v.x.toFixed(2)} ${v.y.toFixed(2)}) translate(${cx} ${cy}) scale(${pupila.toFixed(3)}) translate(${-cx} ${-cy})`
      esq.current?.setAttribute('transform', p(d.esq, 477, 610))
      dir.current?.setAttribute('transform', p(d.dir, 653, 639))
      cima.current?.setAttribute('transform', `translate(0 ${(fecha * 500).toFixed(1)})`)
      baixo.current?.setAttribute('transform', `translate(0 ${((1 - sorriso) * 190).toFixed(1)})`)
      const sy = escala * (1 - fecha * 0.05) * (1 + (escala - 1) * 0.5)
      conjunto.current?.setAttribute(
        'transform',
        `translate(539 ${675 + y}) rotate(${giro.toFixed(2)}) scale(${(escala * (1 + fecha * 0.02)).toFixed(4)} ${sy.toFixed(4)}) translate(-539 -675)`,
      )
    }

    const passo = (agora: number) => {
      quadro = requestAnimationFrame(passo)
      const dt = Math.min(0.05, (agora - antes) / 1000)
      antes = agora
      const e = estadoRef.current
      const t = (agora - mudouEm.current) / 1000
      const parado = !animar || reduzido.matches
      const alvo = { ...ALVO[e] }

      if (parado) {
        // Sem animação, o estado ainda aparece na direção do olhar.
        Object.assign(olhar, alvo, { vx: 0, vy: 0 })
        escala = 1; pupila = 1; soEsq.current?.setAttribute('transform', 'translate(0 0)'); soDir.current?.setAttribute('transform', `translate(0 ${e === 'curioso' ? 190 : 0})`); sorriso = e === 'feliz' ? 0.8 : 0
        riscar(RISCO[e] ? '1' : '0')
        return desenhar(palpebra?.current ?? FECHO[e] ?? 0, 0, 0)
      }

      if (e === 'inativo') {
        if (agora - ponteiro.em < 2500) Object.assign(alvo, { x: ponteiro.x, y: ponteiro.y })
        else if (!palpebra) {
          if (agora > passeioAte) {
            // Olhadas para os lados, voltando sempre à pose original.
            passeio = Math.random() < 0.5 ? { x: 0, y: 0 } : { x: Math.random() * 2 - 1, y: Math.random() * 1.1 - 0.5 }
            passeioAte = agora + 1200 + Math.random() * 2600
          }
          Object.assign(alvo, passeio)
        }
      } else if (e === 'pensando') {
        alvo.x += Math.sin(t * 1.5) * 0.75
      } else if (e === 'processando') {
        // Lendo linhas: desliza devagar e volta rápido.
        const f = (t * 0.75) % 1
        alvo.x = (f < 0.8 ? f / 0.8 : (1 - f) / 0.2) * 1.8 - 0.95
      } else if (e === 'erro') {
        alvo.x += Math.sin(t * 9) * 0.5 * Math.max(0, 1 - t / 1.2)
      } else if (e === 'respondendo') {
        alvo.x += Math.sin(t * 2.1) * 0.28 + Math.sin(t * 5.3) * 0.07
        alvo.y += Math.sin(t * 2.9) * 0.14
      } else if (e === 'tonto') {
        const forca = Math.max(0, 1 - t / 2.8)
        alvo.x = Math.cos(t * 11) * forca - 0.1
        alvo.y = Math.sin(t * 11) * forca * 0.9 - 0.1
      } else if (e === 'bravo') {
        alvo.x += Math.sin(t * 30) * 0.18 * Math.max(0, 1 - t)
      } else if (e === 'mimado') {
        alvo.x += Math.sin(t * 2.2) * 0.4
      } else if (e === 'triste') {
        alvo.x += Math.sin(t * 0.9) * 0.22
      } else if (e === 'curioso') {
        alvo.x += Math.sin(t * 1.7) * 0.5
      } else if (e === 'surpreso' && t < 0.7) {
        alvo.x += Math.sin(t * 38) * 0.4 * (1 - t / 0.7)
      }

      const rigidez = e === 'surpreso' || e === 'tonto' ? 420 : e === 'inativo' ? 90 : 150
      const atrito = 2 * Math.sqrt(rigidez) * 0.82
      olhar.vx += ((alvo.x - olhar.x) * rigidez - olhar.vx * atrito) * dt
      olhar.vy += ((alvo.y - olhar.y) * rigidez - olhar.vy * atrito) * dt
      olhar.x += olhar.vx * dt
      olhar.y += olhar.vy * dt

      volume += ((nivel?.current ?? 0) - volume) * Math.min(1, dt * 14)
      const comSom = e === 'ouvindo' || e === 'respondendo' ? volume : 0
      const escalaAlvo = (e === 'surpreso' ? 1.09 : e === 'triste' ? 0.95 : e === 'curioso' ? 1.03 : e === 'ouvindo' ? 1.035 : e === 'dormindo' ? 0.97 + Math.sin(t * 1.5) * 0.025 : 1) + comSom * 0.1
      vEscala += ((escalaAlvo - escala) * 260 - vEscala * 17) * dt
      escala += vEscala * dt
      pupila += ((e === 'surpreso' ? 0.8 : e === 'ouvindo' ? 1.06 : e === 'curioso' ? 1.1 : e === 'triste' ? 1.04 : 1) - pupila) * Math.min(1, dt * 12)
      sorriso += ((e === 'feliz' ? 1 : 0) - sorriso) * Math.min(1, dt * 10)

      fecho += ((FECHO[e] ?? 0) - fecho) * Math.min(1, dt * (e === 'dormindo' ? 2.2 : 14))
      if (!palpebra && agora > piscaEm && e !== 'surpreso') {
        piscaInicio = agora
        // Às vezes pisca duas vezes seguidas, como gente. Ouvindo, pisca menos.
        piscaEm = agora + (Math.random() < 0.18 ? 260 : (e === 'ouvindo' ? 4500 : 2400) + Math.random() * 3600)
      }
      const b = (agora - piscaInicio) / 190
      const piscando = b < 1 ? Math.sin(Math.PI * Math.min(1, Math.max(0, b))) ** 0.7 : 0
      const fecha = palpebra?.current ?? Math.max(piscando, fecho)
      riscar(RISCO[e] ? Math.max(0, fecho * 5 - 4).toFixed(2) : '0')
      const w = piscadela?.current
      const q = w ? (agora - w.em) / 420 : 1
      const so = q >= 0 && q < 1 ? Math.min(1, Math.sin(Math.PI * q) * 1.5) : 0
      soEsq.current?.setAttribute('transform', `translate(0 ${w?.lado === 'esq' ? so * 500 : 0})`)
      // Curioso: um olho meio fechado e a cabeça de lado.
      desconfia += ((e === 'curioso' ? 0.38 : 0) - desconfia) * Math.min(1, dt * 9)
      soDir.current?.setAttribute('transform', `translate(0 ${Math.max(w?.lado === 'dir' ? so : 0, desconfia) * 500})`)

      const pulo = e === 'feliz' ? -Math.abs(Math.sin(t * 7)) * 26 * Math.max(0.25, 1 - t / 2.2) : e === 'bravo' ? 0 : Math.sin(agora / 1300) * 3
      // Falando, balança como quem conversa; parado, só respira.
      const giro = e === 'feliz' ? Math.sin(t * 7) * 2.6 * Math.max(0.2, 1 - t / 2.2) : e === 'tonto' ? Math.sin(t * 6) * 7 * Math.max(0, 1 - t / 2.8) : e === 'bravo' ? Math.sin(t * 34) * 3 * Math.max(0, 1 - t / 0.7) : e === 'curioso' ? 7 * Math.min(1, t * 4) + Math.sin(t * 1.7) * 1.5 : e === 'triste' ? -3 * Math.min(1, t * 2) : e === 'erro' ? -4 * Math.min(1, t * 5) : e === 'mimado' ? Math.sin(t * 2.2) * 5 : e === 'respondendo' ? Math.sin(t * 2.4) * 2.2 : Math.sin(agora / 1900) * 0.7
      desenhar(fecha, pulo, giro)
    }
    quadro = requestAnimationFrame(passo)
    return () => {
      cancelAnimationFrame(quadro)
      removeEventListener('input', digitar)
      removeEventListener('pointermove', mover)
      removeEventListener('pointerdown', mover)
    }
  }, [animar, nivel, piscadela, palpebra])

  return (
    <svg ref={svg} viewBox="255 380 568 585" className={className} role="img" aria-label={`OVI: ${estado}`} data-estado={estado} overflow="visible">
      <defs>
        <clipPath id={recorte}><path d={BRANCO} /></clipPath>
        <clipPath id={`${recorte}e`}><path d="M0 0H590L545 1300H0Z" /></clipPath>
        <clipPath id={`${recorte}d`}><path d="M590 0H1100V1300H545Z" /></clipPath>
      </defs>
      <g ref={conjunto}>
        <path d={CONTORNO} fill={COR.laranja} />
        <path d={BRANCO} fill={COR.branco} />
        <g clipPath={`url(#${recorte})`}>
          <g ref={esq} data-pupila="esq"><path d={PUPILA_ESQ} fill={COR.preto} /></g>
          <g ref={dir} data-pupila="dir"><path d={PUPILA_DIR} fill={COR.preto} /></g>
          <path ref={cima} d="M280 -100H800V400Q540 470 280 400Z" fill={COR.laranja} data-palpebra="cima" />
          <g clipPath={`url(#${recorte}e)`}><path ref={soEsq} d="M280 -100H800V400Q540 470 280 400Z" fill={COR.laranja} /></g>
          <g clipPath={`url(#${recorte}d)`}><path ref={soDir} d="M280 -100H800V400Q540 470 280 400Z" fill={COR.laranja} /></g>
          <path ref={risco} d={RISCO[estado] ?? ''} opacity={0} fill="none" stroke={COR.preto} strokeWidth={20} strokeLinecap="round" />
          <g ref={baixo} transform="translate(0 190)">
            <ellipse cx="462" cy="905" rx="150" ry="130" fill={COR.laranja} transform="rotate(8 462 905)" />
            <ellipse cx="668" cy="925" rx="140" ry="130" fill={COR.laranja} transform="rotate(8 668 925)" />
          </g>
        </g>
        <path ref={emenda} d={BRANCO} opacity={0} fill="none" stroke={COR.laranja} strokeWidth={4} />
      </g>
    </svg>
  )
}
