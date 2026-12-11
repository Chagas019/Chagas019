import "server-only";
import { getDb, newId, now } from "./db";
import { DEPARTMENTS, DESKS_PER_ROOM, type DepartmentId } from "@/lib/departments";
import type {
  Activity,
  Agent,
  AgentStatus,
  AgentWithStats,
  Appearance,
  Message,
  Notification,
  Priority,
  Project,
  ProjectStatus,
  ProjectWithStats,
  Settings,
  Stats,
  Task,
  TaskStatus,
} from "@/lib/types";

type Row = Record<string, unknown>;
const s = (v: unknown) => (v === null || v === undefined ? null : String(v));

export class NotFoundError extends Error {}
export class ConflictError extends Error {}

// ───────────────────────── Mapeadores ─────────────────────────
function toAgent(r: Row): Agent {
  return {
    id: String(r.id),
    departmentId: r.department_id as DepartmentId,
    desk: Number(r.desk),
    name: String(r.name),
    role: String(r.role),
    specialty: String(r.specialty),
    description: String(r.description),
    instructions: String(r.instructions),
    appearance: JSON.parse(String(r.appearance)) as Appearance,
    status: r.status as AgentStatus,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function toProject(r: Row): Project {
  return {
    id: String(r.id),
    name: String(r.name),
    client: String(r.client),
    objective: String(r.objective),
    description: String(r.description),
    status: r.status as ProjectStatus,
    priority: r.priority as Priority,
    dueDate: s(r.due_date),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function toTask(r: Row): Task {
  return {
    id: String(r.id),
    projectId: s(r.project_id),
    agentId: s(r.agent_id),
    departmentId: r.department_id as DepartmentId,
    title: String(r.title),
    instructions: String(r.instructions),
    priority: r.priority as Priority,
    dueDate: s(r.due_date),
    status: r.status as TaskStatus,
    result: s(r.result),
    error: s(r.error),
    mode: s(r.mode) as Task["mode"],
    provider: s(r.provider),
    model: s(r.model),
    routingNote: s(r.routing_note),
    createdAt: String(r.created_at),
    startedAt: s(r.started_at),
    completedAt: s(r.completed_at),
  };
}

function toMessage(r: Row): Message {
  return {
    id: String(r.id),
    agentId: String(r.agent_id),
    role: r.role as Message["role"],
    content: String(r.content),
    mode: s(r.mode) as Message["mode"],
    provider: s(r.provider),
    createdAt: String(r.created_at),
  };
}

// ───────────────────────── Agentes ─────────────────────────
export function listAgents(): AgentWithStats[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT a.*,
        (SELECT COUNT(*) FROM tasks t WHERE t.agent_id = a.id AND t.status = 'done') AS tasks_done,
        (SELECT COUNT(*) FROM tasks t WHERE t.agent_id = a.id AND t.status IN ('pending','running')) AS tasks_open,
        (SELECT t.title FROM tasks t WHERE t.agent_id = a.id AND t.status = 'running' ORDER BY t.started_at DESC LIMIT 1) AS current_task
       FROM agents a ORDER BY a.department_id, a.desk`,
    )
    .all() as Row[];
  return rows.map((r) => ({
    ...toAgent(r),
    tasksDone: Number(r.tasks_done),
    tasksOpen: Number(r.tasks_open),
    currentTask: s(r.current_task),
  }));
}

export function getAgent(id: string): Agent {
  const r = getDb().prepare("SELECT * FROM agents WHERE id = ?").get(id) as Row | undefined;
  if (!r) throw new NotFoundError("Agente não encontrado.");
  return toAgent(r);
}

export function findFreeDesk(departmentId: DepartmentId): number | null {
  const used = new Set(
    (getDb().prepare("SELECT desk FROM agents WHERE department_id = ?").all(departmentId) as Row[]).map((r) =>
      Number(r.desk),
    ),
  );
  for (let i = 0; i < DESKS_PER_ROOM; i++) if (!used.has(i)) return i;
  return null;
}

export function createAgent(input: {
  departmentId: DepartmentId;
  name: string;
  role: string;
  specialty: string;
  description: string;
  instructions: string;
  appearance: Appearance;
}): Agent {
  if (input.departmentId === "lounge") throw new ConflictError("O Lounge não tem mesas de trabalho.");
  const desk = findFreeDesk(input.departmentId);
  if (desk === null) throw new ConflictError("Todas as mesas deste departamento estão ocupadas.");
  const id = newId();
  const ts = now();
  getDb()
    .prepare(
      `INSERT INTO agents (id, department_id, desk, name, role, specialty, description, instructions, appearance, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?, ?)`,
    )
    .run(
      id,
      input.departmentId,
      desk,
      input.name,
      input.role,
      input.specialty,
      input.description,
      input.instructions,
      JSON.stringify(input.appearance),
      ts,
      ts,
    );
  logActivity("agent", `${input.name} (${input.role}) entrou para a equipe.`, { agentId: id });
  return getAgent(id);
}

export function updateAgent(
  id: string,
  patch: Partial<Pick<Agent, "name" | "role" | "specialty" | "description" | "instructions" | "appearance">> & {
    status?: "available" | "paused";
  },
): Agent {
  const current = getAgent(id);
  if (patch.status && current.status === "working")
    throw new ConflictError("O agente está executando uma tarefa. Aguarde terminar para mudar o status.");
  const next = { ...current, ...patch };
  getDb()
    .prepare(
      `UPDATE agents SET name=?, role=?, specialty=?, description=?, instructions=?, appearance=?, status=?, updated_at=? WHERE id=?`,
    )
    .run(
      next.name,
      next.role,
      next.specialty,
      next.description,
      next.instructions,
      JSON.stringify(next.appearance),
      next.status,
      now(),
      id,
    );
  if (patch.status && patch.status !== current.status) {
    logActivity(
      "agent",
      patch.status === "paused" ? `${current.name} foi para o Lounge (pausa).` : `${current.name} voltou para a mesa.`,
      { agentId: id },
    );
  }
  return getAgent(id);
}

export function deleteAgent(id: string) {
  const a = getAgent(id);
  if (a.status === "working") throw new ConflictError("O agente está executando uma tarefa.");
  getDb().prepare("DELETE FROM agents WHERE id = ?").run(id);
  logActivity("agent", `${a.name} (${a.role}) saiu da equipe.`);
}

export function setAgentStatus(id: string, status: AgentStatus) {
  getDb().prepare("UPDATE agents SET status=?, updated_at=? WHERE id=?").run(status, now(), id);
}

/** Depois de terminar um trabalho, volta para "disponível" se não houver outro em execução. */
export function releaseAgent(id: string) {
  const db = getDb();
  const running = db.prepare("SELECT COUNT(*) AS n FROM tasks WHERE agent_id=? AND status='running'").get(id) as {
    n: number;
  };
  if (running.n === 0) {
    db.prepare("UPDATE agents SET status='available', updated_at=? WHERE id=? AND status='working'").run(now(), id);
  }
}

// ───────────────────────── Projetos ─────────────────────────
export function listProjects(): ProjectWithStats[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT p.*,
        (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) AS tasks_total,
        (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status='done') AS tasks_done,
        (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status IN ('pending','running')) AS tasks_open,
        (SELECT GROUP_CONCAT(DISTINCT t.agent_id) FROM tasks t WHERE t.project_id = p.id AND t.agent_id IS NOT NULL) AS agent_ids
       FROM projects p
       ORDER BY CASE p.status WHEN 'active' THEN 0 WHEN 'paused' THEN 1 ELSE 2 END, p.updated_at DESC`,
    )
    .all() as Row[];
  return rows.map((r) => ({
    ...toProject(r),
    tasksTotal: Number(r.tasks_total),
    tasksDone: Number(r.tasks_done),
    tasksOpen: Number(r.tasks_open),
    agentIds: r.agent_ids ? String(r.agent_ids).split(",") : [],
  }));
}

export function getProject(id: string): Project {
  const r = getDb().prepare("SELECT * FROM projects WHERE id=?").get(id) as Row | undefined;
  if (!r) throw new NotFoundError("Projeto não encontrado.");
  return toProject(r);
}

export function createProject(input: {
  name: string;
  client: string;
  objective: string;
  description: string;
  priority: Priority;
  dueDate: string | null;
}): Project {
  const id = newId();
  const ts = now();
  getDb()
    .prepare(
      `INSERT INTO projects (id, name, client, objective, description, status, priority, due_date, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'active', ?, ?, ?, ?)`,
    )
    .run(id, input.name, input.client, input.objective, input.description, input.priority, input.dueDate, ts, ts);
  logActivity("project", `Projeto "${input.name}" criado.`, { projectId: id });
  return getProject(id);
}

export function updateProject(
  id: string,
  patch: Partial<Pick<Project, "name" | "client" | "objective" | "description" | "status" | "priority" | "dueDate">>,
): Project {
  const cur = getProject(id);
  const next = { ...cur, ...patch };
  getDb()
    .prepare(
      `UPDATE projects SET name=?, client=?, objective=?, description=?, status=?, priority=?, due_date=?, updated_at=? WHERE id=?`,
    )
    .run(next.name, next.client, next.objective, next.description, next.status, next.priority, next.dueDate, now(), id);
  if (patch.status && patch.status !== cur.status) {
    const label = { active: "reativado", paused: "pausado", done: "concluído" }[patch.status];
    logActivity("project", `Projeto "${next.name}" ${label}.`, { projectId: id });
  }
  return getProject(id);
}

export function deleteProject(id: string) {
  const p = getProject(id);
  const running = getDb()
    .prepare("SELECT COUNT(*) AS n FROM tasks WHERE project_id=? AND status='running'")
    .get(id) as { n: number };
  if (running.n > 0) throw new ConflictError("Há tarefas deste projeto em execução. Aguarde terminarem.");
  getDb().prepare("DELETE FROM projects WHERE id=?").run(id);
  logActivity("project", `Projeto "${p.name}" excluído.`);
}

function touchProject(id: string | null) {
  if (id) getDb().prepare("UPDATE projects SET updated_at=? WHERE id=?").run(now(), id);
}

// ───────────────────────── Tarefas ─────────────────────────
export function listTasks(filter: {
  agentId?: string;
  projectId?: string;
  departmentId?: string;
  status?: TaskStatus;
  limit?: number;
} = {}): Task[] {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (filter.agentId) (where.push("agent_id = ?"), params.push(filter.agentId));
  if (filter.projectId) (where.push("project_id = ?"), params.push(filter.projectId));
  if (filter.departmentId) (where.push("department_id = ?"), params.push(filter.departmentId));
  if (filter.status) (where.push("status = ?"), params.push(filter.status));
  const sql = `SELECT * FROM tasks ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT ?`;
  params.push(Math.min(filter.limit ?? 200, 500));
  return (getDb().prepare(sql).all(...params) as Row[]).map(toTask);
}

export function getTask(id: string): Task {
  const r = getDb().prepare("SELECT * FROM tasks WHERE id=?").get(id) as Row | undefined;
  if (!r) throw new NotFoundError("Tarefa não encontrada.");
  return toTask(r);
}

export function createTask(input: {
  projectId: string | null;
  agentId: string | null;
  departmentId: DepartmentId;
  title: string;
  instructions: string;
  priority: Priority;
  dueDate: string | null;
  routingNote?: string | null;
}): Task {
  if (input.projectId) getProject(input.projectId);
  if (input.agentId) getAgent(input.agentId);
  const id = newId();
  getDb()
    .prepare(
      `INSERT INTO tasks (id, project_id, agent_id, department_id, title, instructions, priority, due_date, status, routing_note, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
    )
    .run(
      id,
      input.projectId,
      input.agentId,
      input.departmentId,
      input.title,
      input.instructions,
      input.priority,
      input.dueDate,
      input.routingNote ?? null,
      now(),
    );
  touchProject(input.projectId);
  const agentName = input.agentId ? getAgent(input.agentId).name : null;
  logActivity("task", `Nova tarefa "${input.title}"${agentName ? ` para ${agentName}` : ""}.`, {
    taskId: id,
    agentId: input.agentId,
    projectId: input.projectId,
  });
  return getTask(id);
}

export function updateTask(
  id: string,
  patch: Partial<Pick<Task, "title" | "instructions" | "priority" | "dueDate" | "agentId" | "projectId" | "status">>,
): Task {
  const cur = getTask(id);
  if (cur.status === "running") throw new ConflictError("A tarefa está em execução.");
  const next = { ...cur, ...patch };
  if (patch.agentId) {
    const a = getAgent(patch.agentId);
    next.departmentId = a.departmentId;
  }
  if (patch.projectId) getProject(patch.projectId);
  getDb()
    .prepare(
      `UPDATE tasks SET title=?, instructions=?, priority=?, due_date=?, agent_id=?, project_id=?, department_id=?, status=?,
         completed_at = CASE WHEN ? = 'done' AND completed_at IS NULL THEN ? ELSE completed_at END WHERE id=?`,
    )
    .run(
      next.title,
      next.instructions,
      next.priority,
      next.dueDate,
      next.agentId,
      next.projectId,
      next.departmentId,
      next.status,
      next.status,
      now(),
      id,
    );
  touchProject(next.projectId);
  return getTask(id);
}

export function deleteTask(id: string) {
  const t = getTask(id);
  if (t.status === "running") throw new ConflictError("A tarefa está em execução.");
  getDb().prepare("DELETE FROM tasks WHERE id=?").run(id);
  logActivity("task", `Tarefa "${t.title}" excluída.`, { projectId: t.projectId });
}

/** Marca como em execução de forma atômica (evita executar duas vezes). */
export function claimTask(id: string): boolean {
  const res = getDb()
    .prepare("UPDATE tasks SET status='running', started_at=?, error=NULL WHERE id=? AND status IN ('pending','failed')")
    .run(now(), id);
  return Number(res.changes) === 1;
}

export function finishTask(
  id: string,
  out: { ok: true; result: string; mode: "ai" | "demo"; provider: string | null; model: string | null } | { ok: false; error: string },
) {
  if (out.ok) {
    getDb()
      .prepare("UPDATE tasks SET status='done', result=?, mode=?, provider=?, model=?, completed_at=? WHERE id=?")
      .run(out.result, out.mode, out.provider, out.model, now(), id);
  } else {
    getDb().prepare("UPDATE tasks SET status='failed', error=?, completed_at=? WHERE id=?").run(out.error, now(), id);
  }
}

// ───────────────────────── Mensagens ─────────────────────────
export function listMessages(agentId: string, limit = 100): Message[] {
  const rows = getDb()
    .prepare("SELECT * FROM (SELECT * FROM messages WHERE agent_id=? ORDER BY created_at DESC LIMIT ?) ORDER BY created_at ASC")
    .all(agentId, limit) as Row[];
  return rows.map(toMessage);
}

export function addMessage(m: Omit<Message, "id" | "createdAt">): Message {
  const id = newId();
  // garante ordem estável quando duas mensagens caem no mesmo milissegundo
  const ts = now();
  getDb()
    .prepare("INSERT INTO messages (id, agent_id, role, content, mode, provider, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(id, m.agentId, m.role, m.content, m.mode, m.provider, ts);
  return { ...m, id, createdAt: ts };
}

export function clearMessages(agentId: string) {
  getDb().prepare("DELETE FROM messages WHERE agent_id=?").run(agentId);
}

export function conversationSummaries(): { agentId: string; lastMessage: string; lastAt: string; count: number }[] {
  const rows = getDb()
    .prepare(
      `SELECT agent_id, COUNT(*) AS n, MAX(created_at) AS last_at,
        (SELECT content FROM messages m2 WHERE m2.agent_id = m.agent_id ORDER BY created_at DESC LIMIT 1) AS last
       FROM messages m GROUP BY agent_id ORDER BY last_at DESC`,
    )
    .all() as Row[];
  return rows.map((r) => ({
    agentId: String(r.agent_id),
    lastMessage: String(r.last),
    lastAt: String(r.last_at),
    count: Number(r.n),
  }));
}

// ───────────────────────── Atividades e notificações ─────────────────────────
export function logActivity(
  type: string,
  message: string,
  refs: { agentId?: string | null; projectId?: string | null; taskId?: string | null } = {},
) {
  getDb()
    .prepare("INSERT INTO activities (id, type, message, agent_id, project_id, task_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(newId(), type, message, refs.agentId ?? null, refs.projectId ?? null, refs.taskId ?? null, now());
}

export function listActivities(filter: { projectId?: string; agentId?: string; limit?: number } = {}): Activity[] {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (filter.projectId) (where.push("project_id=?"), params.push(filter.projectId));
  if (filter.agentId) (where.push("agent_id=?"), params.push(filter.agentId));
  params.push(Math.min(filter.limit ?? 50, 300));
  const rows = getDb()
    .prepare(`SELECT * FROM activities ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT ?`)
    .all(...params) as Row[];
  return rows.map((r) => ({
    id: String(r.id),
    type: String(r.type),
    message: String(r.message),
    agentId: s(r.agent_id),
    projectId: s(r.project_id),
    taskId: s(r.task_id),
    createdAt: String(r.created_at),
  }));
}

export function notify(title: string, body: string, link: string | null = null) {
  getDb()
    .prepare("INSERT INTO notifications (id, title, body, link, read, created_at) VALUES (?, ?, ?, ?, 0, ?)")
    .run(newId(), title, body, link, now());
}

export function listNotifications(limit = 30): { items: Notification[]; unread: number } {
  const rows = getDb().prepare("SELECT * FROM notifications ORDER BY created_at DESC LIMIT ?").all(limit) as Row[];
  const unread = getDb().prepare("SELECT COUNT(*) AS n FROM notifications WHERE read=0").get() as { n: number };
  return {
    items: rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      body: String(r.body),
      link: s(r.link),
      read: Number(r.read) === 1,
      createdAt: String(r.created_at),
    })),
    unread: Number(unread.n),
  };
}

export function markNotificationsRead(ids?: string[]) {
  if (ids && ids.length) {
    const stmt = getDb().prepare("UPDATE notifications SET read=1 WHERE id=?");
    for (const id of ids) stmt.run(id);
  } else {
    getDb().prepare("UPDATE notifications SET read=1").run();
  }
}

export function clearNotifications() {
  getDb().prepare("DELETE FROM notifications").run();
}

// ───────────────────────── Configurações ─────────────────────────
const DEFAULT_SETTINGS: Settings = {
  agencyName: "Marketing Office AI",
  provider: "auto",
  tone: "profissional, claro e criativo",
  language: "português do Brasil",
};

export function getSettings(): Settings {
  const rows = getDb().prepare("SELECT key, value FROM settings").all() as Row[];
  const stored = Object.fromEntries(
    rows.filter((r) => !String(r.key).startsWith("aiBlock:")).map((r) => [String(r.key), JSON.parse(String(r.value))]),
  );
  return { ...DEFAULT_SETTINGS, ...stored };
}

export function saveSettings(patch: Partial<Settings>): Settings {
  const stmt = getDb().prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
  );
  for (const [k, v] of Object.entries(patch)) if (v !== undefined) stmt.run(k, JSON.stringify(v));
  return getSettings();
}

// ───────────────────────── Estatísticas ─────────────────────────
export function getStats(): Stats {
  const db = getDb();
  const agentRows = db.prepare("SELECT status, COUNT(*) AS n FROM agents GROUP BY status").all() as Row[];
  const ag = { total: 0, available: 0, working: 0, paused: 0 };
  for (const r of agentRows) {
    ag[r.status as AgentStatus] = Number(r.n);
    ag.total += Number(r.n);
  }
  const taskRows = db.prepare("SELECT status, COUNT(*) AS n FROM tasks GROUP BY status").all() as Row[];
  const tk = { total: 0, pending: 0, running: 0, done: 0, failed: 0 };
  for (const r of taskRows) {
    tk[r.status as TaskStatus] = Number(r.n);
    tk.total += Number(r.n);
  }
  const projRows = db.prepare("SELECT status, COUNT(*) AS n FROM projects GROUP BY status").all() as Row[];
  const pj = { total: 0, active: 0, done: 0 };
  for (const r of projRows) {
    if (r.status === "active") pj.active = Number(r.n);
    if (r.status === "done") pj.done = Number(r.n);
    pj.total += Number(r.n);
  }

  const days: Stats["last7Days"] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    days.push({ date: d.toISOString().slice(0, 10), done: 0, created: 0 });
  }
  const since = days[0].date;
  for (const r of db
    .prepare("SELECT substr(completed_at,1,10) AS d, COUNT(*) AS n FROM tasks WHERE status='done' AND completed_at >= ? GROUP BY d")
    .all(since) as Row[]) {
    const day = days.find((x) => x.date === r.d);
    if (day) day.done = Number(r.n);
  }
  for (const r of db
    .prepare("SELECT substr(created_at,1,10) AS d, COUNT(*) AS n FROM tasks WHERE created_at >= ? GROUP BY d")
    .all(since) as Row[]) {
    const day = days.find((x) => x.date === r.d);
    if (day) day.created = Number(r.n);
  }

  const byDept = DEPARTMENTS.filter((d) => d.works).map((d) => ({ departmentId: d.id, done: 0, open: 0 }));
  for (const r of db
    .prepare(
      "SELECT department_id, SUM(status='done') AS done, SUM(status IN ('pending','running')) AS open FROM tasks GROUP BY department_id",
    )
    .all() as Row[]) {
    const d = byDept.find((x) => x.departmentId === r.department_id);
    if (d) {
      d.done = Number(r.done);
      d.open = Number(r.open);
    }
  }

  const finished = tk.done + tk.failed;
  return {
    agents: ag,
    tasks: tk,
    projects: pj,
    productivity: finished ? Math.round((tk.done / finished) * 100) : null,
    completionRate: tk.total ? Math.round((tk.done / tk.total) * 100) : null,
    last7Days: days,
    byDepartment: byDept,
  };
}

/** Apaga projetos, tarefas, conversas, atividades e notificações. Mantém a equipe. */
export function resetWorkspace() {
  const db = getDb();
  db.exec("DELETE FROM tasks; DELETE FROM projects; DELETE FROM messages; DELETE FROM activities; DELETE FROM notifications;");
  db.prepare("UPDATE agents SET status='available', updated_at=?").run(now());
  logActivity("system", "Dados de trabalho foram apagados. A equipe foi mantida.");
}
