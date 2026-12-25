'use client'

import { Download, LogOut, MonitorSmartphone, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import type { Ovi } from '@/ganchos/useOvi'
import { desligarAvisos } from '@/lib/avisos'
import { api } from '@/lib/api'
import { esquecerOffline } from '@/lib/offline'
import { Codigo } from './Codigo'
import { Aviso, Campo, Secao, type Recado } from './Controles'

interface Conta { nome: string; email: string | null; papel: 'dono' | 'membro'; aparelhos: { aparelho: string; visto_em: string; este: boolean }[] }

export function Perfil({ ovi }: { ovi: Ovi }) {
  const [conta, setConta] = useState<Conta | null>(null)
  const [recado, setRecado] = useState<Recado | null>(null)
  const [codigo, setCodigo] = useState('')
  const eu = ovi.ajustes?.eu
  const carregar = useCallback(async () => { try { setConta(await api<Conta>('/api/conta')) } catch (e) { setRecado({ ok: false, texto: (e as Error).message }) } }, [])
  useEffect(() => { void carregar() }, [carregar])

  const enviar = (fazer: (d: Record<string, string>) => Promise<string>) => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = e.currentTarget
    try { setRecado({ ok: true, texto: await fazer(Object.fromEntries(new FormData(f)) as Record<string, string>) }); if (!f.dataset.fica) f.reset() } catch (x) { setRecado({ ok: false, texto: (x as Error).message }) }
  }
  const sair = async (todos = false) => {
    try { await desligarAvisos(); await api(`/api/sessao${todos ? '?todos=1' : ''}`, 'DELETE'); await esquecerOffline(); location.reload() } catch (e) { setRecado({ ok: false, texto: (e as Error).message }) }
  }
  if (codigo) return <Codigo codigo={codigo} pronto={() => setCodigo('')} />
  if (!conta || !eu) return <Aviso r={recado} />
  const senha = (nome: string, rotulo: string, nova = false) => (
    <Campo nome={rotulo}><input className="campo" name={nome} type="password" required autoComplete={nova ? 'new-password' : 'current-password'} minLength={nova ? 10 : undefined} maxLength={200} /></Campo>
  )
  return (
    <>
      <div className="sticky top-0 z-1 bg-creme"><Aviso r={recado} /></div>
      <Secao titulo="Você">
        <form data-fica className="grid gap-3" onSubmit={enviar(async (d) => { await api('/api/conta', 'PATCH', { nome: d.nome }); await ovi.carregarAjustes(); return 'Nome salvo.' })}>
          <Campo nome="Como quer ser chamado"><input className="campo" name="nome" defaultValue={conta.nome} required maxLength={60} autoComplete="given-name" /></Campo>
          <button className="botao bg-tinta text-creme">Salvar</button>
        </form>
        {eu.comConta && <p className="text-tinta-2">{conta.email}{conta.papel === 'dono' && ' · administra este OVI'}</p>}
        {ovi.ajustes?.uso && <p className="text-tinta-2">Hoje você usou {Math.min(ovi.ajustes.uso.hoje, ovi.ajustes.uso.maximo)} de {ovi.ajustes.uso.maximo} mensagens.</p>}
      </Secao>

      {eu.comConta && (
        <Secao titulo="Segurança">
          <ul className="grid gap-2">
            {conta.aparelhos.map((a, i) => (
              <li key={i} className="flex items-center gap-3"><MonitorSmartphone size={20} className="flex-none text-tinta-2" /><span className="flex-1">{a.aparelho}</span>
                <span className="text-sm text-tinta-2">{a.este ? 'este aparelho' : new Date(a.visto_em).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}</span></li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <button className="botao bg-tinta text-creme" onClick={() => sair()}><LogOut size={18} />Sair</button>
            <button className="botao bg-creme-2" onClick={() => sair(true)}>Sair de todos os aparelhos</button>
          </div>
          <details><summary className="min-h-11 py-2 font-medium">Trocar a senha</summary>
            <form className="mt-2 grid gap-3" onSubmit={enviar(async (d) => { await api('/api/conta/senha', 'PUT', d); void carregar(); return 'Senha trocada. Os outros aparelhos foram desconectados.' })}>
              {senha('atual', 'Senha atual')}{senha('nova', 'Nova senha', true)}<button className="botao bg-tinta text-creme">Trocar</button>
            </form>
          </details>
          <details><summary className="min-h-11 py-2 font-medium">Gerar novo código de recuperação</summary>
            <form className="mt-2 grid gap-3" onSubmit={enviar(async (d) => { setCodigo((await api<{ codigo: string }>('/api/conta/codigo', 'POST', d)).codigo); return '' })}>
              <p className="text-sm text-tinta-2">O código antigo deixa de valer.</p>{senha('senha', 'Sua senha')}<button className="botao bg-tinta text-creme">Gerar código</button>
            </form>
          </details>
        </Secao>
      )}

      <Secao titulo="Seus dados">
        <a className="botao bg-creme-2" href="/api/conta/exportar" download="meus-dados-ovi.json"><Download size={18} />Baixar tudo o que é meu</a>
        <a className="min-h-11 py-2 font-semibold text-brasa underline underline-offset-3" href="/privacidade" target="_blank">Como meus dados são usados</a>
        <details><summary className="min-h-11 py-2 font-medium">Apagar conversas, memórias, agenda e hábitos</summary>
          <form className="mt-2 grid gap-3" onSubmit={enviar(async (d) => { await api('/api/conta/dados', 'DELETE', { senha: d.senha ?? '' }); ovi.novaConversa(); return 'Tudo apagado. Sua conta continua.' })}>
            <p className="text-sm text-tinta-2">Não dá para desfazer. Se quiser uma cópia, baixe antes.</p>
            {eu.comConta && senha('senha', 'Sua senha')}
            <button className="botao bg-ferrugem text-white"><Trash2 size={18} />Apagar meus dados</button>
          </form>
        </details>
        {eu.comConta && (
          <details><summary className="min-h-11 py-2 font-medium">Excluir minha conta</summary>
            <form className="mt-2 grid gap-3" onSubmit={enviar(async (d) => { await api('/api/conta', 'DELETE', d); await esquecerOffline(); location.reload(); return 'Conta excluída.' })}>
              <p className="text-sm text-tinta-2">Apaga a conta e tudo o que é seu, na hora e para sempre.{conta.papel === 'dono' && ' Como você administra, as chaves de IA salvas também somem.'}</p>
              {senha('senha', 'Sua senha')}
              <button className="botao bg-ferrugem text-white"><Trash2 size={18} />Excluir para sempre</button>
            </form>
          </details>
        )}
      </Secao>
    </>
  )
}
