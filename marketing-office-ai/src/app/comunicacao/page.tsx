"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PageShell } from "@/components/AppShell";
import { useOffice, useToast } from "@/components/Providers";
import { AgentAvatar, EmptyState, Field, LoadingScreen, Spinner, StatusChip } from "@/components/ui";
import { ChatBox } from "@/components/ChatBox";
import { ProjectSelect, PrioritySelect } from "@/components/forms";
import { TaskCard } from "@/components/TaskCard";
import { useFetch } from "@/lib/hooks";
import { api, timeAgo } from "@/lib/api";
import type { Agent, Priority, Task } from "@/lib/types";
import { DEPARTMENTS, DEPARTMENT_MAP, type DepartmentId } from "@/lib/departments";

const EXAMPLES = [
  { dept: "social" as const, text: "Crie uma estratégia de conteúdo para o Instagram de uma marca de fotografia mobile." },
  { dept: "copy" as const, text: "Escreva 3 variações de anúncio para um curso online de fotografia com celular." },
  { dept: "auto" as const, text: "Preciso de um plano de lançamento para uma nova linha de lentes para smartphone." },
];

function Conversations() {
  const { agents, loaded } = useOffice();
  const params = useSearchParams();
  const { data: conv } = useFetch<{ conversations: { agentId: string; lastMessage: string; lastAt: string; count: number }[] }>("/api/conversations", 5000);
  const [selected, setSelected] = useState<string | null>(params.get("agente"));
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!selected && conv?.conversations[0]) setSelected(conv.conversations[0].agentId);
  }, [conv, selected]);

  const convMap = useMemo(() => new Map((conv?.conversations ?? []).map((c) => [c.agentId, c])), [conv]);
  const list = useMemo(() => {
    const t = q.toLowerCase();
    return agents
      .filter((a) => `${a.name} ${a.role} ${DEPARTMENT_MAP[a.departmentId].name}`.toLowerCase().includes(t))
      .sort((a, b) => (convMap.get(b.id)?.lastAt ?? "").localeCompare(convMap.get(a.id)?.lastAt ?? "") || a.name.localeCompare(b.name));
  }, [agents, q, convMap]);
  const agent = agents.find((a) => a.id === selected) ?? null;

  if (!loaded) return <LoadingScreen />;
  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <aside className={`panel flex max-h-[70dvh] flex-col p-3 ${agent ? "hidden lg:flex" : ""}`}>
        <input className="input mb-2 !py-1.5" placeholder="Buscar agente..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar agente" />
        <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto scroll-thin pr-1">
          {list.map((a) => {
            const c = convMap.get(a.id);
            return (
              <li key={a.id}>
                <button
                  onClick={() => setSelected(a.id)}
                  className={`flex w-full items-center gap-2 rounded-lg p-1.5 text-left ${selected === a.id ? "bg-brand-500/25" : "hover:bg-brand-500/10"}`}
                >
                  <AgentAvatar appearance={a.appearance} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-1">
                      <span className="truncate text-sm font-semibold text-white">{a.name}</span>
                      {c && <span className="shrink-0 text-[10px] text-blue-300/50">{timeAgo(c.lastAt)}</span>}
                    </span>
                    <span className="block truncate text-xs text-blue-200/60">{c ? c.lastMessage.replace(/[#>*_`]/g, "").slice(0, 60) : `${a.role} · ${DEPARTMENT_MAP[a.departmentId].short}`}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>
      <section className={`panel flex h-[70dvh] flex-col p-4 ${agent ? "" : "hidden lg:flex"}`}>
        {agent ? (
          <>
            <div className="mb-3 flex items-center gap-3 border-b border-ink-600 pb-3">
              <button className="btn btn-ghost btn-sm lg:hidden" onClick={() => setSelected(null)} aria-label="Voltar à lista">←</button>
              <AgentAvatar appearance={agent.appearance} size={42} />
              <div className="min-w-0 flex-1">
                <p className="font-pixel text-lg leading-tight text-white">{agent.name}</p>
                <p className="truncate text-xs text-blue-200/70">{agent.role} · {DEPARTMENT_MAP[agent.departmentId].name}</p>
              </div>
              <StatusChip status={agent.status} />
            </div>
            <ChatBox key={agent.id} agent={agent} className="min-h-0 flex-1" />
          </>
        ) : (
          <div className="m-auto">
            <EmptyState icon="💬" title="Escolha um agente">Selecione alguém da lista para começar uma conversa.</EmptyState>
          </div>
        )}
      </section>
    </div>
  );
}

function DepartmentRequest() {
  const toast = useToast();
  const { agents, refresh } = useOffice();
  const [dept, setDept] = useState<DepartmentId | "auto">("social");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [projectId, setProjectId] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string[]>([]);
  const recent = useFetch<{ tasks: Task[] }>("/api/tasks?limit=12", 2500);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api<{ task: Task; agent: Agent }>("/api/requests", {
        method: "POST",
        json: { departmentId: dept, title: title.trim() || instructions.trim().slice(0, 80), instructions, projectId: projectId || null, priority, dueDate: dueDate || null },
      });
      toast("success", `Encaminhado para ${res.agent.name} (${DEPARTMENT_MAP[res.task.departmentId].name}).`);
      setSent((s) => [res.task.id, ...s]);
      setTitle("");
      setInstructions("");
      refresh();
      recent.reload();
    } catch (err) {
      toast("error", (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const tasks = recent.data?.tasks ?? [];
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <form onSubmit={submit} className="panel space-y-3 p-4">
        <h2 className="font-pixel text-xl text-white">📨 Pedido para um departamento</h2>
        <p className="text-sm text-blue-200/75">O pedido é distribuído ao especialista mais adequado. Em “Triagem automática”, a Recepção escolhe o departamento.</p>
        <Field label="Departamento">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            <button type="button" onClick={() => setDept("auto")} className={`chip justify-center !py-2 ${dept === "auto" ? "border-sun-400 bg-sun-400/20 text-sun-400" : "border-ink-600 text-blue-100 hover:bg-brand-500/15"}`} aria-pressed={dept === "auto"}>
              🧭 Triagem automática
            </button>
            {DEPARTMENTS.filter((d) => d.works).map((d) => (
              <button
                type="button"
                key={d.id}
                onClick={() => setDept(d.id)}
                aria-pressed={dept === d.id}
                className={`chip justify-center !py-2 ${dept === d.id ? "text-white" : "border-ink-600 text-blue-100 hover:bg-brand-500/15"}`}
                style={dept === d.id ? { borderColor: d.color, background: `${d.color}33` } : undefined}
              >
                {d.icon} {d.short}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Título (opcional)">
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} />
        </Field>
        <Field label="Pedido">
          <textarea className="input min-h-[120px]" value={instructions} onChange={(e) => setInstructions(e.target.value)} maxLength={8000} required placeholder="Descreva o que precisa..." />
        </Field>
        <div className="flex flex-wrap gap-1.5">
          {EXAMPLES.map((ex) => (
            <button type="button" key={ex.text} className="chip border-ink-600 text-left text-blue-200/80 hover:bg-brand-500/15" onClick={() => { setInstructions(ex.text); setDept(ex.dept); }}>
              💡 {ex.text.slice(0, 48)}…
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Field label="Projeto"><ProjectSelect value={projectId} onChange={setProjectId} /></Field>
          <Field label="Prioridade"><PrioritySelect value={priority} onChange={setPriority} /></Field>
          <Field label="Prazo"><input className="input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></Field>
        </div>
        <button className="btn btn-primary w-full" disabled={busy || !instructions.trim()}>
          {busy ? <Spinner size={14} /> : "🚀"} {dept === "auto" ? "Enviar para triagem" : `Enviar para ${DEPARTMENT_MAP[dept].name}`}
        </button>
      </form>
      <section className="panel p-4">
        <h2 className="font-pixel text-xl text-white">Pedidos recentes</h2>
        <div className="mt-3 space-y-2">
          {!recent.data ? (
            <div className="flex justify-center py-6 text-blue-200"><Spinner /></div>
          ) : tasks.length === 0 ? (
            <EmptyState icon="📭" title="Nenhum pedido ainda">Os pedidos e entregas aparecem aqui em tempo real.</EmptyState>
          ) : (
            tasks.map((t) => <TaskCard key={t.id} task={t} agent={agents.find((a) => a.id === t.agentId)} onChanged={recent.reload} defaultOpen={sent[0] === t.id} />)
          )}
        </div>
      </section>
    </div>
  );
}

function CommunicationView() {
  const params = useSearchParams();
  const [tab, setTab] = useState<"chat" | "dept">(params.get("aba") === "pedido" ? "dept" : "chat");
  return (
    <PageShell title="Comunicação" subtitle="Converse com cada agente ou envie pedidos para departamentos inteiros.">
      <div className="mb-4 flex gap-2" role="tablist">
        <button role="tab" aria-selected={tab === "chat"} className={`btn ${tab === "chat" ? "btn-blue" : "btn-ghost"}`} onClick={() => setTab("chat")}>💬 Conversas</button>
        <button role="tab" aria-selected={tab === "dept"} className={`btn ${tab === "dept" ? "btn-blue" : "btn-ghost"}`} onClick={() => setTab("dept")}>📨 Pedido a departamento</button>
      </div>
      {tab === "chat" ? <Conversations /> : <DepartmentRequest />}
    </PageShell>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <CommunicationView />
    </Suspense>
  );
}
