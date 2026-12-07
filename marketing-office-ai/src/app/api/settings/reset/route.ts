import { handle, json } from "@/server/http";
import * as repo from "@/server/repo";

export const dynamic = "force-dynamic";

export const POST = handle(async () => {
  const running = repo.listTasks({ status: "running", limit: 1 });
  if (running.length) throw new repo.ConflictError("Há tarefas em execução. Aguarde terminarem.");
  repo.resetWorkspace();
  return json({ ok: true });
});
