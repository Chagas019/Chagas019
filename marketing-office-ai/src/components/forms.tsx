"use client";

import { useState } from "react";
import type { Agent, Appearance, Priority, ProjectWithStats, Task } from "@/lib/types";
import { PRIORITY_LABEL } from "@/lib/types";
import { DEPARTMENTS, DESKS_PER_ROOM, type DepartmentId } from "@/lib/departments";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { useOffice, useToast } from "./Providers";
import { AgentAvatar, Field, Spinner } from "./ui";

export function useProjects() {
  return useFetch<{ projects: ProjectWithStats[] }>("/api/projects");
}

export function ProjectSelect({ value, onChange, id }: { value: string; onChange(v: string): void; id?: string }) {
  const { data } = useProjects();
  const active = (data?.projects ?? []).filter((p) => p.status !== "done" || p.id === value);
  return (
    <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Sem projeto</option>
      {active.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
          {p.client ? ` — ${p.client}` : ""}
        </option>
      ))}
    </select>
  );
}

export function PrioritySelect({ value, onChange }: { value: Priority; onChange(v: Priority): void }) {
  return (
    <select className="input" value={value} onChange={(e) => onChange(e.target.value as Priority)}>
      {(Object.keys(PRIORITY_LABEL) as Priority[]).map((p) => (
        <option key={p} value={p}>
          {PRIORITY_LABEL[p]}
        </option>
      ))}
    </select>
  );
}

