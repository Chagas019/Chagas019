'use client'

import { useEffect, useRef } from 'react'

const BRACOS = [0, 120, 240]

/** Gira com o dedo; ao soltar, segue no embalo até o atrito parar. */
export function Spinner() {
  const svg = useRef<SVGSVGElement>(null)
  const copias = useRef<(SVGGElement | null)[]>([])
  const angulo = useRef(0)
  const giro = useRef(0)
  const dedo = useRef<{ a: number; em: number } | null>(null)

  useEffect(() => {
    let quadro = 0, antes = performance.now()
    const passo = (agora: number) => {
      quadro = requestAnimationFrame(passo)
      const dt = Math.min(0.05, (agora - antes) / 1000)
      antes = agora
      if (!dedo.current) {
        angulo.current += giro.current * dt
        giro.current *= Math.exp(-0.32 * dt)
        if (Math.abs(giro.current) < 4) giro.current = 0
      }
      // Rastro: quanto mais rápido, mais as cópias se espalham.
      const rastro = Math.max(-34, Math.min(34, giro.current * 0.022))
      copias.current.forEach((g, i) => g?.setAttribute('transform', `rotate(${(angulo.current - rastro * i).toFixed(2)})`))
      svg.current?.setAttribute('data-giro', giro.current.toFixed(0))
    }
    quadro = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(quadro)
  }, [])

  const medir = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect()
    return (Math.atan2(e.clientY - r.y - r.height / 2, e.clientX - r.x - r.width / 2) * 180) / Math.PI
  }
  const soltar = (e: React.PointerEvent) => {
    // Dedo parado antes de soltar segura o spinner.
    if (dedo.current && e.timeStamp - dedo.current.em > 180) giro.current = 0
    dedo.current = null
  }
  return (
    <svg ref={svg} viewBox="-100 -100 200 200" className="absolute inset-[12%] size-[76%] cursor-grab touch-none rounded-full outline-offset-4 focus-visible:outline-white active:cursor-grabbing" role="button" tabIndex={0}
      aria-label="Spinner: arraste para girar" data-giro="0"
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); giro.current += 900 } }}
      onMouseDown={(e) => e.preventDefault()}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); dedo.current = { a: medir(e), em: e.timeStamp }; giro.current = 0 }}
      onPointerMove={(e) => {
        const d = dedo.current
        if (!d) return
        const a = medir(e)
        const delta = ((a - d.a + 540) % 360) - 180
        const dt = Math.max(4, e.timeStamp - d.em) / 1000
        angulo.current += delta
        giro.current = Math.max(-2600, Math.min(2600, giro.current * 0.5 + (delta / dt) * 0.75))
        dedo.current = { a, em: e.timeStamp }
      }}
      onPointerUp={soltar} onPointerCancel={soltar}>
      <defs>
        <radialGradient id="sp-luz" cx="0.4" cy="0.3" r="0.9"><stop offset="0" stopColor="#fff" /><stop offset="0.7" stopColor="#e6e6e4" /><stop offset="1" stopColor="#b9b9b8" /></radialGradient>
        <radialGradient id="sp-furo" cx="0.5" cy="0.62" r="0.6"><stop offset="0.5" stopColor="#efefed" /><stop offset="1" stopColor="#bdbdbb" /></radialGradient>
      </defs>
      <circle r="100" fill="transparent" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} ref={(g) => { copias.current[i] = g }} opacity={[1, 0.45, 0.28, 0.14][i]}>
          {BRACOS.map((b) => (
            <g key={b} transform={`rotate(${b})`}>
              <path d="M-17 -8Q-13 -34 -24 -46L24 -46Q13 -34 17 -8Z" fill="#dededc" />
              <circle cy="-60" r="29" fill="url(#sp-luz)" /><circle cy="-60" r="16" fill="url(#sp-furo)" stroke="#c9c9c7" strokeWidth="1.5" />
            </g>
          ))}
        </g>
      ))}
      <circle r="27" fill="url(#sp-luz)" stroke="#c4c4c2" /><circle r="18" fill="url(#sp-furo)" stroke="#cfcfcd" strokeWidth="1.5" />
    </svg>
  )
}
