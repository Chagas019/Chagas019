import { DatabaseSync } from 'node:sqlite';
import { config } from './config.js';

export const db = new DatabaseSync(config.dbPath);
db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 8000; PRAGMA foreign_keys = ON;');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS streams (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,              -- youtube | twitch | url | file | rtmp
  source_url TEXT,
  title TEXT NOT NULL,
  status TEXT NOT NULL,            -- pending | connecting | waiting | live | ended | stopped | error
  desired TEXT NOT NULL DEFAULT 'run', -- run | stop
  error TEXT,
  note TEXT,
  rights_confirmed INTEGER NOT NULL DEFAULT 0,
  settings TEXT NOT NULL DEFAULT '{}',
  meta TEXT NOT NULL DEFAULT '{}',
  started_at TEXT,
  ended_at TEXT,
  captured_s REAL NOT NULL DEFAULT 0,
  analyzed_s REAL NOT NULL DEFAULT 0,
  run_count INTEGER NOT NULL DEFAULT 0,
  rtmp_port INTEGER,
  rtmp_key TEXT,
  preview_at TEXT,
  topic TEXT,
  finalized INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS segments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stream_id TEXT NOT NULL REFERENCES streams(id) ON DELETE CASCADE,
  run INTEGER NOT NULL,
  file TEXT NOT NULL,
  start_s REAL NOT NULL,
  end_s REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'captured', -- captured | transcribed | analyzed | error
  has_audio INTEGER NOT NULL DEFAULT 1,
  features TEXT,
  transcript TEXT,
  error TEXT,
  created_at TEXT NOT NULL,
  UNIQUE(stream_id, file)
);
CREATE INDEX IF NOT EXISTS idx_segments_stream ON segments(stream_id, start_s);
CREATE TABLE IF NOT EXISTS moments (
  id TEXT PRIMARY KEY,
  stream_id TEXT NOT NULL REFERENCES streams(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  start_s REAL NOT NULL,
  end_s REAL NOT NULL,
  score INTEGER NOT NULL,
  category TEXT NOT NULL,          -- viral | emocionante | engracado | impactante
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  reason TEXT NOT NULL,
  signals TEXT NOT NULL DEFAULT '[]',
  keywords TEXT NOT NULL DEFAULT '[]',
  method TEXT NOT NULL,            -- ia | heuristica
  is_top INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'detected', -- detected | processing | ready | approved | rejected | error
  error TEXT,
  clip_path TEXT,
  thumb_path TEXT,
  clip_src_start REAL,
  clip_src_end REAL,
  width INTEGER,
  height INTEGER,
  edit TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_moments_stream ON moments(stream_id);
CREATE INDEX IF NOT EXISTS idx_moments_user ON moments(user_id, created_at);
CREATE TABLE IF NOT EXISTS exports (
  id TEXT PRIMARY KEY,
  moment_id TEXT NOT NULL REFERENCES moments(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  preset TEXT NOT NULL,
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  is_preview INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'queued', -- queued | rendering | ready | error
  path TEXT,
  bytes INTEGER,
  error TEXT,
  edit TEXT NOT NULL,
  created_at TEXT NOT NULL,
  finished_at TEXT
);
CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  ref TEXT,
  payload TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'queued', -- queued | running | done | failed
  attempts INTEGER NOT NULL DEFAULT 0,
  run_after TEXT NOT NULL,
  error TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status, run_after);
CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL);
`);

export const now = () => new Date().toISOString();

export function json(v, fallback) {
  if (v == null) return fallback;
  try { return JSON.parse(v); } catch { return fallback; }
}

export function kvSet(key, value) {
  db.prepare('INSERT INTO kv(key,value,updated_at) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at')
    .run(key, JSON.stringify(value), now());
}
export function kvGet(key) {
  const row = db.prepare('SELECT value, updated_at FROM kv WHERE key=?').get(key);
  return row ? { value: json(row.value, null), updated_at: row.updated_at } : null;
}

// ---- Fila de jobs (processamento em segundo plano) ----
export function enqueue(type, ref, payload = {}, delayMs = 0) {
  const t = now();
  const runAfter = new Date(Date.now() + delayMs).toISOString();
  return db.prepare('INSERT INTO jobs(type, ref, payload, status, run_after, created_at, updated_at) VALUES(?,?,?,?,?,?,?)')
    .run(type, ref, JSON.stringify(payload), 'queued', runAfter, t, t).lastInsertRowid;
}

export function claimJob(types) {
  const t = now();
  const placeholders = types.map(() => '?').join(',');
  const row = db.prepare(`UPDATE jobs SET status='running', attempts=attempts+1, updated_at=?
    WHERE id = (SELECT id FROM jobs WHERE status='queued' AND run_after <= ? AND type IN (${placeholders}) ORDER BY run_after, id LIMIT 1)
    RETURNING *`).get(t, t, ...types);
  return row ? { ...row, payload: json(row.payload, {}) } : null;
}

export function finishJob(id) {
  db.prepare("UPDATE jobs SET status='done', updated_at=? WHERE id=?").run(now(), id);
}
export function retryJob(id, delayMs, error) {
  db.prepare("UPDATE jobs SET status='queued', run_after=?, error=?, updated_at=? WHERE id=?")
    .run(new Date(Date.now() + delayMs).toISOString(), error || null, now(), id);
}
export function failJob(id, error) {
  db.prepare("UPDATE jobs SET status='failed', error=?, updated_at=? WHERE id=?").run(String(error).slice(0, 2000), now(), id);
}
// Jobs que estavam "running" quando o worker caiu voltam para a fila.
export function requeueStale() {
  db.prepare("UPDATE jobs SET status='queued', updated_at=? WHERE status='running'").run(now());
}
