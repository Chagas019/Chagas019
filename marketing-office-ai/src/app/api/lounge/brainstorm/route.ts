import { after } from "next/server";
import { handle, json, body, brainstormSchema } from "@/server/http";
import * as repo from "@/server/repo";
import { runTask } from "@/server/services";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

// Brainstorm no Lounge: cada agente escolhido contribui com ideias do ponto de vista da sua especialidade.
export const POST = handle(async (req) => {
  const data = await body(req, brainstormSchema);
  const agents = [...new Set(data.agentIds)].map((id) => repo.getAgent(id));
  const paused = agents.filter((a) => a.status === "paused");
  if (paused.length) throw new repo.ConflictError(`Em pausa: ${paused.map((a) => a.name).join(", ")}. Chame-os de volta antes.`);
  const title = `Brainstorm: ${data.topic.slice(0, 80)}`;
  const tasks = agents.map((a) =>
    repo.createTask({
      projectId: data.projectId,
      agentId: a.id,
      departmentId: a.departmentId,
      title,
      instructions: `Sessão de brainstorm no Lounge com ${agents.map((x) => `${x.name} (${x.role})`).join(", ")}.\n\nTema: ${data.topic}\n\nContribua com 5 ideias criativas e acionáveis do ponto de vista da sua especialidade (${a.specialty}). Para cada ideia: título, descrição em 2 linhas e primeiro passo.`,
      priority: "medium",
      dueDate: null,
      routingNote: "Sessão de brainstorm no Lounge.",
    }),
  );
  repo.logActivity("lounge", `Brainstorm no Lounge com ${agents.map((a) => a.name).join(", ")}.`);
  after(() => Promise.all(tasks.map((t) => runTask(t.id))));
  return json({ tasks }, 201);
});
