import { handle, json, body, settingsSchema } from "@/server/http";
import * as repo from "@/server/repo";
import { aiStatus } from "@/server/ai/providers";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  const settings = repo.getSettings();
  return json({ settings, ai: aiStatus(settings), authEnabled: !!process.env.APP_PASSWORD });
});

export const PUT = handle(async (req) => {
  const data = await body(req, settingsSchema);
  const settings = repo.saveSettings(data);
  repo.logActivity("system", "Configurações atualizadas.");
  return json({ settings, ai: aiStatus(settings) });
});
