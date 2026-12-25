import { situacaoAcesso } from '@/lib/servidor/acesso'
import { App } from '@/componentes/App'
import { Entrada } from '@/componentes/Entrada'

export const dynamic = 'force-dynamic'

export default async function Pagina() {
  const s = await situacaoAcesso()
  return s === 'ok' ? <App /> : <Entrada semSenha={s === 'configurar_senha'} />
}
