import { after } from "next/server";
import { handle, json } from "@/server/http";
import * as repo from "@/server/repo";
import { runTask } from "@/server/services";

export const dynamic = "force-dynamic";
export const maxDuration = 300;
type P = { id: string };

// Executa (ou reexecuta) uma tarefa pendente ou que falhou. Roda em segundo plano.
export const POST = handle<P>(async (_req, { params }) => {
  const { id } = await params;
  const task = repo.getTask(id);
  if (task.status === "running") throw new repo.ConflictError("A tarefa já está em execução.");
  if (task.status === "done") throw new repo.ConflictError("A tarefa já foi concluída.");
  if (!task.agentId) throw new repo.ConflictError("Atribua um agente antes de executar.");
  const agent = repo.getAgent(task.agentId);
  if (agent.status === "paused") throw new repo.ConflictError(`${agent.name} está em pausa no Lounge.`);
  after(() => runTask(id));
  return json({ task: { ...task, status: "running" } }, 202);
});
