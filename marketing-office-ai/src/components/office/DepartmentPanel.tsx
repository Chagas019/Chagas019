"use client";

import { useState } from "react";
import type { Task } from "@/lib/types";
import { DEPARTMENT_MAP, DESKS_PER_ROOM, type DepartmentId } from "@/lib/departments";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { useOffice, useToast } from "../Providers";
import { AgentAvatar, EmptyState, Field, Spinner, StatusChip } from "../ui";
import { ProjectSelect, TaskForm } from "../forms";
import { TaskCard } from "../TaskCard";
import { Drawer } from "./Drawer";

export function DepartmentPanel({ id, onClose, onSelectAgent }: { id: DepartmentId; onClose(): void; onSelectAgent(id: string): void }) {
  const dept = DEPARTMENT_MAP[id];
  const { agents } = useOffice();
  const team = id === "lounge" ? agents.filter((a) => a.status === "paused") : agents.filter((a) => a.departmentId === id);
  const busy = team.some((a) => a.status === "working" || a.tasksOpen > 0);
  const { data, reload } = useFetch<{ tasks: Task[] }>(id === "lounge" ? null : `/api/tasks?departmentId=${id}&limit=8`, busy ? 2500 : 0);
  const tasks = data?.tasks ?? [];
  const open = tasks.filter((t) => t.status === "pending" || t.status === "running").length;

  return (
    <Drawer onClose={onClose} accent={dept.color} label={`Departamento ${dept.name}`}>
      <div className="flex items-center gap-3 pr-10">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 text-3xl" style={{ borderColor: dept.color, background: `${dept.color}22` }} aria-hidden>
          {dept.icon}
        </span>
        <div>
          <p className="font-pixel text-sm" style={{ color: dept.color }}>
            SALA {dept.number}
          </p>
          <h2 className="font-pixel text-2xl leading-tight text-white">{dept.name}</h2>
        </div>
      </div>
      <p className="mt-3 text-sm text-blue-100/85">{dept.description}</p>

      {id === "lounge" ? (
        <LoungeContent onSelectAgent={onSelectAgent} />
      ) : (
        <>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <Mini label="Equipe" value={`${team.length}/${DESKS_PER_ROOM}`} />
            <Mini label="Disponíveis" value={team.filter((a) => a.status === "available").length} />
            <Mini label="Em aberto" value={data ? open : "…"} />
          </div>

          <p className="label mt-5">Equipe</p>
          {team.length === 0 ? (
            <EmptyState icon="🪑" title="Sala vazia">
              Contrate agentes na página Equipe.
            </EmptyState>
          ) : (
            <ul className="space-y-1.5">
              {team.map((a) => (
                <li key={a.id}>
                  <button className="flex w-full items-center gap-2.5 rounded-lg border border-transparent p-1.5 text-left hover:border-ink-600 hover:bg-brand-500/10" onClick={() => onSelectAgent(a.id)}>
                    <AgentAvatar appearance={a.appearance} size={36} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-white">{a.name}</span>
                      <span className="block truncate text-xs text-blue-200/70">{a.status === "working" && a.currentTask ? `▶ ${a.currentTask}` : a.role}</span>
                    </span>
                    <StatusChip status={a.status} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 rounded-xl border-2 border-ink-600 bg-ink-950/40 p-3">
            <p className="font-pixel text-lg text-white">📨 Solicitar ao departamento</p>
            <p className="mb-3 text-xs text-blue-200/70">O pedido vai para o especialista mais adequado e com menor fila.</p>
            <TaskForm target={{ kind: "department", departmentId: id }} onCreated={() => reload()} placeholder={`O que ${dept.name} deve produzir?`} />
          </div>

          <p className="label mt-5">Entregas recentes</p>
          {!data ? (
            <div className="flex justify-center py-4 text-blue-200">
              <Spinner />
            </div>
          ) : tasks.length === 0 ? (
            <EmptyState icon="📭" title="Nenhuma entrega ainda" />
          ) : (
            <div className="space-y-2">
              {tasks.map((t) => (
                <TaskCard key={t.id} task={t} agent={agents.find((a) => a.id === t.agentId)} onChanged={reload} />
              ))}
            </div>
          )}
        </>
      )}
    </Drawer>
  );
}

function Mini({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="panel-flat px-2 py-2">
      <p className="num text-xl text-sun-400">{value}</p>
      <p className="text-[10px] uppercase tracking-wide text-blue-200/70">{label}</p>
    </div>
  );
}

function LoungeContent({ onSelectAgent }: { onSelectAgent(id: string): void }) {
  const { agents, refresh } = useOffice();
  const toast = useToast();
  const paused = agents.filter((a) => a.status === "paused");
  const available = agents.filter((a) => a.status !== "paused");
  const [picked, setPicked] = useState<string[]>([]);
  const [topic, setTopic] = useState("");
  const [projectId, setProjectId] = useState("");
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState("");

  const back = async (id: string) => {
    try {
      await api(`/api/agents/${id}`, { method: "PATCH", json: { status: "available" } });
      await refresh();
    } catch (e) {
      toast("error", (e as Error).message);
    }
  };

  const start = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await api("/api/lounge/brainstorm", { method: "POST", json: { topic, agentIds: picked, projectId: projectId || null } });
      toast("success", "Brainstorm iniciado! As ideias aparecem nas tarefas de cada agente.");
      setTopic("");
      setPicked([]);
      refresh();
    } catch (err) {
      toast("error", (err as Error).message);
    } finally {
      setSending(false);
    }
  };

  const list = available.filter((a) => `${a.name} ${a.role}`.toLowerCase().includes(filter.toLowerCase()));

  return (
    <>
      <p className="label mt-5">Em pausa agora ({paused.length})</p>
      {paused.length === 0 ? (
        <EmptyState icon="☕" title="Ninguém em pausa">
          Mande um agente para o Lounge pelo painel dele.
        </EmptyState>
      ) : (
        <ul className="space-y-1.5">
          {paused.map((a) => (
            <li key={a.id} className="flex items-center gap-2">
              <button className="flex min-w-0 flex-1 items-center gap-2 rounded-lg p-1 text-left hover:bg-brand-500/10" onClick={() => onSelectAgent(a.id)}>
                <AgentAvatar appearance={a.appearance} size={32} frame="sip" />
                <span className="truncate text-sm text-white">
                  {a.name} <span className="text-blue-200/60">· {a.role}</span>
                </span>
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => back(a.id)}>
                Voltar à mesa
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={start} className="mt-5 space-y-3 rounded-xl border-2 border-ink-600 bg-ink-950/40 p-3">
        <p className="font-pixel text-lg text-white">💡 Sala de brainstorm</p>
        <p className="text-xs text-blue-200/70">Escolha de 2 a 6 agentes. Cada um traz ideias do ponto de vista da sua especialidade.</p>
        <Field label="Tema">
          <textarea className="input min-h-[70px]" value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={2000} required placeholder="Ex.: Ações de Natal para uma loja de café especial" />
        </Field>
        <Field label="Projeto">
          <ProjectSelect value={projectId} onChange={setProjectId} />
        </Field>
        <div>
          <span className="label">Participantes ({picked.length}/6)</span>
          <input className="input mb-2 !py-1.5 text-sm" placeholder="Filtrar..." value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filtrar agentes" />
          <div className="flex max-h-44 flex-wrap gap-1.5 overflow-y-auto scroll-thin">
            {list.map((a) => {
              const on = picked.includes(a.id);
              return (
                <button
                  type="button"
                  key={a.id}
                  aria-pressed={on}
                  disabled={!on && picked.length >= 6}
                  onClick={() => setPicked((p) => (on ? p.filter((x) => x !== a.id) : [...p, a.id]))}
                  className={`chip !py-1 disabled:opacity-40 ${on ? "border-sun-400 bg-sun-400/20 text-sun-400" : "border-ink-600 text-blue-100 hover:bg-brand-500/15"}`}
                >
                  {a.name} · {DEPARTMENT_MAP[a.departmentId].short}
                </button>
              );
            })}
          </div>
        </div>
        <button className="btn btn-primary w-full" disabled={sending || picked.length < 2 || !topic.trim()}>
          {sending ? <Spinner size={14} /> : "✨"} Iniciar brainstorm
        </button>
      </form>
    </>
  );
}
