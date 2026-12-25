import { z } from 'zod'
import { db } from './db'
import { situacaoChaves } from './cofre'
import { PROVEDORES } from './ia/catalogo'
import type { Config, IdProvedor } from '@/lib/tipos'

const idProvedor = z.enum(['anthropic', 'openai', 'gemini', 'groq', 'openrouter', 'vercel', 'local'])
const url = z.union([z.literal(''), z.url({ protocol: /^https?$/ })])
const curto = z.string().trim().max(120)

export const esquemaConfig = z.object({
  provedor: z.union([z.literal('auto'), idProvedor]).default('auto'),
  modelos: z.partialRecord(idProvedor, curto).default({}),
  urlLocal: url.default(''),
  personalidade: z
    .object({
      nome: z.string().trim().min(1).max(30).default('OVI'),
      humor: z.enum(['serio', 'equilibrado', 'brincalhao']).default('brincalhao'),
      tamanho: z.enum(['curto', 'medio', 'detalhado']).default('medio'),
      instrucoes: z.string().max(2000).default(''),
    })
    .prefault({}),
  voz: z
    .object({
      ouvir: z.enum(['navegador', 'servidor']).default('navegador'),
      falar: z.enum(['navegador', 'servidor']).default('navegador'),
      responderEmVoz: z.boolean().default(false),
      conversaContinua: z.boolean().default(true),
      volume: z.number().min(0).max(1).default(1),
      velocidade: z.number().min(0.5).max(2).default(1.05),
      vozNavegador: z.string().max(200).default(''),
      provedor: z.enum(['openai', 'groq', 'personalizado']).default('openai'),
      urlPersonalizada: url.default(''),
      modeloOuvir: curto.default(''),
      modeloFalar: curto.default(''),
      vozServidor: curto.default(''),
    })
    .prefault({}),
  animacoes: z.boolean().default(true),
  memoriaAutomatica: z.boolean().default(true),
})

export async function lerConfig(): Promise<Config> {
  const { rows } = await (await db()).query<{ valor: unknown }>(`select valor from ovi_config where chave='geral'`)
  const lida = esquemaConfig.safeParse(rows[0]?.valor ?? {})
  return (lida.success ? lida.data : esquemaConfig.parse({})) as Config
}

export async function salvarConfig(c: Config) {
  await (await db()).query(
    `insert into ovi_config (chave, valor) values ('geral', $1) on conflict (chave) do update set valor=excluded.valor`,
    [JSON.stringify(c)],
  )
}

export const urlLocal = (c: Config) => c.urlLocal || process.env.OVI_LOCAL_URL || ''

/** Provedor em uso: o escolhido, ou o primeiro que tiver chave. */
export async function provedorAtivo(c: Config): Promise<{ provedor: IdProvedor; modelo: string } | null> {
  const chaves = await situacaoChaves()
  const pronto = (id: IdProvedor) => (id === 'local' ? !!urlLocal(c) : chaves[id].definida)
  const id = c.provedor === 'auto' ? PROVEDORES.find((p) => pronto(p.id))?.id : pronto(c.provedor) ? c.provedor : undefined
  if (!id) return null
  const padrao = PROVEDORES.find((p) => p.id === id)!.modeloPadrao
  return { provedor: id, modelo: c.modelos[id] || process.env.OVI_MODELO || padrao }
}
