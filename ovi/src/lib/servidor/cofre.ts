import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { db, pastaDados } from './db'
import { ErroOvi } from './erros'
import type { SituacaoChave } from '@/lib/tipos'

// Chaves digitadas em Ajustes ficam cifradas (AES-256-GCM) no banco e nunca voltam ao navegador.

export const VARIAVEIS: Record<string, string> = {
  anthropic: 'ANTHROPIC_API_KEY',
  openai: 'OPENAI_API_KEY',
  gemini: 'GEMINI_API_KEY',
  groq: 'GROQ_API_KEY',
  openrouter: 'OPENROUTER_API_KEY',
  vercel: 'AI_GATEWAY_API_KEY',
  local: 'OVI_LOCAL_API_KEY',
  voz: 'OVI_VOZ_API_KEY',
  tavily: 'TAVILY_API_KEY',
  google_id: 'GOOGLE_CLIENT_ID',
  google_segredo: 'GOOGLE_CLIENT_SECRET',
}

function mestra(): Buffer {
  let s = process.env.OVI_SEGREDO
  if (!s) {
    if (process.env.DATABASE_URL)
      throw new ErroOvi('sem_segredo', 'Defina OVI_SEGREDO (um texto longo e aleatório) para guardar chaves com DATABASE_URL.', 503)
    const arq = path.join(pastaDados(), 'segredo.key')
    if (!fs.existsSync(arq)) {
      fs.mkdirSync(pastaDados(), { recursive: true, mode: 0o700 })
      fs.writeFileSync(arq, randomBytes(32).toString('hex'), { mode: 0o600 })
    }
    s = fs.readFileSync(arq, 'utf8').trim()
  }
  return createHash('sha256').update(s).digest()
}

export function cifrar(texto: string): string {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', mestra(), iv)
  const corpo = Buffer.concat([c.update(texto, 'utf8'), c.final()])
  return Buffer.concat([iv, c.getAuthTag(), corpo]).toString('base64')
}

export function decifrar(valor: string): string {
  const b = Buffer.from(valor, 'base64')
  const d = createDecipheriv('aes-256-gcm', mestra(), b.subarray(0, 12))
  d.setAuthTag(b.subarray(12, 28))
  return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8')
}

export async function guardarChave(nome: string, valor: string) {
  if (!(nome in VARIAVEIS)) throw new ErroOvi('invalido', 'Chave desconhecida.')
  const banco = await db()
  const limpo = valor.trim()
  if (!limpo) return void (await banco.query('delete from ovi_segredos where nome=$1', [nome]))
  if (/\s|[^\x21-\x7e]/.test(limpo)) throw new ErroOvi('invalido', 'Essa chave tem espaços ou caracteres inválidos.')
  await banco.query(
    `insert into ovi_segredos (nome, valor, final) values ($1,$2,$3)
     on conflict (nome) do update set valor=excluded.valor, final=excluded.final`,
    [nome, cifrar(limpo), limpo.length >= 12 ? limpo.slice(-4) : ''],
  )
}

export async function lerChave(nome: string): Promise<string> {
  const { rows } = await (await db()).query<{ valor: string }>('select valor from ovi_segredos where nome=$1', [nome])
  if (rows[0]) {
    try { return decifrar(rows[0].valor) } catch (e) {
      if (e instanceof ErroOvi) throw e
      throw new ErroOvi('segredo_mudou', 'Não consegui abrir a chave salva (o OVI_SEGREDO mudou?). Cole a chave de novo em Ajustes.', 409)
    }
  }
  return process.env[VARIAVEIS[nome]]?.trim() ?? ''
}

export async function situacaoChaves(): Promise<Record<string, SituacaoChave>> {
  const { rows } = await (await db()).query<{ nome: string; final: string }>('select nome, final from ovi_segredos')
  const salvas = new Map(rows.map((r) => [r.nome, r.final]))
  return Object.fromEntries(
    Object.entries(VARIAVEIS).map(([nome, env]) => [
      nome,
      salvas.has(nome)
        ? { definida: true, origem: 'app' as const, final: salvas.get(nome)! }
        : { definida: !!process.env[env], origem: process.env[env] ? ('ambiente' as const) : null, final: '' },
    ]),
  )
}
