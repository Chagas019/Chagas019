'use client'

import { useEffect, useRef } from 'react'
import type { Cenario as Nome } from '@/lib/cenarios'

type Pintor = (c: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number) => void
const sorte = (a: number, b: number) => a + Math.random() * (b - a)
const varios = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i))

function neve(): Pintor {
  const flocos = varios(70, () => ({ x: Math.random(), y: Math.random(), r: sorte(0.002, 0.007), v: sorte(0.05, 0.13), f: sorte(0, 6) }))
  return (c, w, h, t, dt) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#050a18'); g.addColorStop(1, '#14294a')
    c.fillStyle = g; c.fillRect(0, 0, w, h)
    c.fillStyle = '#e8f1ff'
    for (const p of flocos) {
      p.y += p.v * dt
      if (p.y > 1.02) { p.y = -0.02; p.x = Math.random() }
      c.globalAlpha = 0.45 + p.r * 75
      c.beginPath(); c.arc((p.x + Math.sin(t * 0.8 + p.f) * 0.02) * w, p.y * h, p.r * w, 0, 7); c.fill()
    }
    c.globalAlpha = 1
    c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * 0.9); c.quadraticCurveTo(w * 0.3, h * 0.83, w * 0.6, h * 0.9); c.quadraticCurveTo(w * 0.85, h * 0.95, w, h * 0.88); c.lineTo(w, h); c.fill()
  }
}
function estrelas(): Pintor {
  const pontos = varios(110, () => ({ x: Math.random(), y: Math.random(), r: sorte(0.0015, 0.0045), f: sorte(0, 6), v: sorte(0.6, 2.4) }))
  let cadente = { x: 0, y: 0, em: -9 }, proxima = 2
  return (c, w, h, t) => {
    const g = c.createRadialGradient(w * 0.7, h * 0.8, 0, w * 0.7, h * 0.8, w * 0.9)
    g.addColorStop(0, '#2b1650'); g.addColorStop(1, '#04040f')
    c.fillStyle = g; c.fillRect(0, 0, w, h)
    c.fillStyle = '#fff'
    for (const p of pontos) { c.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * p.v * 0.6 + p.f)); c.beginPath(); c.arc(p.x * w, p.y * h, p.r * w, 0, 7); c.fill() }
    if (t > proxima) { cadente = { x: sorte(0.05, 0.6), y: sorte(0.05, 0.35), em: t }; proxima = t + sorte(3, 8) }
    const q = (t - cadente.em) / 0.8
    if (q < 1) {
      const x = (cadente.x + q * 0.45) * w, y = (cadente.y + q * 0.22) * h, r = c.createLinearGradient(x, y, x - w * 0.16, y - h * 0.08)
      r.addColorStop(0, '#fff'); r.addColorStop(1, '#fff0')
      c.globalAlpha = 1 - q; c.strokeStyle = r; c.lineWidth = w * 0.006; c.lineCap = 'round'
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - w * 0.16, y - h * 0.08); c.stroke()
    }
    c.globalAlpha = 1
  }
}
function vagalumes(): Pintor {
  const l = varios(22, () => ({ x: Math.random(), y: sorte(0.15, 0.95), f: sorte(0, 6), v: sorte(0.15, 0.4) }))
  const mato = varios(46, (i) => ({ x: i / 45, a: sorte(0.07, 0.2), f: sorte(0, 6) }))
  return (c, w, h, t) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#02070a'); g.addColorStop(1, '#0c2a1c')
    c.fillStyle = g; c.fillRect(0, 0, w, h)
    c.strokeStyle = '#06170f'; c.lineWidth = w * 0.014; c.lineCap = 'round'
    for (const m of mato) { c.beginPath(); c.moveTo(m.x * w, h); c.quadraticCurveTo(m.x * w, h * (1 - m.a / 2), (m.x + Math.sin(t * 0.7 + m.f) * 0.02) * w, h * (1 - m.a)); c.stroke() }
    for (const p of l) {
      const x = (p.x + Math.sin(t * p.v + p.f) * 0.09) * w, y = (p.y + Math.cos(t * p.v * 1.3 + p.f) * 0.07) * h, r = w * 0.035
      const b = c.createRadialGradient(x, y, 0, x, y, r)
      b.addColorStop(0, '#f6ffb0'); b.addColorStop(0.18, '#d8f05c'); b.addColorStop(1, '#d8f05c00')
      c.globalAlpha = Math.max(0.05, Math.sin(t * 1.3 + p.f)); c.fillStyle = b; c.fillRect(x - r, y - r, r * 2, r * 2)
    }
    c.globalAlpha = 1
  }
}
function aquario(): Pintor {
  const cores = ['#ff8a4c', '#ffd15c', '#6fe0d2', '#ff7eb0', '#b79bff']
  const peixes = varios(7, (i) => ({ x: Math.random(), y: 0.14 + i * 0.105, s: sorte(0.03, 0.05), v: sorte(0.04, 0.1) * (i % 2 ? 1 : -1), f: sorte(0, 6), cor: cores[i % 5] }))
  const bolhas = varios(20, () => ({ x: Math.random(), y: Math.random(), r: sorte(0.004, 0.012), v: sorte(0.06, 0.16), f: sorte(0, 6) }))
  return (c, w, h, t, dt) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#0a6f9e'); g.addColorStop(1, '#02182f')
    c.fillStyle = g; c.fillRect(0, 0, w, h)
    c.strokeStyle = '#0c5a4a'; c.lineWidth = w * 0.022; c.lineCap = 'round'
    for (let i = 0; i < 9; i++) {
      const x = (0.06 + i * 0.11) * w, a = h * (0.1 + ((i * 7) % 5) * 0.03), s = Math.sin(t + i) * w * 0.025
      c.beginPath(); c.moveTo(x, h); c.bezierCurveTo(x - s, h - a * 0.4, x + s * 1.5, h - a * 0.7, x + s, h - a); c.stroke()
    }
    for (const p of peixes) {
      p.x += p.v * dt
      if (p.x > 1.12) p.x = -0.1; else if (p.x < -0.12) p.x = 1.1
      const s = p.s * w, rabo = Math.sin(t * 7 + p.f) * 0.35
      c.save(); c.translate(p.x * w, (p.y + Math.sin(t + p.f) * 0.012) * h); c.scale(Math.sign(p.v), 1); c.fillStyle = p.cor
      c.beginPath(); c.moveTo(-s * 0.8, 0); c.lineTo(-s * 1.7, s * (-0.6 + rabo)); c.lineTo(-s * 1.7, s * (0.6 + rabo)); c.fill()
      c.beginPath(); c.ellipse(0, 0, s, s * 0.6, 0, 0, 7); c.fill()
      c.fillStyle = '#04121f'; c.beginPath(); c.arc(s * 0.5, -s * 0.12, s * 0.11, 0, 7); c.fill(); c.restore()
    }
    c.strokeStyle = '#d8f6ff'; c.lineWidth = w * 0.003
    for (const b of bolhas) {
      b.y -= b.v * dt
      if (b.y < -0.03) { b.y = 1.03; b.x = Math.random() }
      c.globalAlpha = 0.55; c.beginPath(); c.arc((b.x + Math.sin(t * 2 + b.f) * 0.01) * w, b.y * h, b.r * w, 0, 7); c.stroke()
    }
    c.globalAlpha = 1
  }
}
function fogos(): Pintor {
  const cores = ['#ff6a26', '#ffd15c', '#6fd6ff', '#ff6fa5', '#9dff8a', '#c9a6ff']
  type Fogo = { x: number; y: number; em: number; cor: string; raios: { a: number; v: number }[] }
  const nova = (t: number): Fogo => ({ x: sorte(0.12, 0.88), y: sorte(0.12, 0.5), em: t, cor: cores[Math.floor(Math.random() * cores.length)], raios: varios(34, () => ({ a: sorte(0, 6.283), v: sorte(0.05, 0.24) })) })
  // Já começa com duas no ar, para a prévia parada também mostrar algo.
  let ceu: Fogo[] = [{ ...nova(-0.7), x: 0.22, y: 0.26 }, { ...nova(-0.5), x: 0.78, y: 0.4 }], proxima = 0.9
  return (c, w, h, t) => {
    c.fillStyle = '#05040d'; c.fillRect(0, 0, w, h)
    if (t > proxima) { ceu.push(nova(t)); proxima = t + sorte(0.35, 1.1) }
    ceu = ceu.filter((f) => t - f.em < 2.9)
    for (const f of ceu) {
      const q = t - f.em
      if (q < 0.7) { // subindo
        const k = q / 0.7, y = 1 + (f.y - 1) * (1 - (1 - k) ** 2)
        c.globalAlpha = 0.9; c.fillStyle = '#ffe2b8'; c.beginPath(); c.arc(f.x * w, y * h, w * 0.006, 0, 7); c.fill()
        continue
      }
      const k = q - 0.7, abre = 1 - Math.exp(-k * 3)
      c.globalAlpha = Math.max(0, 1 - k / 2.1); c.fillStyle = f.cor
      for (const r of f.raios) { c.beginPath(); c.arc((f.x + Math.cos(r.a) * r.v * abre) * w, (f.y + Math.sin(r.a) * r.v * abre + k * k * 0.035) * h, w * 0.0095 * (1 - k * 0.25), 0, 7); c.fill() }
    }
    c.globalAlpha = 1
  }
}
const PINTORES: Record<Exclude<Nome, 'nenhum'>, () => Pintor> = { neve, estrelas, vagalumes, aquario, fogos }

