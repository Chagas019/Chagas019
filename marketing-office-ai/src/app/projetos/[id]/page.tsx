"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { PageShell } from "@/components/AppShell";
import { useConfirm, useOffice, useToast } from "@/components/Providers";
import { AgentAvatar, EmptyState, Field, LoadingScreen, Modal, PriorityChip } from "@/components/ui";
import { TaskForm } from "@/components/forms";
import { ProjectForm } from "@/components/ProjectForm";
import { TaskCard } from "@/components/TaskCard";
import { useFetch } from "@/lib/hooks";
import { api, formatDate, isOverdue, timeAgo } from "@/lib/api";
import type { Activity, ProjectStatus, ProjectWithStats, Task, TaskStatus } from "@/lib/types";
import { PROJECT_STATUS_LABEL, TASK_STATUS_LABEL } from "@/lib/types";
import { DEPARTMENTS, type DepartmentId } from "@/lib/departments";

const COLUMNS: TaskStatus[] = ["pending", "running", "done", "failed"];

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const { agents, refresh } = useOffice();
  const [editing, setEditing] = useState(false);
  const [target, setTarget] = useState<string>("auto");
  const { data, error, loading, reload } = useFetch<{ project: ProjectWithStats; tasks: Task[]; activities: Activity[] }>(`/api/projects/${id}`, 3000);

  if (loading) return <PageShell title="Projeto"><LoadingScreen text="Abrindo projeto..." /></PageShell>;
  if (error || !data)
    return (
      <PageShell title="Projeto">
        <EmptyState icon="🔍" title="Projeto não encontrado">
          <Link href="/projetos" className="btn btn-ghost mt-3">← Voltar aos projetos</Link>
        </EmptyState>
      </PageShell>
    );

  const { project: p, tasks, activities } = data;
  const pct = p.tasksTotal ? Math.round((p.tasksDone / p.tasksTotal) * 100) : 0;
  const team = [...new Set(tasks.map((t) => t.agentId).filter(Boolean))].map((aid) => agents.find((a) => a.id === aid)).filter(Boolean);

  const setStatus = async (status: ProjectStatus) => {
    try {
      await api(`/api/projects/${p.id}`, { method: "PATCH", json: { status } });
      toast("success", `Projeto ${PROJECT_STATUS_LABEL[status].toLowerCase()}.`);
      reload();
    } catch (e) {
      toast("error", (e as Error).message);
    }
  };

  const remove = async () => {
    if (!(await confirm({ title: "Excluir projeto?", body: `"${p.name}" e todas as ${p.tasksTotal} tarefas e entregas serão apagadas. Não dá para desfazer.`, confirmText: "Excluir projeto", danger: true }))) return;
    try {
      await api(`/api/projects/${p.id}`, { method: "DELETE" });
      toast("success", "Projeto excluído.");
      refresh();
      router.push("/projetos");
    } catch (e) {
      toast("error", (e as Error).message);
    }
  };

  const formTarget =
    target.startsWith("agent:")
      ? ({ kind: "agent", agentId: target.slice(6), disabledReason: agents.find((a) => a.id === target.slice(6))?.status === "paused" ? "Este agente está em pausa no Lounge." : null } as const)
      : ({ kind: "department", departmentId: (target.startsWith("dept:") ? target.slice(5) : "auto") as DepartmentId | "auto" } as const);

  return (
    <PageShell
      title={p.name}
      subtitle={p.client ? `Cliente: ${p.client}` : "Projeto sem cliente definido"}
      actions={
        <>
          <Link href="/projetos" className="btn btn-ghost">← Projetos</Link>
          <button className="btn btn-ghost" onClick={() => setEditing(true)}>✏️ Editar</button>
          <button className="btn btn-danger" onClick={remove}>Excluir</button>
        </>
      }
    >
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="panel p-4 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="label !mb-0">Status</span>
            {(["active", "paused", "done"] as ProjectStatus[]).map((s) => (
              <button key={s} className={`btn btn-sm ${p.status === s ? "btn-blue" : "btn-ghost"}`} onClick={() => p.status !== s && setStatus(s)} aria-pressed={p.status === s}>
                {PROJECT_STATUS_LABEL[s]}
              </button>
            ))}
            <span className="ml-auto flex items-center gap-2 text-sm">
              <PriorityChip priority={p.priority} />
              <span className={isOverdue(p.dueDate) && p.status !== "done" ? "text-red-300" : "text-blue-200/80"}>⏰ {formatDate(p.dueDate)}</span>
            </span>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="label">Objetivo</p>
              <p className="whitespace-pre-wrap text-sm text-blue-50">{p.objective || "—"}</p>
            </div>
            <div>
              <p className="label">Contexto</p>
              <p className="whitespace-pre-wrap text-sm text-blue-100/80">{p.description || "—"}</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-sm text-blue-100">
              <span>Andamento: {p.tasksDone} de {p.tasksTotal} tarefas concluídas</span>
              <span className="num">{pct}%</span>
            </div>
            <div className="mt-1 h-3 overflow-hidden rounded-full bg-ink-950/70">
              <div className="h-full rounded-full bg-gradient-to-r from-brand-400 to-sun-400 transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
          {team.length > 0 && (
            <div className="mt-4">
              <p className="label">Equipe envolvida</p>
              <div className="flex flex-wrap gap-2">
                {team.map((a) => a && (
                  <Link key={a.id} href={`/?agente=${a.id}`} className="flex items-center gap-1.5 rounded-full border border-ink-600 py-0.5 pl-0.5 pr-2.5 text-sm hover:bg-brand-500/15">
                    <AgentAvatar appearance={a.appearance} size={24} className="!rounded-full" />
                    {a.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="panel p-4">
          <h2 className="font-pixel text-xl text-white">➕ Nova tarefa</h2>
          <div className="mt-3">
            <Field label="Enviar para">
              <select className="input" value={target} onChange={(e) => setTarget(e.target.value)}>
                <option value="auto">🧭 Triagem automática (Recepção decide)</option>
                <optgroup label="Departamento inteiro">
                  {DEPARTMENTS.filter((d) => d.works).map((d) => (
                    <option key={d.id} value={`dept:${d.id}`}>{d.icon} {d.name}</option>
                  ))}
                </optgroup>
                {DEPARTMENTS.filter((d) => d.works).map((d) => (
                  <optgroup key={d.id} label={`Agente — ${d.name}`}>
                    {agents.filter((a) => a.departmentId === d.id).map((a) => (
                      <option key={a.id} value={`agent:${a.id}`}>{a.name} · {a.role}{a.status === "paused" ? " (pausa)" : ""}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </Field>
            <div className="mt-3">
              <TaskForm key={`${target}-${p.id}`} target={formTarget} defaultProjectId={p.id} onCreated={() => reload()} />
            </div>
          </div>
        </section>
      </div>

      <section className="mt-5">
        <h2 className="mb-3 font-pixel text-2xl text-white">Tarefas</h2>
        {tasks.length === 0 ? (
          <EmptyState icon="🗂️" title="Nenhuma tarefa neste projeto">Use o formulário “Nova tarefa” para acionar a equipe.</EmptyState>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {COLUMNS.map((col) => {
              const list = tasks.filter((t) => t.status === col);
              return (
                <div key={col} className="panel-flat p-3">
                  <p className="mb-2 flex items-center justify-between font-pixel text-lg text-white">
                    {TASK_STATUS_LABEL[col]}
                    <span className="num text-sm text-blue-200/70">{list.length}</span>
                  </p>
                  <div className="space-y-2">
                    {list.length === 0 ? (
                      <p className="py-3 text-center text-xs text-blue-300/50">Vazio</p>
                    ) : (
                      list.map((t) => <TaskCard key={t.id} task={t} agent={agents.find((a) => a.id === t.agentId)} onChanged={reload} />)
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="panel mt-5 p-4">
        <h2 className="font-pixel text-xl text-white">Histórico do projeto</h2>
        {activities.length === 0 ? (
          <p className="mt-2 text-sm text-blue-200/70">Sem atividades.</p>
        ) : (
          <ul className="mt-3 space-y-1.5">
            {activities.map((a) => (
              <li key={a.id} className="flex justify-between gap-3 text-sm text-blue-100/85">
                <span>{a.agentId && agents.find((x) => x.id === a.agentId) ? "🧑‍💻" : "📌"} {a.message}</span>
                <span className="shrink-0 text-xs text-blue-300/50">{timeAgo(a.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal open={editing} onClose={() => setEditing(false)} title="Editar projeto">
        <ProjectForm
          project={p}
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            reload();
          }}
        />
      </Modal>
    </PageShell>
  );
}
