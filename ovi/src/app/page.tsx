import { situacaoAcesso } from '@/lib/servidor/acesso'
import { configDoSistema, provedorAtivo } from '@/lib/servidor/config'
import { emailAtivo } from '@/lib/servidor/email'
import { PROVEDORES } from '@/lib/servidor/ia/catalogo'
import { App } from '@/componentes/App'
import { Entrada } from '@/componentes/Entrada'

export const dynamic = 'force-dynamic'

export default async function Pagina() {
  const s = await situacaoAcesso()
  if (s.tipo === 'ok') return <App />
  const config = s.tipo === 'configurar_senha' ? null : await configDoSistema()
  const ativo = config && (await provedorAtivo(config).catch(() => null))
  const ia = PROVEDORES.find((p) => p.id === ativo?.provedor)?.nome ?? 'conectada a este OVI'
  return <Entrada ia={ia} situacao={s.tipo} cadastro={config?.cadastro ?? 'fechado'} porEmail={emailAtivo()} />
}
