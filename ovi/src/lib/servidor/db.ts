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

  // Contas. Só acrescenta: nenhuma tabela ou coluna antiga muda, e a versão anterior do app continua funcionando sobre este banco.
  `create table if not exists ovi_usuarios (
     id text primary key, nome text not null default '', email text unique, senha text, recuperacao text,
     papel text not null default 'membro', preferencias jsonb, aceite_em timestamptz,
     criado_em timestamptz not null default now())`,
  `insert into ovi_usuarios (id, papel) values ('dono', 'dono') on conflict do nothing`,
  `create table if not exists ovi_sessoes (
     token text primary key, usuario_id text not null references ovi_usuarios(id) on delete cascade,
     aparelho text not null default '', criado_em timestamptz not null default now(),
     visto_em timestamptz not null default now(), expira_em timestamptz not null)`,
  `create index if not exists ovi_sessoes_usuario on ovi_sessoes (usuario_id)`,
  `create table if not exists ovi_convites (codigo text primary key, criado_em timestamptz not null default now(), expira_em timestamptz not null)`,
  `create table if not exists ovi_redefinicoes (
     token text primary key, usuario_id text not null references ovi_usuarios(id) on delete cascade, expira_em timestamptz not null)`,
  `create table if not exists ovi_limites (chave text primary key, n integer not null, expira_em timestamptz not null)`,
  `alter table ovi_mensagens add column if not exists anexo jsonb`,
  ...['conversas', 'memorias', 'itens', 'habitos'].flatMap((t) => [
    `alter table ovi_${t} add column if not exists usuario_id text references ovi_usuarios(id) on delete cascade`,
    // O que existia antes das contas é de quem já usava: o dono.
    `update ovi_${t} set usuario_id='dono' where usuario_id is null`,
    `create index if not exists ovi_${t}_usuario on ovi_${t} (usuario_id)`,
  ]),
  // Versão 3: segundo plano, confirmações, registro de ações, preços, rotinas e conta Google. Só acrescenta.
  `alter table ovi_itens add column if not exists empurrado_em timestamptz`,
  `create table if not exists ovi_push (
     endpoint text primary key, usuario_id text not null references ovi_usuarios(id) on delete cascade,
     p256dh text not null, auth text not null, criado_em timestamptz not null default now())`,
  `create table if not exists ovi_acoes (
     id text primary key, usuario_id text not null references ovi_usuarios(id) on delete cascade,
     nome text not null, resumo text not null, ok boolean not null, origem text not null, criado_em timestamptz not null default now())`,
  `create index if not exists ovi_acoes_usuario on ovi_acoes (usuario_id, criado_em desc)`,
  `create table if not exists ovi_pendentes (
     id text primary key, usuario_id text not null references ovi_usuarios(id) on delete cascade,
     tipo text not null, dados jsonb not null, situacao text not null default 'pendente',
     criado_em timestamptz not null default now(), expira_em timestamptz not null)`,
  `create index if not exists ovi_pendentes_usuario on ovi_pendentes (usuario_id, situacao)`,
  `create table if not exists ovi_precos (
     id text primary key, usuario_id text not null references ovi_usuarios(id) on delete cascade,
     nome text not null, url text not null, moeda text not null default 'BRL', alvo double precision,
     preco double precision, historico jsonb not null default '[]', erro text not null default '',
     proxima timestamptz not null default now(), verificado_em timestamptz, criado_em timestamptz not null default now())`,
  `create index if not exists ovi_precos_proxima on ovi_precos (proxima)`,
  `create table if not exists ovi_rotinas (
     id text primary key, usuario_id text not null references ovi_usuarios(id) on delete cascade,
     titulo text not null, pedido text not null, hora text not null, dias text not null default '0123456', fuso text not null,
     ativa boolean not null default true, proxima timestamptz not null, ultima timestamptz, erro text not null default '',
     conversa_id text, criado_em timestamptz not null default now())`,
  `create index if not exists ovi_rotinas_proxima on ovi_rotinas (proxima) where ativa`,
  `create table if not exists ovi_google (
     usuario_id text primary key references ovi_usuarios(id) on delete cascade,
     email text not null, renovar text not null, acesso text not null, expira_em timestamptz not null, criado_em timestamptz not null default now())`,
  `create table if not exists ovi_ligacoes (
     estado text primary key, usuario_id text not null references ovi_usuarios(id) on delete cascade, verificador text not null, expira_em timestamptz not null)`,
  // Versão 4: denúncias de respostas. Só acrescenta.
  `create table if not exists ovi_denuncias (
     id text primary key, usuario_id text not null references ovi_usuarios(id) on delete cascade,
     mensagem_id text not null, motivo text not null, detalhe text not null default '', texto text not null,
     criado_em timestamptz not null default now(), unique (usuario_id, mensagem_id))`,
  // Versão 5: o cadastro passa a ser aberto. Só nesta passagem: depois vale o que o dono escolher.
  `update ovi_config set valor = jsonb_set(valor, '{cadastro}', '"aberto"')
     where chave='geral' and valor->>'cadastro' = 'convite' and coalesce((select v.valor::text::int from ovi_config v where v.chave='versao'), 0) < 5`,
  `insert into ovi_config (chave, valor) values ('versao', '5') on conflict (chave) do update set valor=excluded.valor`,
]
const VERSAO = 5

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
    const pool = new Pool({ connectionString: process.env.DATABASE_URL.replace(/sslmode=(require|prefer|verify-ca)\b/, 'sslmode=verify-full'), max: 5 })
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
  // Banco em dia: uma consulta só. Senão, aplica tudo (cada comando pode ser repetido sem estrago).
  const versao = await banco.query<{ valor: number }>(`select valor from ovi_config where chave='versao'`).then((r) => Number(r.rows[0]?.valor ?? 0), () => 0)
  if (versao >= VERSAO) return banco
  // No Postgres vai num pedido só: vira uma transação, e a trava impede dois servidores de migrarem ao mesmo tempo.
  if (process.env.DATABASE_URL) await banco.query(['select pg_advisory_xact_lock(684213)', ...ESQUEMA].join(';\n'))
  else for (const sql of ESQUEMA) await banco.query(sql)
  return banco
}

const g = globalThis as { __oviBanco?: Promise<Banco> }
export function db(): Promise<Banco> {
  g.__oviBanco ??= abrir().catch((e) => { g.__oviBanco = undefined; throw e })
  return g.__oviBanco
}

export const novoId = () => crypto.randomUUID()
