'use client'

import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { api } from '@/lib/api'
import type { EstadoOlhos } from '@/lib/tipos'
import { Codigo } from './Codigo'
import { Olhos } from './Olhos'

type Situacao = 'entrar' | 'criar_dono' | 'configurar_senha'
type Vista = 'entrar' | 'criar' | 'esqueci' | 'nova'

const Linha = ({ rotulo, dica, ...p }: { rotulo: string; dica?: string } & React.ComponentProps<'input'>) => (
  <label className="grid gap-1.5 text-left"><span className="font-medium">{rotulo}</span><input className="campo" required {...p} />{dica && <span className="text-sm text-tinta-2">{dica}</span>}</label>
)

export function Entrada({ situacao, cadastro, porEmail, ia }: { situacao: Situacao; cadastro: 'convite' | 'aberto' | 'fechado'; porEmail: boolean; ia: string }) {
  const dono = situacao === 'criar_dono'
  const [vista, setVista] = useState<Vista>(dono ? 'criar' : 'entrar')
  const [erro, setErro] = useState('')
  const [recado, setRecado] = useState('')
  const [indo, setIndo] = useState(false)
  const [codigo, setCodigo] = useState('')
  const [convite, setConvite] = useState('')
  const [token, setToken] = useState('')
  // Antes de o JavaScript assumir, o navegador enviaria a senha no endereço da página. O botão espera, e o formulário nunca usa GET.
  const [pronto, setPronto] = useState(false)
  useEffect(() => {
    setPronto(true)
    const h = new URLSearchParams(location.hash.slice(1))
    if (h.get('convite')) { setConvite(h.get('convite')!); if (!dono) setVista('criar') }
    if (h.get('redefinir')) { setToken(h.get('redefinir')!); setVista('nova') }
    if (location.hash) history.replaceState(null, '', location.pathname)
  }, [dono])

  const ir = (v: Vista) => { setErro(''); setRecado(''); setVista(v) }
  const enviar = (fazer: (d: Record<string, string>) => Promise<void>) => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    setErro(''); setRecado('')
    setIndo(true)
    try { await fazer(d) } catch (x) { setErro((x as Error).message) }
    setIndo(false)
  }
  const criar = enviar(async (d) => {
    const r = await api<{ codigo: string }>('/api/conta', 'POST', { nome: d.nome, email: d.email, senha: d.senha, aceite: d.aceite === 'on', aceiteIa: d.aceiteIa === 'on', ...(dono ? { codigoDono: d.codigoDono } : { convite: d.convite }) })
    setCodigo(r.codigo)
  })
  const entrar = enviar(async (d) => { await api('/api/sessao', 'POST', d); location.reload() })
  const redefinir = enviar(async (d) => { setCodigo((await api<{ codigo: string }>('/api/conta/senha', 'POST', token ? { token, nova: d.nova } : d)).codigo) })
  const link = enviar(async (d) => { await api('/api/conta/link', 'POST', { email: d.email }); setRecado('Se existir uma conta com esse e-mail, o link chega em instantes. Ele vale por 30 minutos.') })

  const estado: EstadoOlhos = codigo ? 'feliz' : erro ? 'erro' : indo ? 'pensando' : 'inativo'
  const troca = (v: Vista, t: string) => <button type="button" className="min-h-11 font-semibold text-brasa underline underline-offset-3" onClick={() => ir(v)}>{t}</button>
  const rodape = (botao: string): ReactNode => (
    <>
      <button disabled={indo || !pronto} className="botao bg-laranja text-noite">{indo ? 'Um instante...' : botao}</button>
      <p role="alert" className="text-sm font-medium text-brasa empty:hidden">{erro}</p>
      <p role="status" className="text-sm empty:hidden">{recado}</p>
    </>
  )
  const emailNoCampo = <Linha rotulo="E-mail" name="email" type="email" autoComplete="username" inputMode="email" maxLength={200} />

  return (
    <main className="grid min-h-dvh place-items-center px-6 py-10">
      <div className="w-full max-w-sm text-center">
        <Olhos estado={estado} animar className="mx-auto w-40" />
        {situacao === 'configurar_senha' ? (
          <>
            <h1 className="mt-6 manchete">Falta definir uma senha</h1>
            <p className="mt-3 text-tinta-2">Para usar o OVI fora do computador onde ele roda, defina a variável <code className="font-semibold text-tinta">OVI_SENHA</code> no servidor e reinicie.</p>
          </>
        ) : codigo ? (
          <Codigo codigo={codigo} pronto={() => location.reload()} />
        ) : vista === 'criar' ? (
          <form method="post" onSubmit={criar} className="mt-6 grid gap-4">
            <h1 className="manchete">{dono ? 'Sua conta de administrador' : 'Crie sua conta'}</h1>
            {dono && <p className="text-tinta-2">Agora cada pessoa tem a própria conta. A sua assume tudo o que já existia aqui, e a senha antiga serve só desta vez, para provar que é você.</p>}
            {dono && <Linha rotulo="Senha de acesso atual" name="codigoDono" type="password" autoComplete="off" dica="A que você usava para entrar (OVI_SENHA)." />}
            {!dono && cadastro === 'convite' && <Linha rotulo="Convite" name="convite" defaultValue={convite} key={convite} autoComplete="off" spellCheck={false} dica="Quem administra este OVI manda para você." />}
            <Linha rotulo="Como quer ser chamado" name="nome" autoComplete="given-name" maxLength={60} />
            {emailNoCampo}
            <Linha rotulo="Crie uma senha" name="senha" type="password" autoComplete="new-password" minLength={10} maxLength={200} dica="Pelo menos 10 caracteres. Uma frase curta é boa e fácil de lembrar." />
            <label className="flex items-start gap-3 text-left text-sm">
              <input type="checkbox" name="aceite" required className="mt-0.5 size-5 flex-none accent-laranja" />
              <span>Li e aceito como o OVI <a href="/privacidade" target="_blank" className="font-semibold text-brasa underline underline-offset-3">usa e protege meus dados</a>.</span>
            </label>
            <label className="flex items-start gap-3 text-left text-sm">
              <input type="checkbox" name="aceiteIa" required className="mt-0.5 size-5 flex-none accent-laranja" />
              <span>Autorizo enviar minhas mensagens, anexos, memórias e meu nome à inteligência artificial <strong>{ia}</strong>, para ela me responder.</span>
            </label>
            {rodape('Criar conta')}
            {!dono && troca('entrar', 'Já tenho conta')}
          </form>
        ) : vista === 'esqueci' ? (
          <div className="mt-6 grid gap-4">
            <h1 className="manchete">Vamos recuperar</h1>
            {porEmail && (
              <form method="post" onSubmit={link} className="grid gap-3 rounded-3xl border border-linha p-4">
                {emailNoCampo}
                <button disabled={indo || !pronto} className="botao bg-laranja text-noite">Receber link por e-mail</button>
              </form>
            )}
            <form method="post" onSubmit={redefinir} className="grid gap-4">
              <p className="text-tinta-2">{porEmail ? 'Ou use' : 'Use'} o código de recuperação que você guardou ao criar a conta.</p>
              {emailNoCampo}
              <Linha rotulo="Código de recuperação" name="codigo" autoComplete="off" spellCheck={false} placeholder="XXXXX-XXXXX-XXXXX-XXXXX" />
              <Linha rotulo="Nova senha" name="nova" type="password" autoComplete="new-password" minLength={10} maxLength={200} />
              {rodape('Trocar a senha')}
            </form>
            {troca('entrar', 'Voltar')}
          </div>
        ) : vista === 'nova' ? (
          <form method="post" onSubmit={redefinir} className="mt-6 grid gap-4">
            <h1 className="manchete">Nova senha</h1>
            <Linha rotulo="Nova senha" name="nova" type="password" autoComplete="new-password" minLength={10} maxLength={200} autoFocus />
            {rodape('Salvar e entrar')}
            {troca('esqueci', 'Pedir outro link')}
          </form>
        ) : (
          <form method="post" onSubmit={entrar} className="mt-6 grid gap-4">
            <h1 className="manchete">Que bom te ver</h1>
            {emailNoCampo}
            <Linha rotulo="Senha" name="senha" type="password" autoComplete="current-password" maxLength={200} />
            {rodape('Entrar')}
            <div className="flex flex-wrap justify-center gap-x-5">
              {troca('esqueci', 'Esqueci a senha')}
              {cadastro !== 'fechado' && troca('criar', 'Criar conta')}
            </div>
          </form>
        )}
        <p className="mt-8 text-sm"><a href="/privacidade" className="text-tinta-2 underline underline-offset-3">Privacidade</a></p>
      </div>
    </main>
  )
}
