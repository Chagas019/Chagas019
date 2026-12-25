import { z } from 'zod'
import { comContas, corpo, rota, soDono, type Usuario } from '@/lib/servidor/acesso'
import { guardarChave, situacaoChaves, VARIAVEIS } from '@/lib/servidor/cofre'
import { esquemaConfig, lerConfig, provedorAtivo, salvarConfig } from '@/lib/servidor/config'
import { emailAtivo } from '@/lib/servidor/email'
import { usadasHoje } from '@/lib/servidor/limites'
import { PROVEDORES } from '@/lib/servidor/ia/catalogo'
import type { Config, RespostaConfig } from '@/lib/tipos'

async function resumo(eu: Usuario): Promise<RespostaConfig> {
  const config = await lerConfig(eu)
  const chaves = await situacaoChaves()
  const ativo = await provedorAtivo(config)
  const dono = eu.papel === 'dono'
  return {
    // Quem não administra vê qual IA responde, mas não chaves nem endereços do servidor.
    config: dono ? config : { ...config, urlLocal: '', modelos: {}, voz: { ...config.voz, urlPersonalizada: '' } },
    chaves: dono ? chaves : {}, ativo,
    provedores: (dono ? PROVEDORES : PROVEDORES.filter((p) => p.id === ativo?.provedor)).map(({ id, nome, modeloPadrao, ondePegar }) => ({ id, nome, modeloPadrao, ondePegar, env: VARIAVEIS[id] })),
    pesquisa: ativo?.provedor === 'anthropic'
      ? { disponivel: true, via: 'pesquisa nativa do Claude' }
      : { disponivel: chaves.tavily.definida || chaves.gemini.definida, via: chaves.tavily.definida ? 'Tavily' : 'Google, pela chave do Gemini' },
    eu: { nome: eu.nome, email: eu.email, papel: eu.papel, comConta: comContas() },
    uso: dono ? null : { hoje: await usadasHoje(eu.id), maximo: config.limiteDiario },
    emailAtivo: emailAtivo(),
  }
}

export const GET = rota(async (_req, _ctx, eu) => resumo(eu))
/** Recebe a configuração inteira e, opcionalmente, chaves novas (texto vazio apaga a chave salva). */
export const PUT = rota(async (req, _ctx, eu) => {
  const p = await corpo(req, z.object({ config: esquemaConfig.optional(), chaves: z.record(z.string(), z.string().max(500)).optional() }))
  if (p.chaves) soDono(eu)
  for (const [nome, valor] of Object.entries(p.chaves ?? {})) await guardarChave(nome, valor)
  if (p.config) await salvarConfig(eu, p.config as Config)
  return resumo(eu)
})
