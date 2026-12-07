import { handle, json, body, projectPatchSchema } from "@/server/http";
import * as repo from "@/server/repo";

export const dynamic = "force-dynamic";
type P = { id: string };

export const GET = handle<P>(async (_req, { params }) => {
  const { id } = await params;
  const project = repo.listProjects().find((p) => p.id === id);
  if (!project) throw new repo.NotFoundError("Projeto não encontrado.");
  return json({ project, tasks: repo.listTasks({ projectId: id, limit: 500 }), activities: repo.listActivities({ projectId: id, limit: 40 }) });
});

export const PATCH = handle<P>(async (req, { params }) => {
  const { id } = await params;
  const data = await body(req, projectPatchSchema);
  return json({ project: repo.updateProject(id, data) });
});

export const DELETE = handle<P>(async (_req, { params }) => {
  const { id } = await params;
  repo.deleteProject(id);
  return json({ ok: true });
});
