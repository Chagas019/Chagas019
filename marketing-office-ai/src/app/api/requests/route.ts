import { after } from "next/server";
import { handle, json, body, requestSchema } from "@/server/http";
import { createDepartmentRequest, runTask } from "@/server/services";
import type { DepartmentId } from "@/lib/departments";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

// Envia uma solicitação a um departamento inteiro (ou à triagem automática).
export const POST = handle(async (req) => {
  const data = await body(req, requestSchema);
  const { task, agent } = await createDepartmentRequest({ ...data, departmentId: data.departmentId as DepartmentId | "auto" });
  after(() => runTask(task.id));
  return json({ task, agent }, 201);
});
