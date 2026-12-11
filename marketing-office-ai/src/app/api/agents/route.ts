import { handle, json, body, agentCreateSchema } from "@/server/http";
import * as repo from "@/server/repo";
import { appearanceFor } from "@/server/roster";
import type { DepartmentId } from "@/lib/departments";

export const dynamic = "force-dynamic";

export const GET = handle(async (req) => {
  const q = new URL(req.url).searchParams.get("q")?.toLowerCase().trim();
  let agents = repo.listAgents();
  if (q) agents = agents.filter((a) => `${a.name} ${a.role} ${a.specialty}`.toLowerCase().includes(q));
  return json({ agents });
});

export const POST = handle(async (req) => {
  const data = await body(req, agentCreateSchema);
  const agent = repo.createAgent({
    ...data,
    departmentId: data.departmentId as DepartmentId,
    appearance: data.appearance ?? appearanceFor(data.name + data.role + Date.now()),
  });
  return json({ agent }, 201);
});
