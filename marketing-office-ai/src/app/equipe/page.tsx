"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/AppShell";
import { useOffice } from "@/components/Providers";
import { AgentAvatar, EmptyState, LoadingScreen, Modal, StatusChip } from "@/components/ui";
import { AgentForm } from "@/components/forms";
import type { AgentStatus, AgentWithStats } from "@/lib/types";
import { DEPARTMENTS, DEPARTMENT_MAP, DESKS_PER_ROOM } from "@/lib/departments";

export default function TeamPage() {
  const { agents, loaded } = useOffice();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<AgentWithStats | null>(null);
  const [q, setQ] = useState("");
  const [dept, setDept] = useState<string>("all");
  const [status, setStatus] = useState<AgentStatus | "all">("all");

  const list = useMemo(
    () =>
      agents.filter(
        (a) =>
          (dept === "all" || a.departmentId === dept) &&
          (status === "all" || a.status === status) &&
          `${a.name} ${a.role} ${a.specialty}`.toLowerCase().includes(q.toLowerCase()),
      ),
    [agents, q, dept, status],
  );
  const capacity = DEPARTMENTS.filter((d) => d.works).length * DESKS_PER_ROOM;

  return (
    <PageShell
      title="Equipe"
      subtitle={`${agents.length} agentes · ${capacity - agents.length} mesas livres no escritório`}
      actions={<button className="btn btn-primary" onClick={() => setCreating(true)} disabled={agents.length >= capacity}>＋ Contratar agente</button>}
    >
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="input !w-full !py-1.5 sm:!w-64" placeholder="Pesquisar por nome, cargo ou especialidade..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Pesquisar agentes" />
        <select className="input !w-auto !py-1.5" value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Filtrar por departamento">
          <option value="all">Todos os departamentos</option>
          {DEPARTMENTS.filter((d) => d.works).map((d) => <option key={d.id} value={d.id}>{d.icon} {d.name}</option>)}
        </select>
        <select className="input !w-auto !py-1.5" value={status} onChange={(e) => setStatus(e.target.value as AgentStatus | "all")} aria-label="Filtrar por status">
          <option value="all">Todos os status</option>
          <option value="available">Disponíveis</option>
          <option value="working">Trabalhando</option>
          <option value="paused">Em pausa</option>
        </select>
      </div>

      {!loaded ? (
        <LoadingScreen />
      ) : list.length === 0 ? (
        <EmptyState icon="🔍" title="Nenhum agente encontrado" />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((a) => {
            const d = DEPARTMENT_MAP[a.departmentId];
            return (
              <div key={a.id} className="panel flex flex-col p-3" style={{ borderTopColor: d.color }}>
                <div className="flex items-start gap-3">
                  <AgentAvatar appearance={a.appearance} size={56} bg={`${d.color}33`} />
                  <div className="min-w-0 flex-1">
                    <p className="font-pixel text-lg leading-tight text-white">{a.name}</p>
                    <p className="truncate text-sm text-blue-100">{a.role}</p>
                    <p className="text-xs" style={{ color: d.color }}>{d.icon} {d.name}</p>
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 flex-1 text-xs text-blue-200/75">{a.specialty}</p>
                <div className="mt-2 flex items-center justify-between">
                  <StatusChip status={a.status} />
                  <span className="text-xs text-blue-200/70"><span className="num text-sun-400">{a.tasksDone}</span> entregas</span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-1.5">
                  <Link className="btn btn-blue btn-sm" href={`/?agente=${a.id}`}>Ver</Link>
                  <Link className="btn btn-ghost btn-sm" href={`/comunicacao?agente=${a.id}`}>Chat</Link>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(a)}>Editar</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="Contratar agente" wide>
        <AgentForm onSaved={() => setCreating(false)} onCancel={() => setCreating(false)} />
      </Modal>
      <Modal open={!!editing} onClose={() => setEditing(null)} title={`Editar ${editing?.name ?? ""}`} wide>
        {editing && <AgentForm agent={editing} onSaved={() => setEditing(null)} onCancel={() => setEditing(null)} />}
      </Modal>
    </PageShell>
  );
}
