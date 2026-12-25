'use client'

import { Check } from 'lucide-react'
import { CAPAS, NOMES_CAPAS, type Capa } from '@/lib/capas'
import { Olhos } from './Olhos'

export function TelaCapa({ capa, aoCapa, animar }: { capa: Capa; aoCapa(c: Capa): void; animar: boolean }) {
  return (
    <div className="absolute inset-0 grid place-content-center justify-items-center gap-[calc(var(--w)*0.03)]">
      <Olhos estado="inativo" animar={animar} className="h-[calc(var(--w)*0.22)] w-auto" />
      <p role="status" className="font-semibold">Capa: {CAPAS[capa][0].toLowerCase()}</p>
      <div className="grid grid-cols-3 gap-[calc(var(--w)*0.03)]" role="group" aria-label="Cor da capa">
        {NOMES_CAPAS.map((c) => {
          const [nome, luz, base, sombra] = CAPAS[c]
          return (
            <button key={c} aria-label={nome} title={nome} aria-pressed={c === capa} onClick={() => aoCapa(c)} style={{ background: `linear-gradient(150deg, ${luz}, ${base} 45%, ${sombra})` }}
              className="grid aspect-square w-[calc(var(--w)*0.12)] min-w-11 place-items-center rounded-[36%] ring-1 ring-white/35 transition active:scale-90 focus-visible:outline-white aria-pressed:ring-3 aria-pressed:ring-white">
              {c === capa && <Check size={20} strokeWidth={3.5} className={c === 'preto' || c === 'fume' ? 'text-white' : 'text-black'} />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