/** Formulário de tarefa: para um agente específico ou para um departamento inteiro. */
export function TaskForm({
  target,
  defaultProjectId = "",
  onCreated,
  compact,
  placeholder,
}: {
  target: { kind: "agent"; agentId: string; disabledReason?: string | null } | { kind: "department"; departmentId: DepartmentId | "auto" };
  defaultProjectId?: string;
  onCreated?(task: Task): void;
  compact?: boolean;
  placeholder?: string;
}) {
  const toast = useToast();
  const { refresh } = useOffice();
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [projectId, setProjectId] = useState(defaultProjectId);
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [busy, setBusy] = useState(false);
  const disabledReason = target.kind === "agent" ? target.disabledReason : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instructions.trim()) return toast("error", "Descreva o que precisa ser feito.");
    const finalTitle = title.trim() || instructions.trim().split("\n")[0].slice(0, 80);
    setBusy(true);
    try {
      const payload = { title: finalTitle, instructions, projectId: projectId || null, priority, dueDate: dueDate || null };
      const res =
        target.kind === "agent"
          ? await api<{ task: Task }>("/api/tasks", { method: "POST", json: { ...payload, agentId: target.agentId, run: true } })
          : await api<{ task: Task; agent: Agent }>("/api/requests", { method: "POST", json: { ...payload, departmentId: target.departmentId } });
      const who = "agent" in res ? ` para ${(res as { agent: Agent }).agent.name}` : "";
      toast("success", `Tarefa enviada${who}. Acompanhe no escritório.`);
      setTitle("");
      setInstructions("");
      setDueDate("");
      onCreated?.(res.task);
      refresh();
    } catch (err) {
      toast("error", (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      {!compact && (
        <Field label="Título (opcional)">
          <input className="input" value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Calendário de dezembro" />
        </Field>
      )}
      <Field label="Instruções">
        <textarea
          className="input min-h-[96px] resize-y"
          value={instructions}
          maxLength={8000}
          onChange={(e) => setInstructions(e.target.value)}
          placeholder={placeholder ?? "Descreva o que o agente deve entregar, com contexto do cliente e do público."}
          required
        />
      </Field>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Field label="Projeto">
          <ProjectSelect value={projectId} onChange={setProjectId} />
        </Field>
        <Field label="Prioridade">
          <PrioritySelect value={priority} onChange={setPriority} />
        </Field>
        <Field label="Prazo">
          <input className="input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </Field>
      </div>
      {disabledReason && <p className="text-xs text-amber-300">{disabledReason}</p>}
      <button className="btn btn-primary w-full" disabled={busy || !!disabledReason}>
        {busy ? <Spinner size={14} /> : "🚀"} {target.kind === "agent" ? "Enviar tarefa" : "Enviar ao departamento"}
      </button>
    </form>
  );
}

// ───────── Cadastro / edição de agente ─────────
const SKINS = ["#f5d0b5", "#e8b48f", "#c98b62", "#a0673f", "#7a4a2a", "#f1c7a0"];
const HAIRS = ["#2b1d14", "#4a2f1d", "#1c1c24", "#7b4b2a", "#c58f3c", "#8b2e2e", "#e6c470", "#3b3b4f"];
const SHIRTS = ["#2563eb", "#f97316", "#10b981", "#e11d48", "#7c3aed", "#0ea5e9", "#eab308", "#14b8a6", "#f43f5e", "#64748b", "#1d4ed8", "#16a34a"];
const HAIR_STYLES = ["Curto", "Longo", "Coque", "Cacheado", "Franja", "Rabo de cavalo"];

function Swatches({ colors, value, onChange, label }: { colors: string[]; value: string; onChange(v: string): void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {colors.map((c) => (
        <button
          type="button"
          key={c}
          role="radio"
          aria-checked={value === c}
          aria-label={c}
          onClick={() => onChange(c)}
          className={`h-7 w-7 rounded-md border-2 ${value === c ? "border-sun-400 ring-2 ring-sun-400/40" : "border-ink-600"}`}
          style={{ background: c }}
        />
      ))}
    </div>
  );
}

export function AgentForm({ agent, onSaved, onCancel }: { agent?: Agent; onSaved(a: Agent): void; onCancel(): void }) {
  const toast = useToast();
  const { agents, refresh } = useOffice();
  const [form, setForm] = useState({
    departmentId: (agent?.departmentId ?? "social") as DepartmentId,
    name: agent?.name ?? "",
    role: agent?.role ?? "",
    specialty: agent?.specialty ?? "",
    description: agent?.description ?? "",
    instructions: agent?.instructions ?? "",
  });
  const [ap, setAp] = useState<Appearance>(
    agent?.appearance ?? { skin: SKINS[1], hair: HAIRS[0], hairStyle: 0, shirt: SHIRTS[0], glasses: false },
  );
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));
  const occupancy = (id: DepartmentId) => agents.filter((a) => a.departmentId === id).length;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = agent
        ? await api<{ agent: Agent }>(`/api/agents/${agent.id}`, {
            method: "PATCH",
            json: { name: form.name, role: form.role, specialty: form.specialty, description: form.description, instructions: form.instructions, appearance: ap },
          })
        : await api<{ agent: Agent }>("/api/agents", { method: "POST", json: { ...form, appearance: ap } });
      toast("success", agent ? "Agente atualizado." : `${res.agent.name} entrou para a equipe!`);
      await refresh();
      onSaved(res.agent);
    } catch (err) {
      toast("error", (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex items-center gap-4 rounded-xl border border-ink-600 bg-ink-950/40 p-3">
        <AgentAvatar appearance={ap} size={84} frame="wave" />
        <div className="grid flex-1 gap-2">
          <div>
            <span className="label">Pele</span>
            <Swatches label="Cor da pele" colors={SKINS} value={ap.skin} onChange={(v) => setAp({ ...ap, skin: v })} />
          </div>
          <div>
            <span className="label">Cabelo</span>
            <Swatches label="Cor do cabelo" colors={HAIRS} value={ap.hair} onChange={(v) => setAp({ ...ap, hair: v })} />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Estilo do cabelo">
          <select className="input" value={ap.hairStyle} onChange={(e) => setAp({ ...ap, hairStyle: Number(e.target.value) })}>
            {HAIR_STYLES.map((h, i) => (
              <option key={h} value={i}>
                {h}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Óculos">
          <select className="input" value={ap.glasses ? "1" : "0"} onChange={(e) => setAp({ ...ap, glasses: e.target.value === "1" })}>
            <option value="0">Sem óculos</option>
            <option value="1">Com óculos</option>
          </select>
        </Field>
      </div>
      <div>
        <span className="label">Roupa</span>
        <Swatches label="Cor da roupa" colors={SHIRTS} value={ap.shirt} onChange={(v) => setAp({ ...ap, shirt: v })} />
      </div>
      {!agent && (
        <Field label="Departamento" hint={`Cada sala tem ${DESKS_PER_ROOM} mesas.`}>
          <select className="input" value={form.departmentId} onChange={set("departmentId")}>
            {DEPARTMENTS.filter((d) => d.works).map((d) => {
              const full = occupancy(d.id) >= DESKS_PER_ROOM;
              return (
                <option key={d.id} value={d.id} disabled={full}>
                  {d.icon} {d.name} ({occupancy(d.id)}/{DESKS_PER_ROOM}){full ? " — lotado" : ""}
                </option>
              );
            })}
          </select>
        </Field>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Field label="Nome">
          <input className="input" value={form.name} onChange={set("name")} maxLength={40} required />
        </Field>
        <Field label="Cargo">
          <input className="input" value={form.role} onChange={set("role")} maxLength={80} required />
        </Field>
      </div>
      <Field label="Especialidade">
        <input className="input" value={form.specialty} onChange={set("specialty")} maxLength={160} />
      </Field>
      <Field label="Descrição">
        <textarea className="input min-h-[60px]" value={form.description} onChange={set("description")} maxLength={600} />
      </Field>
      <Field label="Como trabalha (instruções do agente)" hint="Vira parte do prompt de sistema do agente.">
        <textarea className="input min-h-[90px]" value={form.instructions} onChange={set("instructions")} maxLength={3000} />
      </Field>
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancelar
        </button>
        <button className="btn btn-primary" disabled={busy}>
          {busy && <Spinner size={14} />} {agent ? "Salvar" : "Contratar agente"}
        </button>
      </div>
    </form>
  );
}
