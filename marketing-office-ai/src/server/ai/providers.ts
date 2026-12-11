import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { AiStatus, ProviderInfo, Settings } from "@/lib/types";
import { getDb } from "../db";

// Central de integrações de IA. As chaves vêm SOMENTE de variáveis de ambiente no servidor.

export type ProviderId = ProviderInfo["id"];

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface CompletionRequest {
  system: string;
  messages: ChatTurn[];
  maxTokens?: number;
}

export interface CompletionResult {
  text: string;
  provider: ProviderId;
  model: string;
}

export class AiError extends Error {
  constructor(
    message: string,
    public readonly provider: ProviderId,
    /** true quando a conta do provedor não pode ser usada agora (sem crédito/cobrança). */
    public readonly accountBlocked = false,
  ) {
    super(message);
  }
}

const env = (k: string) => (process.env[k] ?? "").trim();

/** Na Vercel o AI Gateway autentica pelo OIDC do próprio projeto, sem chave. */
const onVercel = () => !!env("VERCEL");

// O bloqueio fica no banco (tabela settings) para valer em todas as instâncias do servidor.
const BLOCK_MS = 10 * 60 * 1000;
function blockedReason(id: ProviderId): string | null {
  try {
    const row = getDb().prepare("SELECT value FROM settings WHERE key=?").get(`aiBlock:${id}`) as { value: string } | undefined;
    if (!row) return null;
    const b = JSON.parse(row.value) as { until: number; reason: string };
    return b.until > Date.now() ? b.reason : null;
  } catch {
    return null;
  }
}
function block(id: ProviderId, reason: string) {
  getDb()
    .prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value")
    .run(`aiBlock:${id}`, JSON.stringify({ until: Date.now() + BLOCK_MS, reason }));
}

export function providerInfos(): ProviderInfo[] {
  return [
    {
      id: "anthropic",
      label: "Anthropic (Claude)",
      configured: !!env("ANTHROPIC_API_KEY"),
      model: env("ANTHROPIC_MODEL") || "claude-opus-5-5",
      envKey: "ANTHROPIC_API_KEY",
    },
    {
      id: "gateway",
      label: "Vercel AI Gateway",
      configured: !!env("AI_GATEWAY_API_KEY") || onVercel(),
      model: env("AI_GATEWAY_MODEL") || "anthropic/claude-sonnet-5-5",
      envKey: env("AI_GATEWAY_API_KEY") || !onVercel() ? "AI_GATEWAY_API_KEY" : "OIDC da Vercel (automático)",
      unavailable: blockedReason("gateway"),
    },
    {
      id: "openai",
      label: "OpenAI",
      configured: !!env("OPENAI_API_KEY"),
      model: env("OPENAI_MODEL") || "gpt-4.1-mini",
      envKey: "OPENAI_API_KEY",
    },
    {
      // Serviço público gratuito, sem chave nem cadastro. Os textos são enviados a um terceiro.
      id: "free",
      label: "IA gratuita (Pollinations)",
      configured: env("FREE_AI") !== "off",
      model: env("FREE_AI_MODEL") || "openai",
      envKey: "sem chave (serviço público gratuito)",
      unavailable: blockedReason("free"),
    },
  ];
}

/** Decide qual provedor usar. Retorna null quando a resposta deve vir do modo demonstração. */
export function resolveProvider(settings: Settings): ProviderInfo | null {
  const infos = providerInfos();
  // A variável de ambiente tem prioridade sobre a preferência salva no painel.
  const pref = (env("AI_PROVIDER") || "auto") !== "auto" ? (env("AI_PROVIDER") as Settings["provider"]) : settings.provider;
  if (pref === "demo") return null;
  const usable = (p: ProviderInfo) => p.configured && !p.unavailable;
  if (pref !== "auto") return infos.find((p) => p.id === pref && usable(p)) ?? null;
  // Automático: provedores com chave primeiro; depois a IA gratuita; por último o Gateway via OIDC (exige cartão na Vercel).
  const rank = (p: ProviderInfo) => (p.id === "free" ? 1 : p.id === "gateway" && !env("AI_GATEWAY_API_KEY") ? 2 : 0);
  return infos.filter(usable).sort((a, b) => rank(a) - rank(b))[0] ?? null;
}

/** Motivo de a IA configurada estar fora do ar agora (ex.: conta sem crédito), ou null. */
export function unavailableNotice(): string | null {
  return providerInfos().find((p) => p.configured && p.unavailable)?.unavailable ?? null;
}

export function aiStatus(settings: Settings): AiStatus {
  const p = resolveProvider(settings);
  const envPref = env("AI_PROVIDER");
  return {
    active: p ? { mode: "ai", provider: p.id, model: p.model } : { mode: "demo", provider: null, model: null },
    providers: providerInfos(),
    preference: envPref && envPref !== "auto" ? (envPref as Settings["provider"]) : settings.provider,
  };
}

