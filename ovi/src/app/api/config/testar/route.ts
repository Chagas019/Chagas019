import { rota, soDono } from '@/lib/servidor/acesso'
import { lerConfig } from '@/lib/servidor/config'
import { traduzirErro } from '@/lib/servidor/erros'
import { iaAtiva } from '@/lib/servidor/ia'

export const maxDuration = 120

/** Faz uma chamada real e curta ao provedor ativo. */
export const POST = rota(async (_req, _ctx, eu) => {
  soDono(eu)
  const ia = await iaAtiva(await lerConfig(eu))
  const inicio = Date.now()
  let texto = ''
  try {
    for await (const e of ia.ia.conversar({
      modelo: ia.modelo, chave: ia.chave, baseUrl: ia.baseUrl,
      sistemaFixo: 'Você é o OVI, um assistente bem-humorado.', sistemaVariavel: 'Isto é um teste de conexão.',
      historico: [{ papel: 'user', texto: 'Diga em até oito palavras que você está funcionando.' }],
      ferramentas: [], executar: async () => ({ texto: '' }), sinal: AbortSignal.timeout(100_000),
    })) if (e.tipo === 'texto') texto += e.texto
  } catch (e) { throw traduzirErro(e, ia.nome) }
  return { texto: texto.replace(/<think>[\s\S]*?<\/think>/g, '').trim(), modelo: ia.modelo, provedor: ia.nome, ms: Date.now() - inicio }
})
