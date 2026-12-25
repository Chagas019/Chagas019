'use client'

import { useEffect, useRef, useState } from 'react'
import { BRANCO, CONTORNO, COR, PUPILA_DIR, PUPILA_ESQ } from './desenho'

// Mesa de 300 x 300. A bola nasce na canaleta da direita, sobre a mola.
const RAIO = 6
const GRAVIDADE = 230
type Ponto = [number, number]
const PAREDES: [Ponto, Ponto][] = [
  [[24, 48], [24, 214]], [[24, 48], [34, 30]], [[34, 30], [52, 23]], [[52, 23], [212, 23]],
  [[212, 23], [244, 30]], [[244, 30], [265, 50]], [[265, 50], [276, 80]], [[276, 80], [276, 282]],
  [[250, 118], [250, 282]], [[24, 214], [86, 254]], [[250, 214], [190, 254]],
]
const TRIANGULOS: Ponto[][] = [[[104, 200], [118, 190], [118, 210]], [[196, 200], [182, 190], [182, 210]]]
const PINOS: [number, number, string][] = [[118, 44, '#d9372b'], [46, 112, '#d9372b'], [226, 176, '#d9372b'], [66, 182, '#4a2c2c']]
const OVI = { x: 92, y: 98, r: 27 }
const ARGOLA = { x: 216, y: 66, r: 12 }
const PALHETAS = [
  { x: 88, y: 257, dir: 1 },
  { x: 188, y: 257, dir: -1 },
]
const COMPRIMENTO = 41

