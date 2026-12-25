import { z } from 'zod'
import type { Usuario } from './acesso'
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
  /** Só guarda memórias sozinho se a pessoa disser que quer. */
  memoriaAutomatica: z.boolean().default(false),
  tema: z.enum(['escuro', 'claro', 'automatico']).default('escuro'),
  /** Já viu as boas-vindas. */
  apresentado: z.boolean().default(false),
  /** Já leu para onde vai o áudio e aceitou usar o microfone. */
  aceitouVoz: z.boolean().default(false),
  /** Quem pode criar conta. */
  cadastro: z.enum(['convite', 'aberto', 'fechado']).default('convite'),
  limiteDiario: z.number().int().min(1).max(2000).default(50),
})

// Valem para todos e só o dono muda: envolvem a chave de IA dele e endereços que o servidor acessa.
const DO_SISTEMA = ['provedor', 'modelos', 'urlLocal', 'cadastro', 'limiteDiario'] as const
const VOZ_DO_SISTEMA = ['provedor', 'urlPersonalizada', 'modeloOuvir', 'modeloFalar', 'vozServidor'] as const
const pegar = <T extends object, K extends keyof T>(o: T, ks: readonly K[]) => Object.fromEntries(ks.map((k) => [k, o[k]])) as Pick<T, K>
const interpretar = (v: unknown) => { const r = esquemaConfig.safeParse(v ?? {}); return (r.success ? r.data : esquemaConfig.parse({})) as Config }

export async function configDoSistema(): Promise<Config> {
  return interpretar((await (await db()).query<{ valor: unknown }>(`select valor from ovi_config where chave='geral'`)).rows[0]?.valor)
}

/** Preferências da pessoa por cima do que é do sistema. */
export async function lerConfig(eu: Usuario): Promise<Config> {
  const sistema = await configDoSistema()
  // Antes das contas, tudo ficava em "geral": o dono herda as preferências de lá.
  const minha = eu.preferencias ? interpretar(eu.preferencias) : eu.papel === 'dono' ? sistema : interpretar({})
  return { ...minha, ...pegar(sistema, DO_SISTEMA), voz: { ...minha.voz, ...pegar(sistema.voz, VOZ_DO_SISTEMA) } }
}

export async function salvarConfig(eu: Usuario, c: Config) {
  const banco = await db()
  await banco.query('update ovi_usuarios set preferencias=$2 where id=$1', [eu.id, JSON.stringify(c)])
  eu.preferencias = c
  if (eu.papel === 'dono')
    await banco.query(`insert into ovi_config (chave, valor) values ('geral', $1) on conflict (chave) do update set valor=excluded.valor`, [JSON.stringify(c)])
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
