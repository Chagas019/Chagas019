"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/AppShell";
import { useOffice } from "@/components/Providers";
import { AgentAvatar, EmptyState, LoadingScreen, Modal, PriorityChip } from "@/components/ui";
import { ProjectForm } from "@/components/ProjectForm";
import { useFetch } from "@/lib/hooks";
import { formatDate, isOverdue } from "@/lib/api";
import type { ProjectStatus, ProjectWithStats } from "@/lib/types";
import { PROJECT_STATUS_LABEL } from "@/lib/types";

const FILTERS: (ProjectStatus | "all")[] = ["all", "active", "paused", "done"];

export default function ProjectsPage() {
  const { data, loading, error, reload } = useFetch<{ projects: ProjectWithStats[] }>("/api/projects", 6000);
  const { agents } = useOffice();
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [q, setQ] = useState("");
  const projects = useMemo(
    () =>
      (data?.projects ?? []).filter(
        (p) => (filter === "all" || p.status === filter) && `${p.name} ${p.client}`.toLowerCase().includes(q.toLowerCase()),
      ),
    [data, filter, q],
  );

  return (
    <PageShell
      title="Projetos"
      subtitle="Organize objetivos, tarefas e entregas por cliente."
      actions={<button className="btn btn-primary" onClick={() => setCreating(true)}>＋ Novo projeto</button>}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`btn btn-sm ${filter === f ? "btn-blue" : "btn-ghost"}`} aria-pressed={filter === f}>
            {f === "all" ? "Todos" : PROJECT_STATUS_LABEL[f]}
          </button>
        ))}
        <input className="input ml-auto !w-full !py-1.5 sm:!w-64" placeholder="Buscar projeto ou cliente..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar projeto" />
      </div>

      {loading ? (
        <LoadingScreen text="Carregando projetos..." />
      ) : error ? (
        <p className="text-red-300">{error}</p>
      ) : projects.length === 0 ? (
        <EmptyState icon="📁" title={data?.projects.length ? "Nenhum projeto com esse filtro" : "Nenhum projeto ainda"}>
          {!data?.projects.length && (
            <button className="btn btn-primary mt-3" onClick={() => setCreating(true)}>Criar o primeiro projeto</button>
          )}
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => {
            const pct = p.tasksTotal ? Math.round((p.tasksDone / p.tasksTotal) * 100) : 0;
            const team = p.agentIds.map((id) => agents.find((a) => a.id === id)).filter(Boolean).slice(0, 6);
            return (
              <Link key={p.id} href={`/projetos/${p.id}`} className="panel group block p-4 transition hover:-translate-y-0.5 hover:border-brand-400">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate font-pixel text-xl text-white group-hover:text-sun-400">{p.name}</h2>
                    <p className="truncate text-sm text-blue-200/70">{p.client || "Sem cliente"}</p>
                  </div>
                  <span className={`chip shrink-0 ${p.status === "active" ? "border-emerald-500/40 text-emerald-300" : p.status === "paused" ? "border-slate-500/40 text-slate-300" : "border-sun-400/50 text-sun-400"}`}>
                    {PROJECT_STATUS_LABEL[p.status]}
                  </span>
                </div>
                {p.objective && <p className="mt-2 line-clamp-2 text-sm text-blue-100/80">{p.objective}</p>}
                <div className="mt-3">
                  <div className="flex justify-between text-xs text-blue-200/80">
                    <span>{p.tasksDone}/{p.tasksTotal} tarefas</span>
                    <span className="num">{pct}%</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-ink-950/70">
                    <div className="h-full rounded-full bg-gradient-to-r from-brand-400 to-sun-400" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex -space-x-2">
                    {team.map((a) => a && <AgentAvatar key={a.id} appearance={a.appearance} size={26} className="!rounded-full" />)}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <PriorityChip priority={p.priority} />
                    {p.dueDate && <span className={isOverdue(p.dueDate) && p.status !== "done" ? "text-red-300" : "text-blue-200/70"}>⏰ {formatDate(p.dueDate)}</span>}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="Novo projeto">
        <ProjectForm
          onCancel={() => setCreating(false)}
          onSaved={(p) => {
            setCreating(false);
            reload();
            router.push(`/projetos/${p.id}`);
          }}
        />
      </Modal>
    </PageShell>
  );
}
