// Banco de dados com a mesma interface assíncrona para SQLite (local) e PostgreSQL (nuvem).
// DATABASE_URL definido → PostgreSQL; senão → SQLite em DATA_DIR.
import { config } from './config.js';

export const now = () => new Date().toISOString();
export function json(v, fallback) {
  if (v == null) return fallback;
  if (typeof v === 'object') return v;
  try { return JSON.parse(v); } catch { return fallback; }
}

const isPg = !!process.env.DATABASE_URL;
export const dialect = isPg ? 'pg' : 'sqlite';
let impl;

const SCHEMA = (pg) => {
  const id = pg ? 'BIGSERIAL PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT';
  const real = pg ? 'DOUBLE PRECISION' : 'REAL';
  return `
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, created_at TEXT NOT NULL, expires_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS streams (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, kind TEXT NOT NULL, source_url TEXT, title TEXT NOT NULL,
  status TEXT NOT NULL, desired TEXT NOT NULL DEFAULT 'run', error TEXT, note TEXT, rights_confirmed INTEGER NOT NULL DEFAULT 0,
  settings TEXT NOT NULL DEFAULT '{}', meta TEXT NOT NULL DEFAULT '{}', started_at TEXT, ended_at TEXT,
  captured_s ${real} NOT NULL DEFAULT 0, analyzed_s ${real} NOT NULL DEFAULT 0, run_count INTEGER NOT NULL DEFAULT 0,
  rtmp_port INTEGER, rtmp_key TEXT, preview_at TEXT, topic TEXT, finalized INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS segments (
  id ${id}, stream_id TEXT NOT NULL REFERENCES streams(id) ON DELETE CASCADE, run INTEGER NOT NULL, file TEXT NOT NULL,
  start_s ${real} NOT NULL, end_s ${real} NOT NULL, status TEXT NOT NULL DEFAULT 'captured', has_audio INTEGER NOT NULL DEFAULT 1,
  features TEXT, transcript TEXT, error TEXT, created_at TEXT NOT NULL, UNIQUE(stream_id, file));
CREATE INDEX IF NOT EXISTS idx_segments_stream ON segments(stream_id, start_s);
CREATE TABLE IF NOT EXISTS moments (
  id TEXT PRIMARY KEY, stream_id TEXT NOT NULL REFERENCES streams(id) ON DELETE CASCADE, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  start_s ${real} NOT NULL, end_s ${real} NOT NULL, score INTEGER NOT NULL, category TEXT NOT NULL, title TEXT NOT NULL, description TEXT NOT NULL, reason TEXT NOT NULL,
  signals TEXT NOT NULL DEFAULT '[]', keywords TEXT NOT NULL DEFAULT '[]', method TEXT NOT NULL, is_top INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'detected', error TEXT, clip_path TEXT, thumb_path TEXT, clip_src_start ${real}, clip_src_end ${real},
  width INTEGER, height INTEGER, edit TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS idx_moments_stream ON moments(stream_id);
CREATE INDEX IF NOT EXISTS idx_moments_user ON moments(user_id, created_at);
CREATE TABLE IF NOT EXISTS exports (
  id TEXT PRIMARY KEY, moment_id TEXT NOT NULL REFERENCES moments(id) ON DELETE CASCADE, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  preset TEXT NOT NULL, width INTEGER NOT NULL, height INTEGER NOT NULL, is_preview INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'queued',
  path TEXT, bytes BIGINT, error TEXT, edit TEXT NOT NULL, created_at TEXT NOT NULL, finished_at TEXT);
CREATE TABLE IF NOT EXISTS jobs (
  id ${id}, type TEXT NOT NULL, ref TEXT, payload TEXT NOT NULL DEFAULT '{}', status TEXT NOT NULL DEFAULT 'queued', attempts INTEGER NOT NULL DEFAULT 0,
  run_after TEXT NOT NULL, error TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status, run_after);
CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL);`;
};

