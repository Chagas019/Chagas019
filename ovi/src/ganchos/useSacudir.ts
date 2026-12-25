'use client'

import { useEffect, useRef } from 'react'

type ComPermissao = { requestPermission?(): Promise<'granted' | 'denied'> }

/** No iPhone, o sensor só é liberado depois de um toque e de um sim da pessoa. */
export async function pedirMovimento() {
  try { await (globalThis.DeviceMotionEvent as unknown as ComPermissao | undefined)?.requestPermission?.() } catch { /* recusado: o toque continua valendo */ }
}

/** Chama quando o celular é sacudido: três trancos fortes em menos de um segundo. */
export function useSacudir(aoSacudir: () => void) {
  const acao = useRef(aoSacudir)
  acao.current = aoSacudir
  useEffect(() => {
    let trancos: number[] = [], descanso = 0
    const f = (e: DeviceMotionEvent) => {
      const a = e.acceleration
      const agora = Date.now()
      if (!a || agora < descanso || Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0) < 15) return
      if (agora - (trancos.at(-1) ?? 0) < 70) return
      trancos = [...trancos.filter((t) => agora - t < 900), agora]
      if (trancos.length < 3) return
      trancos = []
      descanso = agora + 1500
      acao.current()
    }
    addEventListener('devicemotion', f)
    return () => removeEventListener('devicemotion', f)
  }, [])
}
