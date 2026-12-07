"use client";

import { useState } from "react";
import type { AgentWithStats, Task } from "@/lib/types";
import { api, formatDate, isOverdue, timeAgo } from "@/lib/api";
import { DEPARTMENT_MAP } from "@/lib/departments";
import { useConfirm, useOffice, useToast } from "./Providers";
import { AgentAvatar, Markdown, ModeBadge, PriorityChip, Spinner, TaskStatusChip } from "./ui";

export function TaskCard({
  task,
  agent,
  onChanged,
  defaultOpen = false,
  showAgent = true,
}: {
  task: Task;
  agent?: AgentWithStats | null;
  onChanged?(): void;
  defaultOpen?: boolean;
  showAgent?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();
  const { refresh } = useOffice();

  const act = async (fn: () => Promise<unknown>, ok: string) => {
    setBusy(true);
    try {
      await fn();
      toast("success", ok);
      onChanged?.();
      refresh();
    } catch (e) {
      toast("error", (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    if (!task.result) return;
    try {
      await navigator.clipboard.writeText(task.result);
      toast("success", "Entrega copiada.");
    } catch {
      toast("error", "Não foi possível copiar.");
    }
  };

  const download = () => {
    if (!task.result) return;
    const blob = new Blob([task.result], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${task.title.replace(/[^\w\-À-ú ]+/g, "").trim().slice(0, 60) || "entrega"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="panel-flat overflow-hidden">
      <button className="flex w-full items-start gap-3 p-3 text-left hover:bg-brand-500/5" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {showAgent && agent && <AgentAvatar appearance={agent.appearance} size={34} />}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-white">{task.title}</span>
          <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-blue-200/70">
            <TaskStatusChip status={task.status} />
            <PriorityChip priority={task.priority} />
            <ModeBadge mode={task.mode} provider={task.provider} />
            {showAgent && agent && (
              <span>
                {agent.name} · {DEPARTMENT_MAP[task.departmentId].short}
              </span>
            )}
            {task.dueDate && (
              <span className={isOverdue(task.dueDate) && task.status !== "done" ? "text-red-300" : ""}>⏰ {formatDate(task.dueDate)}</span>
            )}
            <span className="text-blue-300/50">{timeAgo(task.createdAt)}</span>
          </span>
        </span>
        <span className={`mt-1 text-blue-300 transition ${open ? "rotate-180" : ""}`} aria-hidden>
          ▾
        </span>
      </button>
      {open && (
        <div className="border-t border-ink-600/60 p-3 animate-fade">
          <p className="label">Instruções</p>
          <p className="whitespace-pre-wrap text-sm text-blue-100/85">{task.instructions}</p>
          {task.routingNote && <p className="mt-2 rounded-md bg-brand-500/10 px-2 py-1.5 text-xs text-blue-200/80">🧭 {task.routingNote}</p>}
          {task.status === "running" && (
            <p className="mt-3 flex items-center gap-2 text-sm text-orange-300">
              <Spinner size={14} /> {agent?.name ?? "O agente"} está trabalhando nesta tarefa...
            </p>
          )}
          {task.status === "failed" && task.error && (
            <p className="mt-3 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200" role="alert">
              {task.error}
            </p>
          )}
          {task.result && (
            <div className="mt-3 rounded-lg border border-ink-600 bg-ink-950/50 p-3">
              <div className="mb-1 flex items-center justify-between">
                <p className="label !mb-0">Entrega</p>
                <span className="text-[11px] text-blue-300/50">{task.model ?? ""}</span>
              </div>
              <Markdown>{task.result}</Markdown>
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {(task.status === "pending" || task.status === "failed") && (
              <button className="btn btn-blue btn-sm" disabled={busy} onClick={() => act(() => api(`/api/tasks/${task.id}/run`, { method: "POST" }), "Tarefa enviada para execução.")}>
                {task.status === "failed" ? "↻ Tentar novamente" : "▶ Executar"}
              </button>
            )}
            {task.result && (
              <>
                <button className="btn btn-ghost btn-sm" onClick={copy}>
                  📋 Copiar
                </button>
                <button className="btn btn-ghost btn-sm" onClick={download}>
                  ⬇ Baixar .md
                </button>
              </>
            )}
            {task.status === "pending" && (
              <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => act(() => api(`/api/tasks/${task.id}`, { method: "PATCH", json: { status: "done" } }), "Marcada como concluída.")}>
                ✓ Marcar concluída
              </button>
            )}
            {task.status !== "running" && (
              <button
                className="btn btn-danger btn-sm ml-auto"
                disabled={busy}
                onClick={async () => {
                  if (await confirm({ title: "Excluir tarefa?", body: `"${task.title}" e sua entrega serão apagadas.`, confirmText: "Excluir", danger: true }))
                    act(() => api(`/api/tasks/${task.id}`, { method: "DELETE" }), "Tarefa excluída.");
                }}
              >
                Excluir
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
