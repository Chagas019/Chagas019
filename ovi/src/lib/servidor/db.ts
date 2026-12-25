import fs from 'node:fs'
import path from 'node:path'
import { ErroOvi } from './erros'

// Um só dialeto (PostgreSQL) em dois lugares:
//  - sem DATABASE_URL: PGlite, o Postgres embutido, gravado na pasta ./dados
//  - com DATABASE_URL: qualquer Postgres (Neon, Supabase, Render...)

export interface Banco {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>
}

export const pastaDados = () => path.resolve(/*turbopackIgnore: true*/ process.env.OVI_DADOS || path.join(/*turbopackIgnore: true*/ process.cwd(), 'dados'))

const ESQUEMA = [
  `create table if not exists ovi_conversas (
     id text primary key, titulo text not null,
     criado_em timestamptz not null default now(), atualizado_em timestamptz not null default now())`,
  `create table if not exists ovi_mensagens (
     id text primary key, ordem bigserial,
     conversa_id text not null references ovi_conversas(id) on delete cascade,
     papel text not null, texto text not null,
     acoes jsonb not null default '[]', fontes jsonb not null default '[]',
     criado_em timestamptz not null default now())`,
  `create index if not exists ovi_mensagens_conversa on ovi_mensagens (conversa_id, ordem)`,
  `create table if not exists ovi_memorias (
     id text primary key, conteudo text not null, categoria text not null default 'outro',
     criado_em timestamptz not null default now())`,
  `create table if not exists ovi_itens (
     id text primary key, tipo text not null, titulo text not null, detalhes text not null default '',
     lista text not null default '', quando timestamptz,
     concluido boolean not null default false, avisado boolean not null default false,
     criado_em timestamptz not null default now())`,
  `create table if not exists ovi_habitos (id text primary key, nome text not null, criado_em timestamptz not null default now())`,
  `create table if not exists ovi_habitos_dias (
     habito_id text not null references ovi_habitos(id) on delete cascade, dia text not null, primary key (habito_id, dia))`,
  `create table if not exists ovi_config (chave text primary key, valor jsonb not null)`,
  `create table if not exists ovi_segredos (nome text primary key, valor text not null, final text not null)`,
]

function travar(pasta: string) {
  // Dois processos no mesmo PGlite corrompem os dados; o segundo é recusado.
  const arquivo = path.join(pasta, 'em-uso.pid')
  const pid = Number(fs.existsSync(arquivo) ? fs.readFileSync(arquivo, 'utf8') : 0)
  if (pid && pid !== process.pid) {
    let vivo = false
    try { process.kill(pid, 0); vivo = true } catch { /* processo já morreu */ }
    if (vivo) throw new ErroOvi('banco_em_uso', `Outro OVI (processo ${pid}) já está aberto com estes dados. Feche-o primeiro.`, 503)
  }
  fs.writeFileSync(arquivo, String(process.pid))
}

async function abrir(): Promise<Banco> {
  let banco: Banco
  if (process.env.DATABASE_URL) {
    const { Pool } = (await import('pg')).default
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
    pool.on('error', (e) => console.error('[ovi] banco', e.message))
    banco = pool as unknown as Banco
  } else {
    if (process.env.VERCEL) throw new ErroOvi('sem_banco', 'Na Vercel, defina DATABASE_URL com um Postgres: lá não há disco permanente.', 503)
    const pasta = pastaDados()
    fs.mkdirSync(pasta, { recursive: true, mode: 0o700 })
    travar(pasta)
    const { PGlite } = await import('@electric-sql/pglite')
    banco = (await PGlite.create(path.join(pasta, 'pg'))) as unknown as Banco
  }
  for (const sql of ESQUEMA) await banco.query(sql)
  return banco
}

const g = globalThis as { __oviBanco?: Promise<Banco> }
export function db(): Promise<Banco> {
  g.__oviBanco ??= abrir().catch((e) => { g.__oviBanco = undefined; throw e })
  return g.__oviBanco
}

export const novoId = () => crypto.randomUUID()
