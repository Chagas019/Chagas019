import { handle, json } from "@/server/http";
import * as repo from "@/server/repo";
import { aiStatus } from "@/server/ai/providers";

export const dynamic = "force-dynamic";

// Estado do escritório usado pelo mapa (consultado periodicamente).
export const GET = handle(async () => {
  const settings = repo.getSettings();
  return json({
    agents: repo.listAgents(),
    stats: repo.getStats(),
    ai: aiStatus(settings),
    settings,
    notifications: repo.listNotifications(20),
  });
});
