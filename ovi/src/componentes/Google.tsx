'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { noAppDoIphone } from '@/lib/nativo'

interface Situacao { configurado: boolean; email: string | null; volta: string }
export function Google({ dono, chaves }: { dono: boolean; chaves?: React.ReactNode }) {
  const [s, setS] = useState<Situacao | null>(null)
  const [recado, setRecado] = useState('')
  const carregar = () => api<Situacao>('/api/google').then(setS, (e: Error) => setRecado(e.message))
  useEffect(() => { void carregar() }, [])
  const fazer = async (f: () => Promise<unknown>) => { setRecado(''); try { await f() } catch (e) { setRecado((e as Error).message) } }
  if (!s) return <p role="status" className="text-sm text-tinta-2">{recado || 'Carregando...'}</p>
  return (
    <>
      {s.email ? (
        <>
          <p>Conectado: <strong>{s.email}</strong></p>
          <p className="text-sm text-tinta-2">O OVI lê seu Gmail e sua agenda quando você pede. Enviar e-mail ou criar evento só acontece se você tocar no botão do cartão.</p>
          <button className="botao justify-self-start bg-creme-2" onClick={() => fazer(async () => { await api('/api/google', 'DELETE'); await carregar() })}>Desconectar</button>
        </>
      ) : s.configurado ? (
        <>
          <p className="text-tinta-2">Conecte para o OVI ler e resumir seus e-mails, preparar respostas e cuidar do Google Agenda. O que ele ler vai para a IA conectada.</p>
          {noAppDoIphone() ? <p className="text-sm">O Google não deixa entrar por dentro de apps. Abra <strong className="select-all">{location.host}</strong> no Safari e conecte por lá: depois já funciona aqui também.</p> : <button className="botao justify-self-start bg-laranja text-noite" onClick={() => fazer(async () => { location.href = (await api<{ url: string }>('/api/google', 'POST')).url })}>Conectar Gmail e Agenda</button>}
        </>
      ) : <p className="text-tinta-2">{dono ? 'Gmail e Google Agenda precisam de uma autorização criada na sua conta do Google. É feito uma vez só.' : 'Quem administra este OVI ainda não ativou o Gmail e o Google Agenda.'}</p>}
      {dono && (
        <details open={!s.configurado}><summary className="min-h-11 py-2 font-medium">{s.configurado ? 'Credenciais do Google' : 'Como ativar'}</summary>
          <ol className="mb-4 grid list-decimal gap-2 pl-5 text-sm text-tinta-2">
            <li>Abra <a href="https://console.cloud.google.com/projectcreate" target="_blank" rel="noreferrer" className="text-brasa underline">console.cloud.google.com</a> e crie um projeto.</li>
            <li>Em "APIs e serviços", ative a <strong>Gmail API</strong> e a <strong>Google Calendar API</strong>.</li>
            <li>Na "Tela de permissão OAuth", escolha "Externo", preencha o nome e adicione seu e-mail em "Usuários de teste".</li>
            <li>Em "Credenciais", crie um "ID do cliente OAuth" do tipo "Aplicativo da Web" e coloque este endereço em "URIs de redirecionamento autorizados": <code className="break-all text-tinta select-all">{s.volta}</code></li>
            <li>Copie o ID e a chave secreta para os campos abaixo.</li>
          </ol>
          <div className="grid gap-4">{chaves}</div>
          <p className="mt-3 text-sm text-tinta-2">Enquanto o app estiver "em teste" no Google, a permissão vence a cada 7 dias e é preciso conectar de novo.</p>
        </details>
      )}
      <p role="alert" className="text-sm text-brasa empty:hidden">{recado}</p>
    </>
  )
}
