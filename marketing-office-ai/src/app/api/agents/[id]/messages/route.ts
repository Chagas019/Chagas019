import { handle, json, body, messageSchema } from "@/server/http";
import * as repo from "@/server/repo";
import { chat } from "@/server/services";

export const dynamic = "force-dynamic";
export const maxDuration = 300;
type P = { id: string };

export const GET = handle<P>(async (_req, { params }) => {
  const { id } = await params;
  repo.getAgent(id);
  return json({ messages: repo.listMessages(id) });
});

export const POST = handle<P>(async (req, { params }) => {
  const { id } = await params;
  const { content } = await body(req, messageSchema);
  const out = await chat(id, content);
  return json(out, 201);
});

export const DELETE = handle<P>(async (_req, { params }) => {
  const { id } = await params;
  repo.getAgent(id);
  repo.clearMessages(id);
  return json({ ok: true });
});
