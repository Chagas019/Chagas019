import type { Metadata } from 'next'
import { configDoSistema, provedorAtivo } from '@/lib/servidor/config'
import { PROVEDORES } from '@/lib/servidor/ia/catalogo'

export const metadata: Metadata = { title: 'Privacidade | OVI' }
export const dynamic = 'force-dynamic'

const Parte = ({ t, children }: { t: string; children: React.ReactNode }) => <section className="mt-9"><h2 className="mb-3 text-2xl font-semibold">{t}</h2><div className="prosa text-tinta-2">{children}</div></section>

export default async function Privacidade() {
  const ativo = await provedorAtivo(await configDoSistema()).catch(() => null)
  const ia = PROVEDORES.find((p) => p.id === ativo?.provedor)?.nome
  const contato = process.env.OVI_CONTATO
  return (
    <main className="mx-auto max-w-2xl px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-16">
      <a href="/" className="font-semibold text-brasa underline underline-offset-3">Voltar ao OVI</a>
      <h1 className="mt-6 manchete">Privacidade, sem letra miúda</h1>
      <Parte t="O que fica guardado">
        <ul>
          <li>Seu nome, e-mail e a data em que você aceitou esta página. Da senha e do código de recuperação guardamos só um embaralhado que não dá para desfazer.</li>
          <li>Suas conversas, com o texto dos documentos que você anexar, suas memórias, agenda, hábitos, rotinas, produtos vigiados e preferências.</li>
          <li>Um registro do que o OVI fez por você, por 90 dias, e o que espera sua confirmação, por 24 horas.</li>
          <li>Se você conectar o Google: o e-mail da conta e a permissão de acesso, cifrada. As mensagens do Gmail não são copiadas para cá, mas o que o OVI responder sobre elas fica na conversa. Se ativar notificações: o endereço de entrega do seu navegador.</li>
          <li>Se você denunciar uma resposta: uma cópia dela, o motivo e seu nome, por até 180 dias.</li>
          <li>Os aparelhos conectados (por exemplo, "Chrome no Android") e quando foram usados.</li>
          <li>Contadores de uso contra abuso. O endereço de rede entra neles embaralhado e some em até um dia.</li>
        </ul>
        <p>Fotos e desenhos vão para a IA na hora e não ficam guardados. O arquivo PDF não sai do seu aparelho: só o texto dele segue. O áudio também não fica guardado aqui.</p>
      </Parte>
      <Parte t="Para que serve">
        <p>Só para o OVI funcionar para você: responder, lembrar do que você pediu e manter sua conta segura. Não há anúncios, rastreadores nem venda de dados.</p>
      </Parte>
      <Parte t="Quem mais recebe algo">
        <ul>
          <li><strong>A inteligência artificial{ia ? ` (${ia})` : ''}:</strong> suas mensagens, o que você anexar, suas memórias e seu nome, para gerar as respostas.{ativo?.provedor === 'gemini' && ' No plano gratuito do Gemini, o Google pode usar esse conteúdo para melhorar os produtos dele: não envie nada confidencial.'}</li>
          <li><strong>Seu navegador:</strong> quando você fala, ele pode mandar o áudio à empresa dele (Google, Apple ou Microsoft) para virar texto.</li>
          <li><strong>Clima e mapa:</strong> a cidade ou a posição arredondada vai para a Open-Meteo; o lugar procurado, para o OpenStreetMap; a região na tela, para o OpenFreeMap.</li>
          <li><strong>Gmail e Google Agenda:</strong> só se você conectar, e só quando você pede ou marca numa rotina. O que for lido vai para a inteligência artificial. Enviar ou criar algo depende do seu toque. Dá para desconectar em Configurações.</li>
          <li><strong>Pesquisas, notícias, páginas e preços:</strong> o que você procura vai para o Google ou a Tavily; a loja ou o site aberto recebe só o pedido da página, sem nada seu.</li>
          <li><strong>Notificações:</strong> passam cifradas pelo serviço do seu navegador (Google, Apple, Mozilla ou Microsoft). No app do iPhone, os lembretes ficam marcados no próprio aparelho.</li>
          <li><strong>Hospedagem e banco de dados:</strong> guardam e entregam tudo isso, e podem ficar fora do Brasil.</li>
        </ul>
        <p>Quem administra este OVI vê seu nome, e-mail, quantas mensagens você usou no dia e as respostas que você denunciar. O app não mostra suas conversas a mais ninguém, mas quem administra o banco de dados tem acesso técnico a ele.</p>
      </Parte>
      <Parte t="Seus direitos">
        <p>Pela Lei Geral de Proteção de Dados (LGPD) você pode, sozinho e quando quiser:</p>
        <ul>
          <li>ver, corrigir e apagar memórias, conversas e perfil;</li>
          <li>baixar tudo o que é seu, em Perfil → Baixar tudo o que é meu;</li>
          <li>desligar a memória automática, em Assistente;</li>
          <li><a href="/excluir-conta">excluir a conta</a>, em Perfil. Ela some na hora, com tudo dentro. Cópias de segurança da hospedagem podem levar algum tempo para expirar.</li>
        </ul>
        <p>Seus dados ficam guardados enquanto a conta existir. {contato ? <>Dúvidas ou pedidos: <strong>{contato}</strong>.</> : 'Para dúvidas ou outros pedidos, fale com quem criou seu acesso.'}</p>
      </Parte>
      <Parte t="Bom senso">
        <p>O OVI é uma inteligência artificial e pode errar. Não use as respostas como orientação médica, jurídica ou financeira. Menores de 18 anos precisam da autorização de um responsável.</p>
      </Parte>
    </main>
  )
}
