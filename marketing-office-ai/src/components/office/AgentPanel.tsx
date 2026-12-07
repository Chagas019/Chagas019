"use client";

import { useState } from "react";
import type { Activity, AgentWithStats, Task } from "@/lib/types";
import { DEPARTMENT_MAP } from "@/lib/departments";
import { api, timeAgo } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { useConfirm, useOffice, useToast } from "../Providers";
import { AgentAvatar, EmptyState, Markdown, Modal, ModeBadge, Spinner, StatusChip } from "../ui";
import { AgentForm, TaskForm } from "../forms";
import { TaskCard } from "../TaskCard";
import { ChatBox } from "../ChatBox";
import { Drawer } from "./Drawer";

type Tab = "perfil" | "conversa" | "tarefas";

export function AgentPanel({ agent, onClose, onOpenRoom }: { agent: AgentWithStats; onClose(): void; onOpenRoom(): void }) {
  const [tab, setTab] = useState<Tab>("perfil");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();
  const { refresh } = useOffice();
  const dept = DEPARTMENT_MAP[agent.departmentId];
  const hasRunning = agent.status === "working" || agent.tasksOpen > 0;
  const { data, reload } = useFetch<{ tasks: Task[]; activities: Activity[] }>(`/api/agents/${agent.id}`, hasRunning ? 2000 : 0);
  const tasks = data?.tasks ?? [];
  const latest = tasks.find((t) => t.status === "running") ?? tasks.find((t) => t.result) ?? tasks[0];

  const toggleBreak = async () => {
    setBusy(true);
    try {
      await api(`/api/agents/${agent.id}`, { method: "PATCH", json: { status: agent.status === "paused" ? "available" : "paused" } });
      await refresh();
      toast("success", agent.status === "paused" ? `${agent.name} voltou para a mesa.` : `${agent.name} foi para o Lounge.`);
    } catch (e) {
      toast("error", (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!(await confirm({ title: `Remover ${agent.name}?`, body: "O agente sai da equipe e a conversa é apagada. As tarefas ficam no histórico, sem responsável.", confirmText: "Remover", danger: true })))
      return;
    try {
      await api(`/api/agents/${agent.id}`, { method: "DELETE" });
      toast("success", `${agent.name} saiu da equipe.`);
      await refresh();
      onClose();
    } catch (e) {
      toast("error", (e as Error).message);
    }
  };

  return (
    <Drawer onClose={onClose} accent={dept.color} label={`Agente ${agent.name}`}>
      <div className="flex items-start gap-3">
        <AgentAvatar appearance={agent.appearance} size={72} frame={agent.status === "working" ? "typeA" : "idle"} bg={`${dept.color}33`} />
        <div className="min-w-0 flex-1">
          <h2 className="font-pixel text-2xl leading-tight text-white">{agent.name}</h2>
          <p className="text-sm text-blue-100">{agent.role}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <StatusChip status={agent.status} />
            <button className="chip border-ink-600 text-blue-200 hover:bg-brand-500/15" style={{ borderColor: dept.color }} onClick={onOpenRoom}>
              {dept.icon} {dept.name}
            </button>
          </div>
        </div>
      </div>

      {agent.status === "working" && agent.currentTask && (
        <p className="mt-3 flex items-center gap-2 rounded-lg border border-orange-500/40 bg-orange-500/10 px-3 py-2 text-sm text-orange-200">
          <Spinner size={12} /> Trabalhando em: <strong className="truncate">{agent.currentTask}</strong>
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn btn-blue btn-sm" onClick={() => setTab("conversa")}>
          💬 Conversar
        </button>
        <button className="btn btn-ghost btn-sm" onClick={toggleBreak} disabled={busy || agent.status === "working"} title={agent.status === "working" ? "Aguarde terminar a tarefa" : ""}>
          {agent.status === "paused" ? "🪑 Voltar à mesa" : "☕ Pausa no Lounge"}
        </button>
        <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>
          ✏️ Editar
        </button>
      </div>

      <div className="mt-4 flex gap-1 border-b border-ink-600" role="tablist">
        {(["perfil", "conversa", "tarefas"] as Tab[]).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-3 py-2 font-pixel text-[15px] capitalize ${tab === t ? "border-sun-400 text-sun-400" : "border-transparent text-blue-200/70 hover:text-white"}`}
          >
            {t === "tarefas" ? `Tarefas (${tasks.length})` : t === "perfil" ? "Perfil" : "Conversa"}
          </button>
        ))}
      </div>

      <div className="mt-4 min-h-0 flex-1">
        {tab === "perfil" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 text-center">
              <Stat label="Concluídas" value={agent.tasksDone} />
              <Stat label="Em aberto" value={agent.tasksOpen} />
            </div>
            <div>
              <p className="label">Especialidade</p>
              <p className="text-sm text-white">{agent.specialty || "—"}</p>
            </div>
            <div>
              <p className="label">Descrição</p>
              <p className="text-sm text-blue-100/85">{agent.description || "—"}</p>
            </div>
            <div className="rounded-xl border-2 border-ink-600 bg-ink-950/40 p-3">
              <p className="mb-2 font-pixel text-lg text-white">📝 Enviar instruções</p>
              <TaskForm
                target={{ kind: "agent", agentId: agent.id, disabledReason: agent.status === "paused" ? `${agent.name} está em pausa. Chame de volta para a mesa.` : null }}
                onCreated={() => reload()}
              />
            </div>
            <div>
              <p className="label">Resultado mais recente</p>
              {!latest ? (
                <EmptyState icon="📭" title="Nenhuma entrega ainda">
                  Envie uma tarefa e o resultado aparece aqui.
                </EmptyState>
              ) : latest.status === "running" ? (
                <div className="panel-flat flex items-center gap-2 p-3 text-sm text-orange-300">
                  <Spinner size={14} /> Produzindo &quot;{latest.title}&quot;...
                </div>
              ) : latest.result ? (
                <div className="panel-flat p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="truncate font-semibold text-white">{latest.title}</p>
                    <ModeBadge mode={latest.mode} provider={latest.provider} />
                  </div>
                  <div className="max-h-80 overflow-y-auto scroll-thin">
                    <Markdown>{latest.result}</Markdown>
                  </div>
                </div>
              ) : (
                <TaskCard task={latest} agent={agent} onChanged={reload} showAgent={false} defaultOpen />
              )}
            </div>
            {data && data.activities.length > 0 && (
              <div>
                <p className="label">Atividade</p>
                <ul className="space-y-1.5">
                  {data.activities.slice(0, 8).map((a) => (
                    <li key={a.id} className="flex justify-between gap-2 text-xs text-blue-200/80">
                      <span>{a.message}</span>
                      <span className="shrink-0 text-blue-300/50">{timeAgo(a.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <button className="btn btn-danger btn-sm" onClick={remove} disabled={agent.status === "working"}>
              Remover da equipe
            </button>
          </div>
        )}
        {tab === "conversa" && <ChatBox agent={agent} className="h-[calc(100dvh-380px)] min-h-[320px]" />}
        {tab === "tarefas" && (
          <div className="space-y-2">
            {!data ? (
              <div className="flex justify-center py-6 text-blue-200">
                <Spinner />
              </div>
            ) : tasks.length === 0 ? (
              <EmptyState icon="🗂️" title="Sem tarefas">
                O histórico de tarefas de {agent.name} aparece aqui.
              </EmptyState>
            ) : (
              tasks.map((t) => <TaskCard key={t.id} task={t} agent={agent} onChanged={reload} showAgent={false} />)
            )}
          </div>
        )}
      </div>

      <Modal open={editing} onClose={() => setEditing(false)} title={`Editar ${agent.name}`} wide>
        <AgentForm agent={agent} onSaved={() => setEditing(false)} onCancel={() => setEditing(false)} />
      </Modal>
    </Drawer>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="panel-flat px-2 py-2">
      <p className="num text-2xl text-sun-400">{value}</p>
      <p className="text-[11px] uppercase tracking-wide text-blue-200/70">{label}</p>
    </div>
  );
}
