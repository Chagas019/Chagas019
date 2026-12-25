import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Excluir conta | OVI', description: 'Como apagar sua conta do OVI e todos os seus dados.' }
export const dynamic = 'force-dynamic'

/** Endereço público pedido pelas lojas de aplicativos: funciona sem ter o app instalado. */
export default function ExcluirConta() {
  const contato = process.env.OVI_CONTATO
  return (
    <main className="mx-auto max-w-2xl px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-16">
      <a href="/" className="font-semibold text-brasa underline underline-offset-3">Voltar ao OVI</a>
      <h1 className="mt-6 manchete">Excluir sua conta do OVI</h1>
      <div className="prosa mt-6 text-tinta-2">
        <p>Você mesmo exclui, na hora, pelo app ou por este site:</p>
        <ol>
          <li><a href="/">Entre no OVI</a> com seu e-mail e sua senha.</li>
          <li>Abra o menu, toque no seu nome e vá até <strong>Seus dados</strong>.</li>
          <li>Toque em <strong>Excluir minha conta</strong>, digite a senha e confirme.</li>
        </ol>
        <p>Esqueceu a senha? Na tela de entrada, toque em <strong>Esqueci a senha</strong> e use o código de recuperação que você guardou ao criar a conta.</p>
        <h2>O que é apagado</h2>
        <p>Tudo o que é seu: nome, e-mail, conversas, memórias, agenda, hábitos, rotinas, preços vigiados, denúncias, notificações e a ligação com o Google. Some na hora e não dá para desfazer. Cópias de segurança da hospedagem podem levar algum tempo para expirar.</p>
        <h2>Apagar só os dados</h2>
        <p>No mesmo lugar, <strong>Apagar conversas, memórias, agenda e hábitos</strong> limpa tudo e mantém a conta. Antes, se quiser, use <strong>Baixar tudo o que é meu</strong>.</p>
        <p>{contato ? <>Não consegue entrar? Peça a exclusão por aqui: <strong>{contato}</strong>.</> : 'Não consegue entrar? Peça a exclusão a quem criou seu acesso.'}</p>
      </div>
    </main>
  )
}
