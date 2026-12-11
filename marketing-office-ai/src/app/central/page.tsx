"use client";

import Link from "next/link";
import { PageShell } from "@/components/AppShell";
import { useOffice } from "@/components/Providers";
import { AgentAvatar, EmptyState, LoadingScreen, Spinner } from "@/components/ui";
import { TaskCard } from "@/components/TaskCard";
import { useFetch } from "@/lib/hooks";
import { timeAgo } from "@/lib/api";
import type { Activity, Task } from "@/lib/types";
import { DEPARTMENT_MAP } from "@/lib/departments";

const ACT_ICON: Record<string, string> = { task: "🗂️", project: "📁", agent: "🧑‍💻", system: "⚙️", lounge: "☕" };

export default function CentralPage() {
  const { stats, agents, loaded } = useOffice();
  const working = stats?.agents.working ?? 0;
  const acts = useFetch<{ activities: Activity[] }>("/api/activities?limit=40", 4000);
  const running = useFetch<{ tasks: Task[] }>("/api/tasks?status=running&limit=20", working ? 2000 : 5000);
  const failed = useFetch<{ tasks: Task[] }>("/api/tasks?status=failed&limit=5", 8000);

  if (!loaded || !stats) return <PageShell title="Central de Comando"><LoadingScreen text="Carregando indicadores..." /></PageShell>;

  const maxDay = Math.max(1, ...stats.last7Days.map((d) => Math.max(d.done, d.created)));
  const maxDept = Math.max(1, ...stats.byDepartment.map((d) => d.done + d.open));

  return (
    <PageShell title="Central de Comando" subtitle="Indicadores calculados em tempo real a partir dos dados do escritório." actions={<Link href="/" className="btn btn-ghost">🏢 Voltar ao escritório</Link>}>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8" aria-label="Indicadores">
        <Kpi label="Agentes" value={stats.agents.total} icon="👥" />
        <Kpi label="Disponíveis" value={stats.agents.available} icon="🟢" tone="text-emerald-300" />
        <Kpi label="Trabalhando" value={stats.agents.working} icon="⚡" tone="text-orange-300" />
        <Kpi label="Em pausa" value={stats.agents.paused} icon="☕" tone="text-slate-300" />
        <Kpi label="Pendentes" value={stats.tasks.pending + stats.tasks.running} icon="⏳" tone="text-sky-300" />
        <Kpi label="Concluídas" value={stats.tasks.done} icon="✅" tone="text-sun-400" />
        <Kpi label="Projetos ativos" value={stats.projects.active} icon="📁" tone="text-violet-300" />
        <Kpi
          label="Produtividade"
          value={stats.productivity === null ? "—" : `${stats.productivity}%`}
          icon="📈"
          tone="text-emerald-300"
          hint={stats.productivity === null ? "Sem tarefas finalizadas ainda" : `${stats.tasks.done} concluídas de ${stats.tasks.done + stats.tasks.failed} finalizadas`}
        />
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <section className="panel p-4 lg:col-span-2">
          <h2 className="font-pixel text-xl text-white">Últimos 7 dias</h2>
          <p className="text-xs text-blue-200/70">Tarefas criadas e concluídas por dia (UTC).</p>
          {stats.tasks.total === 0 ? (
            <div className="mt-4">
              <EmptyState icon="📊" title="Sem dados ainda">
                O gráfico ganha vida quando a equipe começar a receber tarefas.
              </EmptyState>
            </div>
          ) : (
            <>
              <div className="mt-4 flex h-48 items-end gap-2 sm:gap-4" role="img" aria-label={stats.last7Days.map((d) => `${d.date}: ${d.created} criadas, ${d.done} concluídas`).join("; ")}>
                {stats.last7Days.map((d) => (
                  <div key={d.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                    <div className="flex h-full w-full items-end justify-center gap-1">
                      <Bar value={d.created} max={maxDay} color="bg-brand-400" />
                      <Bar value={d.done} max={maxDay} color="bg-sun-400" />
                    </div>
                    <span className="text-[11px] text-blue-200/70">{d.date.slice(8, 10)}/{d.date.slice(5, 7)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-4 text-xs text-blue-100">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand-400" />Criadas</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-sun-400" />Concluídas</span>
              </div>
            </>
          )}
        </section>

        <section className="panel p-4">
          <h2 className="font-pixel text-xl text-white">Por departamento</h2>
          <ul className="mt-3 space-y-2.5">
            {stats.byDepartment.map((d) => {
              const dept = DEPARTMENT_MAP[d.departmentId];
              return (
                <li key={d.departmentId}>
                  <Link href={`/?sala=${d.departmentId}`} className="group block">
                    <div className="flex justify-between text-sm">
                      <span className="text-blue-100 group-hover:text-white">{dept.icon} {dept.name}</span>
                      <span className="num text-xs text-blue-200/80">{d.done} ✓ · {d.open} abertas</span>
                    </div>
                    <div className="mt-1 flex h-2 overflow-hidden rounded-full bg-ink-950/70">
                      <span style={{ width: `${(d.done / maxDept) * 100}%`, background: dept.color }} />
                      <span style={{ width: `${(d.open / maxDept) * 100}%`, background: dept.color, opacity: 0.35 }} />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <section className="panel p-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-pixel text-xl text-white">Em execução agora</h2>
            {working > 0 && <span className="chip border-orange-500/40 text-orange-300"><Spinner size={10} /> {working} trabalhando</span>}
          </div>
          <div className="mt-3 space-y-2">
            {!running.data ? (
              <div className="flex justify-center py-6 text-blue-200"><Spinner /></div>
            ) : running.data.tasks.length === 0 ? (
              <EmptyState icon="😴" title="Ninguém trabalhando agora">
                Envie tarefas pelo <Link className="underline" href="/">escritório</Link> ou pela <Link className="underline" href="/comunicacao">Comunicação</Link>.
              </EmptyState>
            ) : (
              running.data.tasks.map((t) => <TaskCard key={t.id} task={t} agent={agents.find((a) => a.id === t.agentId)} onChanged={running.reload} />)
            )}
          </div>
          {failed.data && failed.data.tasks.length > 0 && (
            <>
              <h3 className="mt-5 font-pixel text-lg text-red-300">Precisam de atenção</h3>
              <div className="mt-2 space-y-2">
                {failed.data.tasks.map((t) => (
                  <TaskCard key={t.id} task={t} agent={agents.find((a) => a.id === t.agentId)} onChanged={failed.reload} />
                ))}
              </div>
            </>
          )}
        </section>

        <section className="panel p-4">
          <h2 className="font-pixel text-xl text-white">Histórico de atividades</h2>
          <ul className="mt-3 max-h-[520px] space-y-2 overflow-y-auto scroll-thin pr-1">
            {!acts.data ? (
              <li className="flex justify-center py-6 text-blue-200"><Spinner /></li>
            ) : acts.data.activities.length === 0 ? (
              <li className="text-sm text-blue-200/70">Sem atividades.</li>
            ) : (
              acts.data.activities.map((a) => {
                const ag = a.agentId ? agents.find((x) => x.id === a.agentId) : null;
                return (
                  <li key={a.id} className="flex gap-2 rounded-lg border border-ink-600/50 bg-ink-950/30 p-2">
                    {ag ? <AgentAvatar appearance={ag.appearance} size={28} /> : <span className="w-7 text-center text-lg">{ACT_ICON[a.type] ?? "•"}</span>}
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-blue-50">{a.message}</span>
                      <span className="text-[11px] text-blue-300/50">{timeAgo(a.createdAt)}</span>
                    </span>
                  </li>
                );
              })
            )}
          </ul>
        </section>
      </div>
    </PageShell>
  );
}

function Kpi({ label, value, icon, tone = "text-white", hint }: { label: string; value: number | string; icon: string; tone?: string; hint?: string }) {
  return (
    <div className="panel p-3" title={hint}>
      <p className="text-lg" aria-hidden>{icon}</p>
      <p className={`num mt-1 text-3xl leading-none ${tone}`}>{value}</p>
      <p className="mt-1 text-[11px] uppercase tracking-wide text-blue-200/70">{label}</p>
    </div>
  );
}

function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  return (
    <div className="flex h-full w-1/2 max-w-[22px] flex-col items-center justify-end">
      {value > 0 && <span className="num mb-0.5 text-[10px] text-blue-100">{value}</span>}
      <div className={`w-full rounded-t-sm ${color}`} style={{ height: `${(value / max) * 100}%`, minHeight: value ? 3 : 0 }} />
    </div>
  );
}
