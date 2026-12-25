'use client'

import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { copiarTexto } from '@/lib/copiar'

/** O código de recuperação aparece só uma vez: a pessoa confirma que guardou antes de seguir. */
export function Codigo({ codigo, pronto }: { codigo: string; pronto(): void }) {
  const [copiou, setCopiou] = useState(false)
  const [guardei, setGuardei] = useState(false)
  return (
    <div className="mt-6 grid gap-4 text-center">
      <h2 className="manchete">Guarde este código</h2>
      <p className="text-tinta-2">Ele é o jeito de voltar se você esquecer a senha. Aparece só agora: anote no papel ou salve onde guarda suas senhas.</p>
      <p data-codigo className="rounded-2xl border border-linha bg-campo p-4 font-mono text-lg font-semibold tracking-wide break-all select-all">{codigo}</p>
      <button type="button" className="botao bg-creme-2" onClick={async () => setCopiou(await copiarTexto(codigo))}>{copiou ? <Check size={18} /> : <Copy size={18} />}{copiou ? 'Copiado' : 'Copiar'}</button>
      <label className="flex items-center gap-3 text-left"><input type="checkbox" className="size-5 accent-laranja" checked={guardei} onChange={(e) => setGuardei(e.target.checked)} />Já guardei o código</label>
      <button type="button" className="botao bg-laranja text-noite" disabled={!guardei} onClick={pronto}>Continuar</button>
    </div>
  )
}
