import "server-only";
import type { DatabaseSync as DatabaseSyncType } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { ROSTER, appearanceFor } from "./roster";

// Usa o SQLite nativo do Node 22 (sem dependências nativas para compilar).
// process.getBuiltinModule evita que o bundler tente resolver "node:sqlite".
type SqliteModule = typeof import("node:sqlite");

declare global {
  // eslint-disable-next-line no-var
  var __moaDb: DatabaseSyncType | undefined;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS agents (
  id TEXT PRIMARY KEY,
  department_id TEXT NOT NULL,
  desk INTEGER NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  specialty TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  instructions TEXT NOT NULL DEFAULT '',
  appearance TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'available',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS agents_desk ON agents(department_id, desk);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  client TEXT NOT NULL DEFAULT '',
  objective TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active',
  priority TEXT NOT NULL DEFAULT 'medium',
  due_date TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  project_id TEXT REFERENCES projects(id) ON DELETE CASCADE,
  agent_id TEXT REFERENCES agents(id) ON DELETE SET NULL,
  department_id TEXT NOT NULL,
  title TEXT NOT NULL,
  instructions TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'medium',
  due_date TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  result TEXT,
  error TEXT,
  mode TEXT,
  provider TEXT,
  model TEXT,
  routing_note TEXT,
  created_at TEXT NOT NULL,
  started_at TEXT,
  completed_at TEXT
);
CREATE INDEX IF NOT EXISTS tasks_agent ON tasks(agent_id);
CREATE INDEX IF NOT EXISTS tasks_project ON tasks(project_id);
CREATE INDEX IF NOT EXISTS tasks_status ON tasks(status);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  mode TEXT,
  provider TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS messages_agent ON messages(agent_id, created_at);

CREATE TABLE IF NOT EXISTS activities (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  agent_id TEXT,
  project_id TEXT,
  task_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS activities_created ON activities(created_at);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  link TEXT,
  read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;

export function dataDir(): string {
  return path.resolve(process.env.DATA_DIR || path.join(process.cwd(), "data"));
}

export function now(): string {
  return new Date().toISOString();
}

export function newId(): string {
  return randomUUID();
}

export function seedAgents(db: DatabaseSyncType) {
  const count = db.prepare("SELECT COUNT(*) AS n FROM agents").get() as { n: number };
  if (count.n > 0) return;
  const insert = db.prepare(
    `INSERT INTO agents (id, department_id, desk, name, role, specialty, description, instructions, appearance, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?, ?)`,
  );
  const deskCounter: Record<string, number> = {};
  const ts = now();
  db.exec("BEGIN");
  try {
    for (const r of ROSTER) {
      const desk = deskCounter[r.departmentId] ?? 0;
      deskCounter[r.departmentId] = desk + 1;
      insert.run(
        newId(),
        r.departmentId,
        desk,
        r.name,
        r.role,
        r.specialty,
        r.description,
        r.instructions,
        JSON.stringify(appearanceFor(r.name + r.role)),
        ts,
        ts,
      );
    }
    db.prepare(
      "INSERT INTO activities (id, type, message, created_at) VALUES (?, 'system', ?, ?)",
    ).run(newId(), `Escritório inaugurado com ${ROSTER.length} agentes.`, ts);
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

/** Tarefas que ficaram "em execução" após um reinício do servidor não vão terminar: marca como falha. */
function recoverInterrupted(db: DatabaseSyncType) {
  const ts = now();
  db.prepare(
    "UPDATE tasks SET status='failed', error='Execução interrompida (o servidor foi reiniciado). Use \"Tentar novamente\".', completed_at=? WHERE status='running'",
  ).run(ts);
  db.prepare("UPDATE agents SET status='available', updated_at=? WHERE status='working'").run(ts);
}

export function openDb(file?: string): DatabaseSyncType {
  const sqlite = process.getBuiltinModule("node:sqlite") as SqliteModule;
  const target = file ?? path.join(dataDir(), "office.db");
  if (target !== ":memory:") fs.mkdirSync(path.dirname(target), { recursive: true });
  const db = new sqlite.DatabaseSync(target);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  db.exec(SCHEMA);
  seedAgents(db);
  recoverInterrupted(db);
  return db;
}

export function getDb(): DatabaseSyncType {
  // Com persistência remota (hospedagem sem disco), o SQLite fica em memória.
  const remote = !!(process.env.MOA_STATE_URL && process.env.MOA_STATE_KEY && process.env.MOA_STATE_SECRET);
  if (!globalThis.__moaDb) globalThis.__moaDb = openDb(remote ? ":memory:" : undefined);
  return globalThis.__moaDb;
}

/** Usado em testes para trocar o banco. */
export function setDb(db: DatabaseSyncType | undefined) {
  globalThis.__moaDb = db;
}
