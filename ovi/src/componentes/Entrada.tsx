'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { Olhos } from './Olhos'

export function Entrada({ semSenha }: { semSenha: boolean }) {
  const [erro, setErro] = useState('')
  const [indo, setIndo] = useState(false)
  // Antes de o JavaScript assumir, o navegador enviaria a senha no endereço da página. O botão espera, e o formulário nunca usa GET.
  const [pronto, setPronto] = useState(false)
  useEffect(() => setPronto(true), [])
  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const senha = String(new FormData(e.currentTarget).get('senha'))
    setIndo(true)
    try { await api('/api/sessao', 'POST', { senha }); location.reload() } catch (x) { setErro((x as Error).message); setIndo(false) }
  }
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="w-full max-w-sm text-center">
        <Olhos estado={erro ? 'surpreso' : indo ? 'pensando' : 'inativo'} animar className="mx-auto w-52" />
        {semSenha ? (
          <>
            <h1 className="mt-6 text-2xl font-bold">Falta definir uma senha</h1>
            <p className="mt-3 text-tinta-2">Para usar o OVI fora do computador onde ele roda, defina a variável <code className="font-semibold text-tinta">OVI_SENHA</code> no servidor e reinicie.</p>
          </>
        ) : (
          <form method="post" onSubmit={enviar} className="mt-6 grid gap-3">
            <h1 className="text-2xl font-bold">Quem é você mesmo?</h1>
            <input name="senha" type="password" required autoFocus autoComplete="current-password" aria-label="Senha" placeholder="Senha" className="campo text-center" />
            <button disabled={indo || !pronto} className="botao bg-tinta text-creme">Entrar</button>
            <p role="alert" className="min-h-6 text-sm text-brasa">{erro}</p>
          </form>
        )}
      </div>
    </main>
  )
}
