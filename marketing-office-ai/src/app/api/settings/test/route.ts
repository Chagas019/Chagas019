import { handle, json } from "@/server/http";
import * as repo from "@/server/repo";
import { complete, resolveProvider } from "@/server/ai/providers";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

// Faz uma chamada curta ao provedor ativo para validar a configuração.
export const POST = handle(async () => {
  const provider = resolveProvider(repo.getSettings());
  if (!provider) return json({ ok: false, mode: "demo", message: "Nenhum provedor de IA configurado: o escritório está em modo demonstração." });
  const started = Date.now();
  const out = await complete(provider, {
    system: "Responda apenas com a palavra OK.",
    messages: [{ role: "user", content: "Teste de conexão." }],
    maxTokens: 2000,
  });
  return json({ ok: true, mode: "ai", provider: out.provider, model: out.model, ms: Date.now() - started, sample: out.text.slice(0, 80) });
});
