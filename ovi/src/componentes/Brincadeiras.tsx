'use client'

import { Dices, Eraser, Sparkles } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { calarNota, NOTAS, tocarNota } from '@/ganchos/sons'
import { pedirMovimento, useSacudir } from '@/ganchos/useSacudir'
import { Olhos } from './Olhos'

const vibrar = (p: number | number[]) => { try { navigator.vibrate?.(p) } catch { /* sem vibração */ } }

/** Quem pisca primeiro: ele engana com meias piscadas; toque só quando fechar de vez. */
export function TelaEncarar({ animar }: { animar: boolean }) {
  const [fase, setFase] = useState<'pronto' | 'valendo' | 'ganhou' | 'perdeu'>('pronto')
  const [frase, setFrase] = useState('Não pisque')
  const [recorde, setRecorde] = useState(0)
  const palpebra = useRef(0)
  const piscouEm = useRef(0)
  const relogios = useRef<ReturnType<typeof setTimeout>[]>([])
  const limpar = () => { relogios.current.forEach(clearTimeout); relogios.current = []; palpebra.current = 0 }
  useEffect(() => { setRecorde(Number(localStorage.getItem('ovi:encarar')) || 0); return limpar }, [])

  const acabar = (f: 'ganhou' | 'perdeu', texto: string) => { limpar(); setFase(f); setFrase(texto); vibrar(f === 'ganhou' ? [30, 40, 30] : 120) }
  const comecar = () => {
    limpar()
    piscouEm.current = 0
    setFase('valendo')
    setFrase('Me encara...')
    const em = (ms: number, f: () => void) => relogios.current.push(setTimeout(f, ms))
    const pisca = 2600 + Math.random() * 4200
    for (let t = 900 + Math.random() * 900; t < pisca - 700; t += 900 + Math.random() * 1500) {
      em(t, () => { palpebra.current = 0.42 })
      em(t + 130, () => { palpebra.current = 0 })
    }
    em(pisca, () => { palpebra.current = 1; piscouEm.current = performance.now() })
    em(pisca + 260, () => { palpebra.current = 0 })
    em(pisca + 1000, () => acabar('perdeu', 'Pisquei e você nem viu!'))
  }
  const tocar = () => {
    if (fase !== 'valendo') return comecar()
    if (!piscouEm.current) return acabar('perdeu', 'Queimou! Eu nem pisquei.')
    const ms = Math.round(performance.now() - piscouEm.current)
    if (!recorde || ms < recorde) { setRecorde(ms); try { localStorage.setItem('ovi:encarar', String(ms)) } catch { /* sem armazenamento */ } }
    acabar('ganhou', `Me pegou em ${ms} ms!`)
  }
  return (
    <button className="absolute inset-0 grid grid-rows-[1fr_auto] justify-items-center px-[14%] pt-[15%] pb-[13%] focus-visible:outline-white" data-fase={fase} aria-label={fase === 'valendo' ? 'Pisquei!' : 'Jogar não pisque'}
      onPointerDown={tocar} onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); tocar() } }}>
      <span className="grid min-h-0 w-full place-items-center"><Olhos estado={fase === 'ganhou' ? 'surpreso' : fase === 'perdeu' ? 'feliz' : 'inativo'} animar={animar} palpebra={palpebra} className="h-[min(100%,calc(var(--w)*0.48))] w-auto" /></span>
      <span className="grid gap-0.5 pt-2 text-center">
        <span role="status" className="text-xl font-semibold">{frase}</span>
        <span className="text-sm text-white/70">{fase === 'valendo' ? 'Toque quando eu piscar de verdade' : recorde ? `Toque para jogar. Recorde: ${recorde} ms` : 'Toque para jogar'}</span>
      </span>
    </button>
  )
}

const TINTAS = [['Preto', '#17120e'], ['Laranja', '#fd4e19'], ['Azul', '#0a9dff']] as const

