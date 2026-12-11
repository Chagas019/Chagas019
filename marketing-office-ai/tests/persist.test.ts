import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setDb } from "@/server/db";
import * as repo from "@/server/repo";
import * as persist from "@/server/persist";

// Simula as funções moa_get_state / moa_put_state do Supabase.
let remote: { version: number; data: unknown } = { version: 0, data: null };
const fakeFetch = vi.fn(async (url: string, init: { body: string }) => {
  const b = JSON.parse(init.body);
  if (b.p_secret !== "s3gredo") return new Response("acesso negado", { status: 403 });
  if (url.endsWith("moa_get_state")) {
    const data = remote.version > b.p_known ? remote.data : null;
    return Response.json({ version: remote.version, data });
  }
  if (b.p_expected !== null && b.p_expected !== remote.version) return Response.json(-1);
  remote = { version: remote.version + 1, data: JSON.parse(JSON.stringify(b.p_data)) };
  return Response.json(remote.version);
});

function newInstance() {
  setDb(undefined);
  globalThis.__moaPersist = undefined;
}

beforeEach(() => {
  process.env.AI_PROVIDER = "demo";
  process.env.MOA_STATE_URL = "https://exemplo.supabase.co";
  process.env.MOA_STATE_KEY = "chave";
  process.env.MOA_STATE_SECRET = "s3gredo";
  remote = { version: 0, data: null };
  vi.stubGlobal("fetch", fakeFetch);
  newInstance();
});
afterEach(() => {
  delete process.env.MOA_STATE_URL;
  vi.unstubAllGlobals();
  newInstance();
});

describe("persistência remota", () => {
  it("primeira execução grava a equipe inicial", async () => {
    await persist.sync();
    expect(remote.version).toBe(1);
    expect((remote.data as { agents: unknown[] }).agents).toHaveLength(31);
  });

  it("dados sobrevivem a uma nova instância (reinício)", async () => {
    await persist.sync();
    repo.createProject({ name: "Persistente", client: "", objective: "", description: "", priority: "high", dueDate: null });
    await persist.save();
    newInstance();
    await persist.sync();
    expect(repo.listProjects().map((p) => p.name)).toEqual(["Persistente"]);
    expect(repo.listAgents()).toHaveLength(31);
  });

  it("instância desatualizada carrega a versão mais nova", async () => {
    await persist.sync();
    // outra instância grava um projeto
    const other = JSON.parse(JSON.stringify(remote.data));
    other.projects.push({ id: "p1", name: "De outra instância", client: "", objective: "", description: "", status: "active", priority: "low", due_date: null, created_at: "2026-01-01T00:00:00.000Z", updated_at: "2026-01-01T00:00:00.000Z" });
    remote = { version: remote.version + 1, data: other };
    globalThis.__moaPersist!.checkedAt = 0;
    await persist.sync();
    expect(repo.listProjects().map((p) => p.name)).toContain("De outra instância");
  });
});