export function Pinball() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [pontos, setPontos] = useState(0)
  const [recorde, setRecorde] = useState(0)
  const apertado = useRef([false, false])
  const mola = useRef({ puxando: false, forca: 0 })
  const toques = useRef(new Map<number, 0 | 1 | 'mola'>())

  useEffect(() => {
    try { setRecorde(Number(localStorage.getItem('ovi:pinball')) || 0) } catch { /* sem armazenamento, sem recorde */ }
    const c = canvas.current!
    const g = c.getContext('2d')!
    const desenho = { contorno: new Path2D(CONTORNO), branco: new Path2D(BRANCO), esq: new Path2D(PUPILA_ESQ), dir: new Path2D(PUPILA_DIR) }
    const bola = { x: 263, y: 236, vx: 0, vy: 0 }
    const angulo = [0.42, 0.42], veloz = [0, 0]
    let placar = 0, brilho = 0, presa = 0, folga = 0, quadro = 0, antes = performance.now(), resto = 0

    const marcar = (n: number) => { placar = Math.min(9999, placar + n); setPontos(placar) }
    const nascer = () => {
      Object.assign(bola, { x: 263, y: 236, vx: 0, vy: 0 })
      try { if (placar > (Number(localStorage.getItem('ovi:pinball')) || 0)) { localStorage.setItem('ovi:pinball', String(placar)); setRecorde(placar) } } catch { /* idem */ }
    }
    /** Empurra a bola para fora do ponto mais próximo e rebate. */
    const bater = (px: number, py: number, dist: number, quique: number, vx = 0, vy = 0) => {
      const dx = bola.x - px, dy = bola.y - py, d = Math.hypot(dx, dy) || 0.001
      if (d >= dist) return false
      const nx = dx / d, ny = dy / d
      bola.x = px + nx * dist
      bola.y = py + ny * dist
      const v = (bola.vx - vx) * nx + (bola.vy - vy) * ny
      if (v < 0) { bola.vx -= (1 + quique) * v * nx; bola.vy -= (1 + quique) * v * ny }
      return v < -8
    }
    const perto = ([ax, ay]: Ponto, [bx, by]: Ponto): Ponto => {
      const lx = bx - ax, ly = by - ay
      const t = Math.max(0, Math.min(1, ((bola.x - ax) * lx + (bola.y - ay) * ly) / (lx * lx + ly * ly)))
      return [ax + lx * t, ay + ly * t]
    }
    const chutar = (cx: number, cy: number, v: number) => {
      const d = Math.hypot(bola.x - cx, bola.y - cy) || 1
      bola.vx = ((bola.x - cx) / d) * v
      bola.vy = ((bola.y - cy) / d) * v
    }

    const simular = (dt: number) => {
      const naMola = bola.x > 250 && bola.y > 200
      if (mola.current.puxando) mola.current.forca = Math.min(1, mola.current.forca + dt * 1.6)
      else if (mola.current.forca) {
        if (naMola && Math.abs(bola.vy) < 60) {
          if (placar) { placar = 0; setPontos(0) } // bola nova, placar novo
          bola.vy = -(300 + 260 * mola.current.forca)
        }
        mola.current.forca = 0
      }
      PALHETAS.forEach((p, i) => {
        const alvo = apertado.current[i] ? -0.5 : 0.42
        const a = angulo[i] + Math.max(-17 * dt, Math.min(17 * dt, alvo - angulo[i]))
        veloz[i] = (a - angulo[i]) / dt
        angulo[i] = a
        const ponta: Ponto = [p.x + Math.cos(a) * COMPRIMENTO * p.dir, p.y + Math.sin(a) * COMPRIMENTO]
        const [px, py] = perto([p.x, p.y], ponta)
        // Velocidade do ponto da palheta que toca a bola.
        const w = veloz[i] * p.dir
        bater(px, py, RAIO + 4.5, 0.35, -w * (py - p.y), w * (px - p.x))
      })
      if (presa > 0) {
        presa -= dt
        Object.assign(bola, { x: ARGOLA.x, y: ARGOLA.y, vx: 0, vy: 0 })
        if (presa <= 0) { bola.vx = -90 - Math.random() * 80; bola.vy = 60; folga = 1 }
        return
      }
      folga -= dt
      bola.vy += GRAVIDADE * dt
      const v = Math.hypot(bola.vx, bola.vy)
      if (v > 620) { bola.vx *= 620 / v; bola.vy *= 620 / v }
      bola.x += bola.vx * dt
      bola.y += bola.vy * dt

      for (const [a, b] of PAREDES) bater(...perto(a, b), RAIO + 1.5, 0.45)
      for (const t of TRIANGULOS) t.forEach((a, i) => { bater(...perto(a, t[(i + 1) % 3]), RAIO + 1, 0.8) })
      for (const [x, y] of PINOS) if (bater(x, y, RAIO + 5, 0.7)) { chutar(x, y, Math.max(170, v)); marcar(1) }
      if (bater(OVI.x, OVI.y, RAIO + OVI.r, 0.9)) { chutar(OVI.x, OVI.y, Math.max(270, v)); marcar(5); brilho = 1; navigator.vibrate?.(12) }
      if (folga <= 0 && v < 260 && Math.hypot(bola.x - ARGOLA.x, bola.y - ARGOLA.y) < ARGOLA.r - 2) { presa = 0.7; marcar(3) }
      const apoio = 242 + mola.current.forca * 18
      if (bola.x > 250 && bola.y > apoio) { bola.y = apoio; if (bola.vy > 0) bola.vy *= -0.2 }
      if (bola.y > 308) nascer()
    }

    const pintar = () => {
      const lado = c.clientWidth, dpr = Math.min(3, devicePixelRatio)
      if (c.width !== Math.round(lado * dpr)) c.width = c.height = Math.round(lado * dpr)
      g.setTransform(c.width / 300, 0, 0, c.width / 300, 0, 0)
      g.clearRect(0, 0, 300, 300)
      const moldura = g.createLinearGradient(0, 0, 0, 300)
      moldura.addColorStop(0, '#f6f4f0'); moldura.addColorStop(1, '#dcd9d3')
      g.fillStyle = moldura
      g.beginPath(); g.roundRect(4, 4, 292, 292, 74); g.fill()

      const mesa = new Path2D('M24 48L34 30L52 23L212 23L244 30L265 50L276 80V262Q276 276 262 276H250V214L190 254V292H86V254L24 214Z')
      const ceu = g.createRadialGradient(150, 130, 20, 150, 150, 190)
      ceu.addColorStop(0, '#e9f5fb'); ceu.addColorStop(0.6, '#bfe0f2'); ceu.addColorStop(1, '#9ccbe6')
      g.save(); g.shadowColor = '#5f7f9190'; g.shadowBlur = 8; g.fillStyle = ceu; g.fill(mesa); g.restore()
      g.strokeStyle = '#fbfaf7'; g.lineWidth = 3; g.lineCap = 'round'; g.stroke(mesa)
      g.beginPath(); g.moveTo(250, 118); g.lineTo(250, 276); g.lineWidth = 4; g.stroke()

      g.strokeStyle = '#8b959b'; g.lineWidth = 5; g.beginPath(); g.arc(ARGOLA.x, ARGOLA.y, ARGOLA.r, 0, 7); g.stroke()
      g.fillStyle = '#dfe9ee'; g.fill()

      if (brilho > 0.02) { g.save(); g.shadowColor = '#fff'; g.shadowBlur = 40 * brilho; g.fillStyle = '#fff'; g.beginPath(); g.arc(OVI.x, OVI.y, OVI.r + 5 * brilho, 0, 7); g.fill(); g.restore() }
      g.save(); g.shadowColor = '#4c6b7d80'; g.shadowBlur = 7; g.shadowOffsetY = 3; g.fillStyle = '#f9efe6'
      g.beginPath(); g.arc(OVI.x, OVI.y, OVI.r, 0, 7); g.fill(); g.restore()
      g.save()
      g.translate(OVI.x, OVI.y); g.scale(0.066, 0.066); g.translate(-539, -672)
      g.fillStyle = COR.laranja; g.fill(desenho.contorno)
      g.fillStyle = COR.branco; g.fill(desenho.branco)
      g.clip(desenho.branco)
      const ox = (bola.x - OVI.x) / 200, oy = (bola.y - OVI.y) / 200
      g.fillStyle = COR.preto
      const dy = oy < 0 ? oy * 34 : oy * 110
      g.save(); g.translate(ox < 0 ? ox * 72 : ox * 6, dy); g.fill(desenho.esq); g.restore()
      g.save(); g.translate(ox < 0 ? ox * 30 : ox * 26, dy); g.fill(desenho.dir); g.restore()
      g.restore()

      for (const [x, y, cor] of PINOS) {
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.fill()
        g.fillStyle = cor; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill()
      }
      for (const t of TRIANGULOS) { g.fillStyle = '#f3e6cf'; g.strokeStyle = '#cbbd9f'; g.lineWidth = 1.2; g.beginPath(); t.forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); g.stroke() }
      g.fillStyle = '#39424a'; g.beginPath(); g.roundRect(123, 190, 54, 20, 3); g.fill()
      g.font = '600 13px ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'
      String(placar).padStart(4, '0').split('').forEach((d, i) => {
        g.fillStyle = '#f4f2ec'; g.fillRect(125 + i * 12.7, 192, 11.5, 16)
        g.fillStyle = '#20262b'; g.fillText(d, 130.8 + i * 12.7, 200.5)
      })
      PALHETAS.forEach((p, i) => {
        const x = p.x + Math.cos(angulo[i]) * COMPRIMENTO * p.dir, y = p.y + Math.sin(angulo[i]) * COMPRIMENTO
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(x, y); g.strokeStyle = '#d8a5a6'; g.lineWidth = 11; g.stroke()
        g.strokeStyle = '#f7d3d3'; g.lineWidth = 8; g.stroke()
        g.fillStyle = '#c98d8f'; g.beginPath(); g.arc(p.x, p.y, 2.4, 0, 7); g.fill()
      })
      const topo = 250 + mola.current.forca * 18
      g.strokeStyle = '#5d666c'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(256, topo)
      for (let i = 1; i <= 7; i++) g.lineTo(i % 2 ? 270 : 256, topo + ((282 - topo) * i) / 7)
      g.stroke()
      const aco = g.createRadialGradient(bola.x - 2, bola.y - 2, 0.5, bola.x, bola.y, RAIO)
      aco.addColorStop(0, '#fff'); aco.addColorStop(0.45, '#9aa4ab'); aco.addColorStop(1, '#4b545b')
      g.fillStyle = aco; g.beginPath(); g.arc(bola.x, bola.y, RAIO, 0, 7); g.fill()
      c.dataset.bola = `${bola.x.toFixed(0)},${bola.y.toFixed(0)}`
    }

    const passo = (agora: number) => {
      quadro = requestAnimationFrame(passo)
      resto += Math.min(0.05, (agora - antes) / 1000)
      antes = agora
      for (; resto > 1 / 480; resto -= 1 / 480) simular(1 / 480)
      brilho *= 0.9
      pintar()
    }
    quadro = requestAnimationFrame(passo)

    const tecla = (e: KeyboardEvent) => {
      if ((e.target as Element).closest?.('textarea, input, dialog')) return
      const baixo = e.type === 'keydown'
      if (e.key === 'ArrowLeft') apertado.current[0] = baixo
      else if (e.key === 'ArrowRight') apertado.current[1] = baixo
      else if (e.key === 'ArrowDown') mola.current.puxando = baixo
      else return
      e.preventDefault()
    }
    addEventListener('keydown', tecla)
    addEventListener('keyup', tecla)
    return () => { cancelAnimationFrame(quadro); removeEventListener('keydown', tecla); removeEventListener('keyup', tecla) }
  }, [])

  const largar = (e: React.PointerEvent) => {
    const q = toques.current.get(e.pointerId)
    toques.current.delete(e.pointerId)
    if (q === 'mola') mola.current.puxando = false
    else if (q !== undefined) apertado.current[q] = [...toques.current.values()].includes(q)
  }
  return (
    <>
      <canvas ref={canvas} role="img" className="absolute inset-[7%] size-[86%] touch-none"
        aria-label={`Pinball, ${pontos} pontos, recorde ${recorde}. Toque à esquerda ou à direita para as palhetas e segure a mola no canto direito para lançar. No teclado: setas esquerda, direita e para baixo.`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          const r = e.currentTarget.getBoundingClientRect()
          const x = ((e.clientX - r.x) / r.width) * 300, y = ((e.clientY - r.y) / r.height) * 300
          const q = x > 236 && y > 105 ? 'mola' : x < 150 ? 0 : 1
          toques.current.set(e.pointerId, q)
          if (q === 'mola') mola.current.puxando = true
          else apertado.current[q] = true
        }}
        onPointerUp={largar} onPointerCancel={largar} />
      <span className="sr-only" role="status">{pontos} pontos</span>
    </>
  )
}
