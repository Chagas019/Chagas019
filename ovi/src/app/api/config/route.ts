import { z } from 'zod'
import { corpo, rota, temSenha } from '@/lib/servidor/acesso'
import { guardarChave, situacaoChaves, VARIAVEIS } from '@/lib/servidor/cofre'
import { esquemaConfig, lerConfig, provedorAtivo, salvarConfig } from '@/lib/servidor/config'
import { PROVEDORES } from '@/lib/servidor/ia/catalogo'
import type { Config, RespostaConfig } from '@/lib/tipos'

async function resumo(): Promise<RespostaConfig> {
  const config = await lerConfig()
  const chaves = await situacaoChaves()
  const ativo = await provedorAtivo(config)
  return {
    config, chaves, ativo,
    provedores: PROVEDORES.map(({ id, nome, modeloPadrao, ondePegar }) => ({ id, nome, modeloPadrao, ondePegar, env: VARIAVEIS[id] })),
    pesquisa: ativo?.provedor === 'anthropic'
      ? { disponivel: true, via: 'pesquisa nativa do Claude' }
      : { disponivel: chaves.tavily.definida, via: 'Tavily' },
    protegidoPorSenha: temSenha(),
  }
}

export const GET = rota(() => resumo())
/** Recebe a configuração inteira e, opcionalmente, chaves novas (texto vazio apaga a chave salva). */
export const PUT = rota(async (req) => {
  const p = await corpo(req, z.object({ config: esquemaConfig.optional(), chaves: z.record(z.string(), z.string().max(500)).optional() }))
  for (const [nome, valor] of Object.entries(p.chaves ?? {})) await guardarChave(nome, valor)
  if (p.config) await salvarConfig(p.config as Config)
  return resumo()
})