/** Lousa: o desenho vai como imagem para a IA adivinhar. */
export function TelaDesenhar({ aoDesenhar }: { aoDesenhar(imagem: string): void }) {
  const tela = useRef<HTMLCanvasElement>(null)
  const riscos = useRef(new Map<number, [number, number]>())
  const [cor, setCor] = useState<string>(TINTAS[0][1])
  const [vazia, setVazia] = useState(true)
  const limpar = useCallback(() => {
    const c = tela.current!
    c.width = c.clientWidth * 2
    c.height = c.clientHeight * 2
    const g = c.getContext('2d')!
    g.fillStyle = '#fff'
    g.fillRect(0, 0, c.width, c.height)
    setVazia(true)
  }, [])
  useEffect(limpar, [limpar])
  const ponto = (e: { clientX: number; clientY: number }): [number, number] => {
    const c = tela.current!, r = c.getBoundingClientRect()
    return [((e.clientX - r.x) / r.width) * c.width, ((e.clientY - r.y) / r.height) * c.height]
  }
  const riscar = (id: number, para: [number, number]) => {
    const de = riscos.current.get(id)
    if (!de) return
    const g = tela.current!.getContext('2d')!
    Object.assign(g, { strokeStyle: cor, lineWidth: tela.current!.width * 0.018, lineCap: 'round', lineJoin: 'round' })
    g.beginPath()
    g.moveTo(...de)
    g.lineTo(...para)
    g.stroke()
    riscos.current.set(id, para)
  }
  const soltar = (e: PointerEvent) => riscos.current.delete(e.pointerId)
  return (
    <div className="absolute inset-0 bg-white text-noite">
      <canvas ref={tela} className="absolute inset-0 size-full cursor-crosshair touch-none" aria-label="Lousa" data-vazia={vazia}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); const p = ponto(e); riscos.current.set(e.pointerId, p); riscar(e.pointerId, p); setVazia(false) }}
        onPointerMove={(e) => (e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]).forEach((x) => riscar(e.pointerId, ponto(x)))}
        onPointerUp={soltar} onPointerCancel={soltar} />
      {vazia && <p className="pointer-events-none absolute inset-x-0 top-[38%] px-[18%] text-center text-xl font-semibold text-[#6b5c4f]">Desenhe algo e eu tento adivinhar</p>}
      <div className="pointer-events-none absolute inset-x-0 bottom-11 flex items-center justify-center gap-1 *:pointer-events-auto">
        {TINTAS.map(([nome, c]) => (
          <button key={c} className="icone" aria-label={nome} title={nome} aria-pressed={cor === c} onClick={() => setCor(c)}>
            <i className="size-7 rounded-full" style={{ background: c, boxShadow: cor === c ? `0 0 0 3px #fff, 0 0 0 5.5px ${c}` : undefined }} />
          </button>
        ))}
        <button className="icone" aria-label="Apagar tudo" title="Apagar tudo" disabled={vazia} onClick={limpar}><Eraser size={21} /></button>
        <button className="botao bg-noite px-4 text-white" disabled={vazia} onClick={() => aoDesenhar(tela.current!.toDataURL('image/jpeg', 0.85))}><Sparkles size={17} />Adivinha</button>
      </div>
    </div>
  )
}

const LADOS: Record<number, string> = { 1: '', 6: 'rotateY(180deg)', 2: 'rotateY(90deg)', 5: 'rotateY(-90deg)', 3: 'rotateX(90deg)', 4: 'rotateX(-90deg)' }
const MOSTRAR: Record<number, [number, number]> = { 1: [0, 0], 6: [0, 180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] }
const PINTAS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }
const lancar = () => Math.floor(Math.random() * 6) + 1

