import "server-only";
import { DEPARTMENT_MAP, WORK_DEPARTMENTS, isDepartmentId, type DepartmentId } from "@/lib/departments";
import type { Agent, Priority, Task } from "@/lib/types";
import { complete, resolveProvider, unavailableNotice, AiError } from "./ai/providers";
import { agentSystemPrompt, taskUserPrompt, triageSystemPrompt } from "./ai/prompts";
import { demoReply } from "./ai/demo";
import * as repo from "./repo";
import * as persist from "./persist";

// ───────────────────────── Roteamento ─────────────────────────

function normalize(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/** Triagem por palavras-chave (usada sem IA ou se a IA falhar). */
export function keywordTriage(text: string): { departmentId: DepartmentId; score: number } {
  const t = normalize(text);
  let best: { departmentId: DepartmentId; score: number } = { departmentId: "estrategia", score: 0 };
  for (const d of WORK_DEPARTMENTS) {
    // variantes com e sem acento contam uma vez só
    const keys = [...new Set(d.keywords.map(normalize))];
    const score = keys.reduce((acc, k) => acc + (t.includes(k) ? 1 : 0), 0);
    // em empate, um departamento especializado vence Estratégia (que é o destino genérico)
    if (score > best.score || (score > 0 && score === best.score && best.departmentId === "estrategia")) {
      best = { departmentId: d.id, score };
    }
  }
  return best;
}

export async function triage(text: string): Promise<{ departmentId: DepartmentId; reason: string; method: "ai" | "keywords" }> {
  const provider = resolveProvider(repo.getSettings());
  if (provider) {
    try {
      const out = await complete(provider, {
        system: triageSystemPrompt(),
        messages: [{ role: "user", content: text.slice(0, 4000) }],
        maxTokens: 2000,
      });
      const match = out.text.match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]) as { department?: string; reason?: string };
        if (isDepartmentId(parsed.department) && DEPARTMENT_MAP[parsed.department].works) {
          return { departmentId: parsed.department, reason: String(parsed.reason ?? "").slice(0, 300), method: "ai" };
        }
      }
    } catch {
      // cai para a triagem por palavras-chave
    }
  }
  const k = keywordTriage(text);
  return {
    departmentId: k.departmentId,
    reason:
      k.score > 0
        ? `Triagem por palavras-chave: o pedido combina com ${DEPARTMENT_MAP[k.departmentId].name}.`
        : "Nenhuma palavra-chave identificada; encaminhado para Estratégia, que organiza pedidos amplos.",
    method: "keywords",
  };
}

/** Escolhe o agente do departamento: maior afinidade com o pedido e menor fila. Ignora agentes em pausa. */
export function pickAgent(departmentId: DepartmentId, text: string): Agent | null {
  const agents = repo.listAgents().filter((a) => a.departmentId === departmentId && a.status !== "paused");
  if (!agents.length) return null;
  const words = normalize(text).split(/[^a-z0-9]+/).filter((w) => w.length > 3);
  const scored = agents.map((a) => {
    const profile = normalize(`${a.role} ${a.specialty} ${a.description}`);
    const affinity = words.reduce((acc, w) => acc + (profile.includes(w) ? 1 : 0), 0);
    return { a, affinity, load: a.tasksOpen + (a.status === "working" ? 1 : 0) };
  });
  scored.sort((x, y) => y.affinity - x.affinity || x.load - y.load || x.a.desk - y.a.desk);
  return scored[0].a;
}

// ───────────────────────── Execução de tarefas ─────────────────────────

/** Aviso exibido quando a IA está configurada, mas a conta do provedor não pode ser usada agora. */
function blockedNotice(e: AiError | string) {
  const msg = typeof e === "string" ? e : e.message;
  return `> ⚠️ **IA indisponível no momento.** ${msg}\n> Esta resposta saiu em modo demonstração.\n\n`;
}