async function callAnthropic(p: ProviderInfo, req: CompletionRequest): Promise<string> {
  const client = new Anthropic({ apiKey: env("ANTHROPIC_API_KEY"), maxRetries: 2, timeout: 180_000 });
  try {
    const response = await client.beta.messages.create({
      model: p.model,
      max_tokens: req.maxTokens ?? 8000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium" },
      system: req.system,
      messages: req.messages.map((m) => ({ role: m.role, content: m.content })),
    });
    if (response.stop_reason === "refusal") {
      throw new AiError("O modelo recusou esta solicitação. Reformule o pedido e tente de novo.", "anthropic");
    }
    const text = response.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();
    if (!text) throw new AiError("O modelo não retornou texto.", "anthropic");
    return text;
  } catch (e) {
    if (e instanceof AiError) throw e;
    if (e instanceof Anthropic.AuthenticationError) throw new AiError("Chave ANTHROPIC_API_KEY inválida.", "anthropic");
    if (e instanceof Anthropic.RateLimitError) throw new AiError("Limite de uso da Anthropic atingido. Tente em instantes.", "anthropic");
    if (e instanceof Anthropic.NotFoundError) throw new AiError(`Modelo "${p.model}" não encontrado (ANTHROPIC_MODEL).`, "anthropic");
    if (e instanceof Anthropic.APIError) throw new AiError(`Erro da Anthropic (${e.status ?? "rede"}): ${e.message}`, "anthropic");
    throw new AiError(`Falha ao contatar a Anthropic: ${(e as Error).message}`, "anthropic");
  }
}

/** OpenAI e Vercel AI Gateway usam o mesmo formato (chat completions). */
async function callOpenAICompatible(p: ProviderInfo, req: CompletionRequest): Promise<string> {
  const isGateway = p.id === "gateway";
  const isFree = p.id === "free";
  const url = isGateway
    ? "https://ai-gateway.vercel.sh/v1/chat/completions"
    : isFree
      ? "https://text.pollinations.ai/openai"
      : "https://api.openai.com/v1/chat/completions";
  let key = isGateway ? env("AI_GATEWAY_API_KEY") : env("OPENAI_API_KEY");
  if (isGateway && !key && onVercel()) {
    const { getVercelOidcToken } = await import("@vercel/oidc");
    key = await getVercelOidcToken();
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 180_000);
  try {
    const body = JSON.stringify({
      model: p.model,
      ...(isFree ? {} : { max_tokens: req.maxTokens ?? 8000 }),
      messages: [{ role: "system", content: req.system }, ...req.messages],
    });
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (!isFree) headers.Authorization = `Bearer ${key}`;
    let res = await fetch(url, { method: "POST", signal: ctrl.signal, headers, body });
    // o serviço gratuito limita pedidos simultâneos: espera e tenta de novo
    for (let i = 0; isFree && (res.status === 429 || res.status >= 500) && i < 3; i++) {
      await new Promise((r) => setTimeout(r, 4000 * (i + 1)));
      res = await fetch(url, { method: "POST", signal: ctrl.signal, headers, body });
    }
    const raw = await res.text();
    if (!res.ok) {
      let detail = raw.slice(0, 300);
      try {
        detail = JSON.parse(raw)?.error?.message ?? detail;
      } catch {}
      const type = (() => {
        try {
          return String(JSON.parse(raw)?.error?.type ?? "");
        } catch {
          return "";
        }
      })();
      if (res.status === 402 || /customer_verification_required|insufficient_funds|billing/i.test(type)) {
        const reason = `${p.label}: a conta precisa de crédito ou cartão cadastrado (${detail})`.slice(0, 300);
        block(p.id, reason);
        throw new AiError(reason, p.id, true);
      }
      if (res.status === 401 || res.status === 403)
        throw new AiError(`${p.label} recusou o acesso (${p.envKey}): ${detail}`.slice(0, 400), p.id);
      if (res.status === 429) throw new AiError(`Limite de uso de ${p.label} atingido. Tente em instantes.`, p.id);
      throw new AiError(`Erro de ${p.label} (${res.status}): ${detail}`, p.id);
    }
    const data = JSON.parse(raw);
    const text = String(data?.choices?.[0]?.message?.content ?? "").trim();
    if (!text) throw new AiError("O modelo não retornou texto.", p.id);
    return text;
  } catch (e) {
    if (e instanceof AiError) throw e;
    if ((e as Error).name === "AbortError") throw new AiError(`${p.label} demorou demais para responder.`, p.id);
    throw new AiError(`Falha ao contatar ${p.label}: ${(e as Error).message}`, p.id);
  } finally {
    clearTimeout(timer);
  }
}

export async function complete(p: ProviderInfo, req: CompletionRequest): Promise<CompletionResult> {
  if (p.id === "free") {
    // Serviço gratuito sem garantia: se falhar, a resposta cai para o modo demonstração com aviso, em vez de dar erro.
    try {
      return { text: await callOpenAICompatible(p, req), provider: p.id, model: p.model };
    } catch (e) {
      const msg = e instanceof AiError ? e.message : (e as Error).message;
      throw new AiError(`IA gratuita indisponível agora (${msg}). Tente de novo em instantes.`, "free", true);
    }
  }
  const text = p.id === "anthropic" ? await callAnthropic(p, req) : await callOpenAICompatible(p, req);
  return { text, provider: p.id, model: p.model };
}