/** Dois dados em 3D: toque ou sacuda o celular. */
export function TelaDados() {
  const [d, setD] = useState({ valores: [5, 2], voltas: 0 })
  const [rolando, setRolando] = useState(false)
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(relogio.current), [])
  const rolar = useCallback(() => {
    setD((a) => ({ valores: [lancar(), lancar()], voltas: a.voltas + 1 }))
    setRolando(true)
    vibrar([20, 60, 20, 60, 30])
    clearTimeout(relogio.current)
    relogio.current = setTimeout(() => setRolando(false), 1100)
  }, [])
  useSacudir(rolar)
  const [a, b] = d.valores
  return (
    <button className="absolute inset-0 grid grid-rows-[1fr_auto] pt-[18%] pb-[14%] focus-visible:outline-white" aria-label="Rolar os dados" onClick={() => { void pedirMovimento(); rolar() }}>
      <span className="flex items-center justify-center gap-[13%] [perspective:900px]">
        {d.valores.map((v, i) => {
          const [x, y] = MOSTRAR[v], volta = d.voltas * 720 * (i ? -1 : 1)
          return (
            <span key={i} className="dado" data-valor={v} style={{ transform: `rotateX(-14deg) rotateY(${i ? -18 : 18}deg) rotateX(${x + volta}deg) rotateY(${y + volta}deg)` }}>
              {[1, 2, 3, 4, 5, 6].map((f) => (
                <span key={f} style={{ transform: `${LADOS[f]} translateZ(calc(var(--d) / 2))` }}>
                  {Array.from({ length: 9 }, (_, k) => <i key={k} className={PINTAS[f].includes(k) ? 'bg-black' : ''} />)}
                </span>
              ))}
            </span>
          )
        })}
      </span>
      <span className="grid justify-items-center gap-0.5">
        <span role="status" className="min-h-8 text-2xl font-semibold">{!rolando && d.voltas > 0 && (a === b ? `Dupla de ${a}!` : `Deu ${a + b}`)}</span>
        <span className="flex items-center gap-1.5 text-sm text-white/70"><Dices size={17} />Toque ou sacuda o celular</span>
      </span>
    </button>
  )
}

/** Instrumento: de lado muda a nota, para cima fica mais forte. Vários dedos fazem acorde. */
export function TelaMusica({ animar }: { animar: boolean }) {
  const area = useRef<HTMLDivElement>(null)
  const [ativas, setAtivas] = useState<Record<number, { i: number; forca: number }>>({})
  const largar = useCallback((id: number) => { calarNota(id); setAtivas(({ [id]: _, ...resto }) => resto) }, [])
  const tocar = (id: number, i: number, forca: number) => { tocarNota(id, i, forca); setAtivas((a) => ({ ...a, [id]: { i, forca } })) }
  const doDedo = (e: PointerEvent) => {
    const r = area.current!.getBoundingClientRect()
    tocar(e.pointerId, Math.max(0, Math.min(NOTAS.length - 1, Math.floor(((e.clientX - r.x) / r.width) * NOTAS.length))), Math.max(0.15, Math.min(1, 1 - (e.clientY - r.y) / r.height)))
  }
  useEffect(() => () => calarNota(), [])
  return (
    <div className="absolute inset-0">
      <div ref={area} className="absolute inset-x-[7%] inset-y-0 flex touch-none gap-1" data-tocando={Object.values(ativas).map((x) => x.i).join(',')}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); doDedo(e) }}
        onPointerMove={(e) => { if (ativas[e.pointerId]) doDedo(e) }}
        onPointerUp={(e) => largar(e.pointerId)} onPointerCancel={(e) => largar(e.pointerId)}>
        {NOTAS.map(([nome], i) => {
          const forca = Math.max(0, ...Object.values(ativas).filter((x) => x.i === i).map((x) => x.forca))
          return (
            <button key={i} className="corda" aria-label={nome} style={{ '--f': forca } as CSSProperties}
              onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); tocar(-1 - i, i, 0.7) } }}
              onKeyUp={() => largar(-1 - i)} onBlur={() => largar(-1 - i)} />
          )
        })}
      </div>
      <div className="pointer-events-none absolute inset-0 grid place-items-center"><Olhos estado="inativo" animar={animar} className="h-[38%] w-auto" /></div>
      <p className="pointer-events-none absolute inset-x-0 bottom-[14%] text-center text-sm text-white/80">Deslize o dedo para tocar</p>
    </div>
  )
}
