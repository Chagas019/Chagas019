import { z } from "zod";
import { handle, json, body } from "@/server/http";
import * as repo from "@/server/repo";

export const dynamic = "force-dynamic";

export const GET = handle(async () => json(repo.listNotifications(30)));

// Marca como lidas (todas, ou só os ids enviados)
export const PATCH = handle(async (req) => {
  const { ids } = await body(req, z.object({ ids: z.array(z.string()).optional() }));
  repo.markNotificationsRead(ids);
  return json(repo.listNotifications(30));
});

export const DELETE = handle(async () => {
  repo.clearNotifications();
  return json({ ok: true });
});