/** Fundo vivo atrás dos olhos. Só trabalha enquanto aparece, a 30 quadros por segundo, para poupar bateria. */
export function Cenario({ nome, ativo, animar }: { nome: Nome; ativo: boolean; animar: boolean }) {
  const tela = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = tela.current, c = el?.getContext('2d')
    if (!el || !c || nome === 'nenhum' || !ativo) return
    const pintar = PINTORES[nome](), parado = !animar || matchMedia('(prefers-reduced-motion: reduce)').matches
    let quadro = 0, t = 0, antes = performance.now()
    const medir = () => {
      const d = Math.min(1.5, devicePixelRatio || 1)
      el.width = Math.max(1, Math.round(el.clientWidth * d)); el.height = Math.max(1, Math.round(el.clientHeight * d))
      pintar(c, el.width, el.height, t, 0)
    }
    const olho = new ResizeObserver(medir)
    olho.observe(el)
    const passo = (agora: number) => {
      quadro = requestAnimationFrame(passo)
      if (agora - antes < 30) return
      const dt = Math.min(0.1, (agora - antes) / 1000)
      antes = agora
      t += dt
      pintar(c, el.width, el.height, t, dt)
    }
    if (!parado) quadro = requestAnimationFrame(passo)
    return () => { cancelAnimationFrame(quadro); olho.disconnect() }
  }, [nome, ativo, animar])
  return nome === 'nenhum' ? null : <canvas ref={tela} className="cenario" data-cenario={nome} aria-hidden />
}
