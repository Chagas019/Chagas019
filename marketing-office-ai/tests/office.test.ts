import { beforeEach, describe, expect, it } from "vitest";
import { openDb, setDb } from "@/server/db";
import * as repo from "@/server/repo";
import { chat, createDepartmentRequest, keywordTriage, pickAgent, runTask } from "@/server/services";
import { DEPARTMENTS } from "@/lib/departments";

beforeEach(() => {
  // força o modo demonstração: nenhum teste chama uma API externa
  process.env.AI_PROVIDER = "demo";
  setDb(openDb(":memory:"));
});

describe("equipe inicial", () => {
  it("cria 31 agentes, todos disponíveis, em departamentos de trabalho", () => {
    const agents = repo.listAgents();
    expect(agents).toHaveLength(31);
    expect(agents.every((a) => a.status === "available")).toBe(true);
    for (const d of DEPARTMENTS.filter((d) => d.works)) {
      expect(agents.some((a) => a.departmentId === d.id)).toBe(true);
    }
    expect(agents.some((a) => a.departmentId === "lounge")).toBe(false);
  });

  it("estatísticas começam zeradas (sem dados inventados)", () => {
    const s = repo.getStats();
    expect(s.tasks.total).toBe(0);
    expect(s.projects.total).toBe(0);
    expect(s.productivity).toBeNull();
  });
});

describe("triagem", () => {
  it("encaminha pedidos pelo assunto", () => {
    expect(keywordTriage("Crie posts para o Instagram e um calendário editorial").departmentId).toBe("social");
    expect(keywordTriage("Campanha de Google Ads com orçamento e CPC").departmentId).toBe("trafego");
    expect(keywordTriage("Roteiro de vídeo para Reels com edição").departmentId).toBe("video");
    expect(keywordTriage("Relatório de métricas e KPIs do mês").departmentId).toBe("analytics");
  });

  it("escolhe agente com afinidade e ignora quem está em pausa", () => {
    const first = pickAgent("trafego", "campanha no Google Ads")!;
    expect(first.departmentId).toBe("trafego");
    repo.updateAgent(first.id, { status: "paused" });
    const second = pickAgent("trafego", "campanha no Google Ads")!;
    expect(second.id).not.toBe(first.id);
  });

  it("pedido com triagem automática vira tarefa atribuída com nota de roteamento", async () => {
    const { task, agent } = await createDepartmentRequest({
      departmentId: "auto",
      title: "Estratégia Instagram",
      instructions: "Crie uma estratégia de conteúdo para o Instagram de uma marca de fotografia mobile",
      projectId: null,
      priority: "high",
      dueDate: null,
    });
    expect(task.departmentId).toBe("social");
    expect(task.agentId).toBe(agent.id);
    expect(task.routingNote).toContain(agent.name);
  });
});

describe("ciclo de tarefa (modo demonstração)", () => {
  it("executa, entrega resultado marcado como demonstração e libera o agente", async () => {
    const agent = repo.listAgents()[0];
    const task = repo.createTask({ projectId: null, agentId: agent.id, departmentId: agent.departmentId, title: "Teste", instructions: "Faça algo", priority: "medium", dueDate: null });
    const done = await runTask(task.id);
    expect(done.status).toBe("done");
    expect(done.mode).toBe("demo");
    expect(done.result).toContain("Modo demonstração");
    expect(repo.getAgent(agent.id).status).toBe("available");
    expect(repo.listNotifications().unread).toBe(1);
    const s = repo.getStats();
    expect(s.tasks.done).toBe(1);
    expect(s.productivity).toBe(100);
  });

  it("não executa a mesma tarefa duas vezes ao mesmo tempo", async () => {
    const agent = repo.listAgents()[0];
    const task = repo.createTask({ projectId: null, agentId: agent.id, departmentId: agent.departmentId, title: "Dupla", instructions: "x", priority: "low", dueDate: null });
    expect(repo.claimTask(task.id)).toBe(true);
    expect(repo.claimTask(task.id)).toBe(false);
  });

  it("chat responde e guarda histórico; agente em pausa recusa", async () => {
    const agent = repo.listAgents()[1];
    const r = await chat(agent.id, "Olá, tudo bem?");
    expect(r.reply.role).toBe("agent");
    expect(r.reply.mode).toBe("demo");
    expect(repo.listMessages(agent.id)).toHaveLength(2);
    repo.updateAgent(agent.id, { status: "paused" });
    await expect(chat(agent.id, "oi")).rejects.toBeInstanceOf(repo.ConflictError);
  });
});

describe("projetos e regras", () => {
  it("progresso do projeto reflete as tarefas e exclusão apaga em cascata", async () => {
    const p = repo.createProject({ name: "Lançamento", client: "Acme", objective: "Vender", description: "", priority: "high", dueDate: null });
    const agent = repo.listAgents()[2];
    const t1 = repo.createTask({ projectId: p.id, agentId: agent.id, departmentId: agent.departmentId, title: "A", instructions: "a", priority: "medium", dueDate: null });
    repo.createTask({ projectId: p.id, agentId: agent.id, departmentId: agent.departmentId, title: "B", instructions: "b", priority: "medium", dueDate: null });
    await runTask(t1.id);
    const ps = repo.listProjects().find((x) => x.id === p.id)!;
    expect(ps.tasksTotal).toBe(2);
    expect(ps.tasksDone).toBe(1);
    repo.deleteProject(p.id);
    expect(repo.listTasks({ projectId: p.id })).toHaveLength(0);
  });

  it("não permite contratar no Lounge nem em sala lotada", () => {
    const appearance = { skin: "#f1c27d", hair: "#2b1b0e", hairStyle: 0, shirt: "#2563eb", glasses: false };
    const base = { name: "X", role: "Y", specialty: "Z", description: "", instructions: "", appearance };
    expect(() => repo.createAgent({ ...base, departmentId: "lounge" })).toThrow(repo.ConflictError);
    const free = repo.findFreeDesk("analytics");
    expect(free).not.toBeNull();
    while (repo.findFreeDesk("analytics") !== null) repo.createAgent({ ...base, departmentId: "analytics" });
    expect(() => repo.createAgent({ ...base, departmentId: "analytics" })).toThrow(repo.ConflictError);
  });

  it("reset apaga dados de trabalho mas mantém a equipe", async () => {
    repo.createProject({ name: "P", client: "", objective: "", description: "", priority: "low", dueDate: null });
    repo.resetWorkspace();
    expect(repo.listProjects()).toHaveLength(0);
    expect(repo.listAgents()).toHaveLength(31);
  });
});
