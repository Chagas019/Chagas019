import { situacaoAcesso } from '@/lib/servidor/acesso'
import { configDoSistema } from '@/lib/servidor/config'
import { emailAtivo } from '@/lib/servidor/email'
import { App } from '@/componentes/App'
import { Entrada } from '@/componentes/Entrada'

export const dynamic = 'force-dynamic'

export default async function Pagina() {
  const s = await situacaoAcesso()
  if (s.tipo === 'ok') return <App />
  return <Entrada situacao={s.tipo} cadastro={s.tipo === 'configurar_senha' ? 'fechado' : (await configDoSistema()).cadastro} porEmail={emailAtivo()} />
}
