import { handle, json, body, projectCreateSchema } from "@/server/http";
import * as repo from "@/server/repo";

export const dynamic = "force-dynamic";

export const GET = handle(async () => json({ projects: repo.listProjects() }));

export const POST = handle(async (req) => {
  const data = await body(req, projectCreateSchema);
  const project = repo.createProject({ ...data, dueDate: data.dueDate ?? null });
  repo.notify("Projeto criado", `"${project.name}" está ativo.`, `/projetos/${project.id}`);
  return json({ project }, 201);
});
