import { handle, json } from "@/server/http";
import * as repo from "@/server/repo";

export const dynamic = "force-dynamic";
export const GET = handle(async (req) => {
  const limit = Number(new URL(req.url).searchParams.get("limit")) || 50;
  return json({ activities: repo.listActivities({ limit }) });
});
