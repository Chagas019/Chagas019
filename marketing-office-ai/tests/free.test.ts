import { describe, it, expect, beforeAll } from "vitest";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

beforeAll(() => {
  process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "moa-free-"));
  delete process.env.AI_PROVIDER;
  delete process.env.ANTHROPIC_API_KEY;
  delete process.env.OPENAI_API_KEY;
  delete process.env.AI_GATEWAY_API_KEY;
});

describe("IA gratuita", () => {
  it("no modo automático, sem chaves, usa a IA gratuita antes do Gateway via OIDC", async () => {
    process.env.VERCEL = "1";
    const { resolveProvider } = await import("@/server/ai/providers");
    expect(resolveProvider({ provider: "auto" } as never)?.id).toBe("free");
    expect(resolveProvider({ provider: "demo" } as never)).toBeNull();
    process.env.FREE_AI = "off";
    expect(resolveProvider({ provider: "auto" } as never)?.id).toBe("gateway");
    delete process.env.VERCEL;
    delete process.env.FREE_AI;
  });
});
