import { handle, json, body, agentPatchSchema } from "@/server/http";
import * as repo from "@/server/repo";

export const dynamic = "force-dynamic";
type P = { id: string };

export const GET = handle<P>(async (_req, { params }) => {
  const { id } = await params;
  const agent = repo.listAgents().find((a) => a.id === id);
  if (!agent) throw new repo.NotFoundError("Agente não encontrado.");
  return json({ agent, tasks: repo.listTasks({ agentId: id, limit: 50 }), activities: repo.listActivities({ agentId: id, limit: 20 }) });
});

export const PATCH = handle<P>(async (req, { params }) => {
  const { id } = await params;
  const data = await body(req, agentPatchSchema);
  return json({ agent: repo.updateAgent(id, data) });
});

export const DELETE = handle<P>(async (_req, { params }) => {
  const { id } = await params;
  repo.deleteAgent(id);
  return json({ ok: true });
});
