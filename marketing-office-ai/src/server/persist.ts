import "server-only";
import { getDb, now } from "./db";

/**
 * Persistência remota opcional para hospedagens sem disco permanente (ex.: Vercel).
 *
 * O app continua usando SQLite (em memória nesse caso). Depois de cada alteração, o
 * estado inteiro é salvo numa linha do Postgres (Supabase) e, antes de cada requisição,
 * a instância confere se outra instância salvou uma versão mais nova e a carrega.
 *
 * Ativado por: MOA_STATE_URL (URL do projeto Supabase), MOA_STATE_KEY (chave publicável)
 * e MOA_STATE_SECRET (segredo exigido pelas funções do banco). Sem elas, nada muda.
 */

const TABLES = ["agents", "projects", "tasks", "messages", "activities", "notifications", "settings"] as const;
type Snapshot = Record<(typeof TABLES)[number], Record<string, unknown>[]>;

const env = (k: string) => (process.env[k] ?? "").trim();
export const persistEnabled = () => !!(env("MOA_STATE_URL") && env("MOA_STATE_KEY") && env("MOA_STATE_SECRET"));

declare global {
  // eslint-disable-next-line no-var
  var __moaPersist: { version: number; checkedAt: number; loaded: boolean; chain: Promise<unknown> } | undefined;
}
const state = () => (globalThis.__moaPersist ??= { version: 0, checkedAt: 0, loaded: false, chain: Promise.resolve() });

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${env("MOA_STATE_URL")}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: env("MOA_STATE_KEY"), Authorization: `Bearer ${env("MOA_STATE_KEY")}` },
    body: JSON.stringify({ p_secret: env("MOA_STATE_SECRET"), ...args }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`persistência: ${fn} respondeu ${res.status} ${(await res.text()).slice(0, 200)}`);
  return (await res.json()) as T;
}

function exportState(): Snapshot {
  const db = getDb();
  return Object.fromEntries(TABLES.map((t) => [t, db.prepare(`SELECT * FROM ${t}`).all()])) as Snapshot;
}

function importState(data: Snapshot) {
  const db = getDb();
  db.exec("BEGIN");
  try {
    for (const t of [...TABLES].reverse()) db.exec(`DELETE FROM ${t}`);
    for (const t of TABLES) {
      for (const row of data[t] ?? []) {
        const cols = Object.keys(row);
        if (!cols.length) continue;
        db.prepare(`INSERT INTO ${t} (${cols.join(",")}) VALUES (${cols.map(() => "?").join(",")})`).run(
          ...cols.map((c) => row[c] as string | number | null),
        );
      }
    }
    // Tarefas "em execução" há mais de 6 min pertencem a uma instância que já encerrou.
    const stale = new Date(Date.now() - 6 * 60 * 1000).toISOString();
    db.prepare(
      "UPDATE tasks SET status='failed', error='Execução interrompida (o servidor foi reiniciado). Use \"Tentar novamente\".', completed_at=? WHERE status='running' AND (started_at IS NULL OR started_at < ?)",
    ).run(now(), stale);
    db.prepare(
      "UPDATE agents SET status='available' WHERE status='working' AND id NOT IN (SELECT agent_id FROM tasks WHERE status='running' AND agent_id IS NOT NULL)",
    ).run();
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

/** Carrega o estado salvo se houver uma versão mais nova que a desta instância. */
export async function sync() {
  if (!persistEnabled()) return;
  const s = state();
  if (s.loaded && Date.now() - s.checkedAt < 1500) return;
  await (s.chain = s.chain.then(async () => {
    const r = await rpc<{ version: number; data: Snapshot | null }>("moa_get_state", { p_known: s.loaded ? s.version : -1 });
    s.checkedAt = Date.now();
    if (r.data && r.version > s.version) {
      importState(r.data);
      s.version = r.version;
    }
    if (!s.loaded) {
      s.loaded = true;
      // primeira execução: ainda não existe estado salvo, grava a equipe inicial
      if (r.version === 0) await doSave();
    }
  }).catch((e) => console.error("[persist] sync", e)));
}

async function doSave() {
  const s = state();
  const data = exportState();
  let v = await rpc<number>("moa_put_state", { p_expected: s.version, p_data: data });
  if (v < 0) {
    // outra instância salvou antes: a última gravação prevalece (uso típico tem um só operador)
    console.warn("[persist] conflito de versão; gravando por cima");
    v = await rpc<number>("moa_put_state", { p_expected: null, p_data: data });
  }
  s.version = v;
  s.checkedAt = Date.now();
}

/** Salva o estado atual (serializado para não haver gravações simultâneas). */
export async function save() {
  if (!persistEnabled()) return;
  const s = state();
  await (s.chain = s.chain.then(doSave).catch((e) => console.error("[persist] save", e)));
}
