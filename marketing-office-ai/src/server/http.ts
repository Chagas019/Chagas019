import "server-only";
import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { ConflictError, NotFoundError } from "./repo";
import { AiError } from "./ai/providers";
import * as persist from "./persist";
import { DEPARTMENTS } from "@/lib/departments";

export type Ctx<P> = { params: Promise<P> };

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function handle<P = Record<string, string>>(fn: (req: Request, ctx: Ctx<P>) => Promise<Response> | Response) {
  return async (req: Request, ctx: Ctx<P>) => {
    try {
      await persist.sync();
      const res = await fn(req, ctx);
      if (req.method !== "GET") await persist.save();
      return res;
    } catch (e) {
      if (e instanceof ZodError) {
        const first = e.issues[0];
        return json({ error: `Dados inválidos: ${first.path.join(".") || "corpo"} — ${first.message}` }, 400);
      }
      if (e instanceof NotFoundError) return json({ error: e.message }, 404);
      if (e instanceof ConflictError) return json({ error: e.message }, 409);
      if (e instanceof AiError) return json({ error: e.message }, 502);
      if (e instanceof SyntaxError) return json({ error: "JSON inválido no corpo da requisição." }, 400);
      console.error("[api]", e);
      return json({ error: "Erro interno do servidor." }, 500);
    }
  };
}

export async function body<T extends z.ZodTypeAny>(req: Request, schema: T): Promise<z.infer<T>> {
  const data = await req.json();
  return schema.parse(data);
}

// ───────── Esquemas de validação ─────────
const text = (max: number) => z.string().trim().max(max);
const required = (max: number) => z.string().trim().min(1, "obrigatório").max(max);
export const priority = z.enum(["low", "medium", "high", "urgent"]);
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "use AAAA-MM-DD")
  .nullable()
  .or(z.literal("").transform(() => null));
const deptId = z.enum(DEPARTMENTS.map((d) => d.id) as [string, ...string[]]);
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const appearanceSchema = z.object({
  skin: hex,
  hair: hex,
  hairStyle: z.number().int().min(0).max(5),
  shirt: hex,
  glasses: z.boolean(),
});

export const agentCreateSchema = z.object({
  departmentId: deptId,
  name: required(40),
  role: required(80),
  specialty: text(160).default(""),
  description: text(600).default(""),
  instructions: text(3000).default(""),
  appearance: appearanceSchema.optional(),
});

export const agentPatchSchema = z.object({
  name: required(40).optional(),
  role: required(80).optional(),
  specialty: text(160).optional(),
  description: text(600).optional(),
  instructions: text(3000).optional(),
  appearance: appearanceSchema.optional(),
  status: z.enum(["available", "paused"]).optional(),
});

export const projectCreateSchema = z.object({
  name: required(120),
  client: text(120).default(""),
  objective: text(1000).default(""),
  description: text(4000).default(""),
  priority: priority.default("medium"),
  dueDate: date.optional().default(null),
});

export const projectPatchSchema = z.object({
  name: required(120).optional(),
  client: text(120).optional(),
  objective: text(1000).optional(),
  description: text(4000).optional(),
  status: z.enum(["active", "paused", "done"]).optional(),
  priority: priority.optional(),
  dueDate: date.optional(),
});

export const taskCreateSchema = z.object({
  agentId: z.string().uuid(),
  projectId: z.string().uuid().nullable().optional().default(null),
  title: required(160),
  instructions: required(8000),
  priority: priority.default("medium"),
  dueDate: date.optional().default(null),
  run: z.boolean().default(true),
});

export const taskPatchSchema = z.object({
  title: required(160).optional(),
  instructions: required(8000).optional(),
  priority: priority.optional(),
  dueDate: date.optional(),
  agentId: z.string().uuid().optional(),
  projectId: z.string().uuid().nullable().optional(),
  status: z.enum(["pending", "done"]).optional(),
});

export const requestSchema = z.object({
  departmentId: z.union([deptId, z.literal("auto")]),
  projectId: z.string().uuid().nullable().optional().default(null),
  title: required(160),
  instructions: required(8000),
  priority: priority.default("medium"),
  dueDate: date.optional().default(null),
});

export const messageSchema = z.object({ content: required(8000) });

export const settingsSchema = z.object({
  agencyName: required(80).optional(),
  provider: z.enum(["auto", "anthropic", "openai", "gateway", "free", "demo"]).optional(),
  tone: required(160).optional(),
  language: required(60).optional(),
});

export const brainstormSchema = z.object({
  topic: required(2000),
  agentIds: z.array(z.string().uuid()).min(2, "escolha pelo menos 2 agentes").max(6),
  projectId: z.string().uuid().nullable().optional().default(null),
});
