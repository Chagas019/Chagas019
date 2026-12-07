"use client";

import { useEffect, useState } from "react";
import { PageShell } from "@/components/AppShell";
import { useConfirm, useOffice, useToast } from "@/components/Providers";
import { Field, LoadingScreen, Spinner } from "@/components/ui";
import { useFetch } from "@/lib/hooks";
import { api } from "@/lib/api";
import type { AiStatus, Settings } from "@/lib/types";

export default function SettingsPage() {
  const { data, reload } = useFetch<{ settings: Settings; ai: AiStatus; authEnabled: boolean }>("/api/settings");
  const { refresh } = useOffice();
  const toast = useToast();
  const confirm = useConfirm();
  const [form, setForm] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [test, setTest] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (data && !form) setForm(data.settings);
  }, [data, form]);

  if (!data || !form) return <PageShell title="Configurações"><LoadingScreen text="Carregando configurações..." /></PageShell>;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/api/settings", { method: "PUT", json: form });
      toast("success", "Configurações salvas.");
      reload();
      refresh();
    } catch (err) {
      toast("error", (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const runTest = async () => {
    setTesting(true);
    setTest(null);
    try {
      const r = await api<{ ok: boolean; mode: string; provider?: string; model?: string; ms?: number; message?: string }>("/api/settings/test", { method: "POST" });
      setTest(r.ok ? { ok: true, message: `Conectado: ${r.provider} · ${r.model} respondeu em ${((r.ms ?? 0) / 1000).toFixed(1)}s.` } : { ok: false, message: r.message ?? "Sem provedor." });
    } catch (err) {
      setTest({ ok: false, message: (err as Error).message });
    } finally {
      setTesting(false);
    }
  };

  const reset = async () => {
    if (!(await confirm({ title: "Apagar dados de trabalho?", body: "Projetos, tarefas, entregas, conversas, atividades e notificações serão apagados. A equipe de agentes é mantida.", confirmText: "Apagar tudo", danger: true }))) return;
    try {
      await api("/api/settings/reset", { method: "POST" });
      toast("success", "Dados apagados.");
      refresh();
    } catch (err) {
      toast("error", (err as Error).message);
    }
  };

  const logout = async () => {
    await api("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  const ai = data.ai;
  const envLocked = !!ai.preference && ai.preference !== form.provider && ai.preference !== "auto";

  return (
    <PageShell title="Configurações" subtitle="Integrações de IA, identidade da agência e dados.">
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="panel p-4">
          <h2 className="font-pixel text-xl text-white">🤖 Inteligência artificial</h2>
          <div className={`mt-3 rounded-lg border px-3 py-2 text-sm ${ai.active.mode === "ai" ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200" : "border-amber-500/50 bg-amber-500/10 text-amber-200"}`}>
            {ai.active.mode === "ai" ? (
              <>✅ IA ativa: <strong>{ai.active.provider}</strong> · <code>{ai.active.model}</code></>
            ) : (
              <>⚠️ <strong>Modo demonstração.</strong> Nenhum provedor configurado (ou “demonstração” escolhido). Os agentes respondem com modelos de estrutura, sem IA.</>
            )}
          </div>

          <ul className="mt-4 space-y-2">
            {ai.providers.map((p) => (
              <li key={p.id} className="panel-flat flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="font-semibold text-white">{p.label}</p>
                  <p className="truncate text-xs text-blue-200/70">Acesso: <code>{p.envKey}</code> · modelo <code>{p.model}</code></p>
                  {p.unavailable && <p className="mt-1 text-xs text-amber-300">{p.unavailable}</p>}
                </div>
                <span className={`chip shrink-0 ${p.unavailable ? "border-amber-500/50 text-amber-300" : p.configured ? "border-emerald-500/50 text-emerald-300" : "border-slate-500/50 text-slate-300"}`}>
                  {p.unavailable ? "Sem crédito" : p.configured ? "Configurado" : "Sem chave"}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-blue-200/65">
            Por segurança, as chaves ficam apenas em variáveis de ambiente do servidor (arquivo <code>.env.local</code>) e nunca são enviadas ao navegador. Depois de adicionar uma chave, reinicie o servidor.
          </p>

          <form onSubmit={save} className="mt-4 space-y-3">
            <Field label="Provedor preferido" hint={envLocked ? `A variável AI_PROVIDER=${ai.preference} no servidor tem prioridade sobre esta escolha.` : "Automático usa o primeiro provedor com chave e, se não houver, a IA gratuita."}>
              <select className="input" value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value as Settings["provider"] })}>
                <option value="auto">Automático</option>
                <option value="anthropic">Anthropic (Claude)</option>
                <option value="gateway">Vercel AI Gateway</option>
                <option value="openai">OpenAI</option>
                <option value="free">IA gratuita (Pollinations, sem cadastro)</option>
                <option value="demo">Somente demonstração (sem IA)</option>
              </select>
            </Field>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-blue" onClick={runTest} disabled={testing}>
                {testing ? <Spinner size={14} /> : "🔌"} Testar conexão
              </button>
            </div>
            {test && (
              <p className={`rounded-md px-3 py-2 text-sm ${test.ok ? "bg-emerald-500/10 text-emerald-200" : "bg-red-500/10 text-red-200"}`} role="status">
                {test.message}
              </p>
            )}

            <h2 className="pt-3 font-pixel text-xl text-white">🏢 Agência</h2>
            <Field label="Nome da agência">
              <input className="input" value={form.agencyName} onChange={(e) => setForm({ ...form, agencyName: e.target.value })} maxLength={80} required />
            </Field>
            <Field label="Tom de voz padrão dos agentes">
              <input className="input" value={form.tone} onChange={(e) => setForm({ ...form, tone: e.target.value })} maxLength={160} required />
            </Field>
            <Field label="Idioma das respostas">
              <input className="input" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} maxLength={60} required />
            </Field>
            <button className="btn btn-primary" disabled={saving}>{saving && <Spinner size={14} />} Salvar configurações</button>
          </form>
        </section>

        <div className="space-y-5">
          <section className="panel p-4">
            <h2 className="font-pixel text-xl text-white">🔑 Como ativar a IA</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-blue-100/85">
              <li>Copie <code>.env.example</code> para <code>.env.local</code> na pasta do projeto.</li>
              <li>
                Preencha <strong>uma</strong> das chaves: <code>ANTHROPIC_API_KEY</code>, <code>AI_GATEWAY_API_KEY</code> ou <code>OPENAI_API_KEY</code>.
              </li>
              <li>(Opcional) Troque o modelo em <code>ANTHROPIC_MODEL</code>, <code>AI_GATEWAY_MODEL</code> ou <code>OPENAI_MODEL</code>.</li>
              <li>Reinicie o servidor e clique em <strong>Testar conexão</strong>.</li>
            </ol>
          </section>

          <section className="panel p-4">
            <h2 className="font-pixel text-xl text-white">🔒 Acesso</h2>
            <p className="mt-2 text-sm text-blue-100/85">
              {data.authEnabled
                ? "O painel está protegido por senha (APP_PASSWORD)."
                : "O painel está aberto. Para exigir senha, defina APP_PASSWORD e SESSION_SECRET no servidor."}
            </p>
            {data.authEnabled && <button className="btn btn-ghost mt-3" onClick={logout}>Sair</button>}
          </section>

          <section className="panel border-red-500/40 p-4">
            <h2 className="font-pixel text-xl text-red-300">⚠️ Zona de perigo</h2>
            <p className="mt-2 text-sm text-blue-100/85">Apaga projetos, tarefas, entregas, conversas, atividades e notificações. A equipe é mantida.</p>
            <button className="btn btn-danger mt-3" onClick={reset}>Apagar dados de trabalho</button>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
