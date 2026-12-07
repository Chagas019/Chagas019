import { after } from "next/server";
import { handle, json, body, taskCreateSchema } from "@/server/http";
import * as repo from "@/server/repo";
import { runTask } from "@/server/services";
import type { TaskStatus } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export const GET = handle(async (req) => {
  const sp = new URL(req.url).searchParams;
  const status = sp.get("status") as TaskStatus | null;
  return json({
    tasks: repo.listTasks({
      agentId: sp.get("agentId") ?? undefined,
      projectId: sp.get("projectId") ?? undefined,
      departmentId: sp.get("departmentId") ?? undefined,
      status: status && ["pending", "running", "done", "failed"].includes(status) ? status : undefined,
      limit: Number(sp.get("limit")) || 100,
    }),
  });
});

export const POST = handle(async (req) => {
  const data = await body(req, taskCreateSchema);
  const agent = repo.getAgent(data.agentId);
  if (data.run && agent.status === "paused")
    throw new repo.ConflictError(`${agent.name} está em pausa. Chame de volta para a mesa ou crie a tarefa sem executar.`);
  const task = repo.createTask({ ...data, departmentId: agent.departmentId });
  if (data.run) after(() => runTask(task.id));
  return json({ task }, 201);
});