if (isPg) {
  const pg = (await import('pg')).default;
  pg.types.setTypeParser(20, (v) => Number(v)); // int8
  pg.types.setTypeParser(1700, (v) => Number(v)); // numeric
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false },
    max: Number(process.env.DATABASE_POOL || 5),
  });
  pool.on('error', (e) => console.error('[db]', e.message));
  const conv = (sql) => { let i = 0; return sql.replace(/\?/g, () => `$${++i}`); };
  impl = {
    async all(sql, args) { return (await pool.query(conv(sql), args)).rows; },
    async run(sql, args) { const r = await pool.query(conv(sql), args); return { changes: r.rowCount, rows: r.rows }; },
    async exec(sql) { await pool.query(sql); },
  };
} else {
  const { DatabaseSync } = await import('node:sqlite');
  const sdb = new DatabaseSync(config.dbPath);
  sdb.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 8000; PRAGMA foreign_keys = ON;');
  const norm = (args) => args.map((a) => (typeof a === 'boolean' ? (a ? 1 : 0) : a === undefined ? null : a));
  impl = {
    async all(sql, args) { return sdb.prepare(sql).all(...norm(args)); },
    async run(sql, args) {
      if (/\breturning\b/i.test(sql)) { const rows = sdb.prepare(sql).all(...norm(args)); return { changes: rows.length, rows }; }
      const r = sdb.prepare(sql).run(...norm(args)); return { changes: Number(r.changes), rows: [] };
    },
    async exec(sql) { sdb.exec(sql); },
  };
}
await impl.exec(SCHEMA(isPg));

export const db = {
  all: (sql, ...args) => impl.all(sql, args),
  get: async (sql, ...args) => (await impl.all(sql, args))[0],
  run: (sql, ...args) => impl.run(sql, args),
};

export async function kvSet(key, value) {
  await db.run('INSERT INTO kv(key,value,updated_at) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at', key, JSON.stringify(value), now());
}
export async function kvGet(key) {
  const row = await db.get('SELECT value, updated_at FROM kv WHERE key=?', key);
  return row ? { value: json(row.value, null), updated_at: row.updated_at } : null;
}

// ---- Fila de jobs (processamento em segundo plano) ----
export async function enqueue(type, ref, payload = {}, delayMs = 0) {
  const t = now();
  const r = await db.run('INSERT INTO jobs(type, ref, payload, status, run_after, created_at, updated_at) VALUES(?,?,?,?,?,?,?) RETURNING id',
    type, ref, JSON.stringify(payload), 'queued', new Date(Date.now() + delayMs).toISOString(), t, t);
  return r.rows[0]?.id;
}
export async function claimJob(types) {
  const t = now();
  const ph = types.map(() => '?').join(',');
  const lock = isPg ? ' FOR UPDATE SKIP LOCKED' : '';
  const r = await db.run(`UPDATE jobs SET status='running', attempts=attempts+1, updated_at=?
    WHERE id = (SELECT id FROM jobs WHERE status='queued' AND run_after <= ? AND type IN (${ph}) ORDER BY run_after, id LIMIT 1${lock})
    RETURNING *`, t, t, ...types);
  const row = r.rows[0];
  return row ? { ...row, payload: json(row.payload, {}) } : null;
}
export const finishJob = (id) => db.run("UPDATE jobs SET status='done', updated_at=? WHERE id=?", now(), id);
export const retryJob = (id, delayMs, error) => db.run("UPDATE jobs SET status='queued', run_after=?, error=?, updated_at=? WHERE id=?",
  new Date(Date.now() + delayMs).toISOString(), error || null, now(), id);
export const failJob = (id, error) => db.run("UPDATE jobs SET status='failed', error=?, updated_at=? WHERE id=?", String(error).slice(0, 2000), now(), id);
export const requeueStale = () => db.run("UPDATE jobs SET status='queued', updated_at=? WHERE status='running'", now());
