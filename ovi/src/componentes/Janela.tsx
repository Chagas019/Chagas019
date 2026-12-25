'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/** Caixa no centro da tela, para uma decisão por vez. */
export function Janela({ titulo, aoFechar, children }: { titulo: string; aoFechar(): void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close() }, [])
  return <dialog ref={ref} className="janela" aria-label={titulo} onCancel={(e) => { e.preventDefault(); aoFechar() }}>{children}</dialog>
}
