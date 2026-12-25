'use client'

import { useState, type FormEvent } from 'react'
import { api } from '@/lib/api'
import { MOTIVOS_DENUNCIA } from '@/lib/tipos'
import { Campo } from './Controles'
import { Janela } from './Janela'

/** Avisa quem administra que uma resposta da IA foi ofensiva, perigosa ou errada. */
export function Denunciar({ mensagemId, fechar }: { mensagemId: string; fechar(): void }) {
  const [estado, setEstado] = useState<'pronto' | 'indo' | 'feito'>('pronto')
  const [erro, setErro] = useState('')
  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.currentTarget))
    setEstado('indo'); setErro('')
    try { await api('/api/denuncias', 'POST', { mensagemId, ...d }); setEstado('feito') } catch (x) { setErro((x as Error).message); setEstado('pronto') }
  }
  return (
    <Janela titulo="Denunciar resposta" aoFechar={fechar}>
      {estado === 'feito' ? (
        <div className="grid gap-4 text-center">
          <h2 className="manchete">Obrigado por avisar</h2>
          <p role="status" className="text-tinta-2">A denúncia chegou a quem administra o OVI.</p>
          <button className="botao bg-laranja text-noite" onClick={fechar} autoFocus>Fechar</button>
        </div>
      ) : (
        <form className="grid gap-4" onSubmit={enviar}>
          <h2 className="manchete text-center">Denunciar resposta</h2>
          <fieldset className="grid gap-1"><legend className="mb-1 font-medium">O que tem de errado?</legend>
            {Object.entries(MOTIVOS_DENUNCIA).map(([v, t]) => <label key={v} className="flex min-h-11 items-center gap-3"><input type="radio" name="motivo" value={v} required className="size-5 accent-laranja" />{t}</label>)}
          </fieldset>
          <Campo nome="Quer explicar? (opcional)"><textarea className="campo" name="detalhe" rows={3} maxLength={1000} /></Campo>
          <p className="text-sm text-tinta-2">Quem administra recebe esta resposta, o motivo e seu nome. O resto da conversa não vai junto.</p>
          <p role="alert" className="text-sm font-medium text-brasa empty:hidden">{erro}</p>
          <div className="flex gap-2"><button type="button" className="botao bg-creme-2" onClick={fechar}>Cancelar</button><button className="botao flex-1 bg-laranja text-noite" disabled={estado === 'indo'}>{estado === 'indo' ? 'Enviando...' : 'Enviar denúncia'}</button></div>
        </form>
      )}
    </Janela>
  )
}