export async function runTask(taskId: string): Promise<Task> {
  if (!repo.claimTask(taskId)) return repo.getTask(taskId);
  await persist.save();
  const task = repo.getTask(taskId);
  if (!task.agentId) {
    repo.finishTask(taskId, { ok: false, error: "A tarefa não tem agente responsável." });
    return repo.getTask(taskId);
  }
  const agent = repo.getAgent(task.agentId);
  repo.setAgentStatus(agent.id, "working");
  repo.logActivity("task", `${agent.name} começou "${task.title}".`, { agentId: agent.id, taskId, projectId: task.projectId });
  const settings = repo.getSettings();
  const project = task.projectId ? repo.getProject(task.projectId) : null;
  const link = task.projectId ? `/projetos/${task.projectId}` : `/?agente=${agent.id}`;
  try {
    const provider = resolveProvider(settings);
    let out: Awaited<ReturnType<typeof complete>> | null = null;
    const blocked = provider ? null : unavailableNotice();
    let notice = blocked ? blockedNotice(blocked) : "";
    if (provider) {
      try {
        out = await complete(provider, {
          system: agentSystemPrompt(agent, settings),
          messages: [{ role: "user", content: taskUserPrompt(task, project) }],
        });
      } catch (e) {
        if (!(e instanceof AiError && e.accountBlocked)) throw e;
        notice = blockedNotice(e);
      }
    }
    if (out) {
      repo.finishTask(taskId, { ok: true, result: out.text, mode: "ai", provider: out.provider, model: out.model });
    } else {
      // pequeno atraso para o usuário ver o agente "trabalhando" no mapa
      await new Promise((r) => setTimeout(r, 1200));
      repo.finishTask(taskId, { ok: true, result: notice + demoReply(agent, `${task.title}. ${task.instructions}`), mode: "demo", provider: null, model: null });
    }
    repo.logActivity("task", `${agent.name} concluiu "${task.title}".`, { agentId: agent.id, taskId, projectId: task.projectId });
    repo.notify("Tarefa concluída", `${agent.name} entregou "${task.title}".`, link);
  } catch (e) {
    const msg = e instanceof AiError ? e.message : `Erro inesperado: ${(e as Error).message}`;
    repo.finishTask(taskId, { ok: false, error: msg });
    repo.logActivity("task", `Falha em "${task.title}" (${agent.name}).`, { agentId: agent.id, taskId, projectId: task.projectId });
    repo.notify("Tarefa com erro", `"${task.title}": ${msg}`, link);
  } finally {
    repo.releaseAgent(agent.id);
    await persist.save();
  }
  return repo.getTask(taskId);
}

// ───────────────────────── Chat ─────────────────────────

export async function chat(agentId: string, content: string) {
  const agent = repo.getAgent(agentId);
  if (agent.status === "paused") throw new repo.ConflictError(`${agent.name} está em pausa no Lounge. Chame de volta para a mesa para conversar.`);
  const history = repo.listMessages(agentId, 30);
  const userMsg = repo.addMessage({ agentId, role: "user", content, mode: null, provider: null });
  const settings = repo.getSettings();
  const provider = resolveProvider(settings);
  const wasWorking = agent.status === "working";
  if (!wasWorking) repo.setAgentStatus(agentId, "working");
  try {
    let reply: { text: string; mode: "ai" | "demo"; provider: string | null };
    let out: Awaited<ReturnType<typeof complete>> | null = null;
    const blocked = provider ? null : unavailableNotice();
    let notice = blocked ? blockedNotice(blocked) : "";
    if (provider) {
      const turns = [...history, userMsg].map((m) => ({
        role: m.role === "user" ? ("user" as const) : ("assistant" as const),
        content: m.content,
      }));
      try {
        out = await complete(provider, { system: agentSystemPrompt(agent, settings), messages: turns });
      } catch (e) {
        if (!(e instanceof AiError && e.accountBlocked)) throw e;
        notice = blockedNotice(e);
      }
    }
    if (out) {
      reply = { text: out.text, mode: "ai", provider: out.provider };
    } else {
      await new Promise((r) => setTimeout(r, 600));
      reply = { text: notice + demoReply(agent, content), mode: "demo", provider: null };
    }
    const agentMsg = repo.addMessage({ agentId, role: "agent", content: reply.text, mode: reply.mode, provider: reply.provider });
    return { user: userMsg, reply: agentMsg };
  } catch (e) {
    const msg = e instanceof AiError ? e.message : `Erro inesperado: ${(e as Error).message}`;
    throw new AiError(msg, (e as AiError).provider ?? "anthropic");
  } finally {
    if (!wasWorking) repo.releaseAgent(agentId);
  }
}

// ───────────────────────── Solicitações a departamentos ─────────────────────────

export async function createDepartmentRequest(input: {
  departmentId: DepartmentId | "auto";
  title: string;
  instructions: string;
  projectId: string | null;
  priority: Priority;
  dueDate: string | null;
}) {
  let departmentId: DepartmentId;
  let routingNote: string | null = null;
  if (input.departmentId === "auto") {
    const t = await triage(`${input.title}\n${input.instructions}`);
    departmentId = t.departmentId;
    routingNote = `${t.method === "ai" ? "Triagem por IA" : "Triagem automática"}: ${t.reason}`;
  } else {
    departmentId = input.departmentId;
  }
  if (!DEPARTMENT_MAP[departmentId].works) throw new repo.ConflictError("Este departamento não recebe tarefas.");
  const agent = pickAgent(departmentId, `${input.title} ${input.instructions}`);
  if (!agent) throw new repo.ConflictError(`Nenhum agente disponível em ${DEPARTMENT_MAP[departmentId].name} (todos em pausa ou sem equipe).`);
  const note = [routingNote, `Atribuída a ${agent.name} (${agent.role}) por afinidade e fila de trabalho.`].filter(Boolean).join(" ");
  const task = repo.createTask({
    projectId: input.projectId,
    agentId: agent.id,
    departmentId,
    title: input.title,
    instructions: input.instructions,
    priority: input.priority,
    dueDate: input.dueDate,
    routingNote: note,
  });
  return { task, agent };
}
