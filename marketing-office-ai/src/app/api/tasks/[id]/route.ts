import { handle, json, body, taskPatchSchema } from "@/server/http";
import * as repo from "@/server/repo";

export const dynamic = "force-dynamic";
type P = { id: string };

export const GET = handle<P>(async (_req, { params }) => {
  const { id } = await params;
  return json({ task: repo.getTask(id) });
});

export const PATCH = handle<P>(async (req, { params }) => {
  const { id } = await params;
  const data = await body(req, taskPatchSchema);
  return json({ task: repo.updateTask(id, data) });
});

export const DELETE = handle<P>(async (_req, { params }) => {
  const { id } = await params;
  repo.deleteTask(id);
  return json({ ok: true });
});
