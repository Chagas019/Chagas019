"use client";

import { useState } from "react";
import { useToast } from "./Providers";
import { Field, Spinner } from "./ui";
import { PrioritySelect } from "./forms";
import { api } from "@/lib/api";
import type { Priority, Project } from "@/lib/types";

export function ProjectForm({ project, onSaved, onCancel }: { project?: Project; onSaved(p: Project): void; onCancel(): void }) {
  const toast = useToast();
  const [f, setF] = useState({
    name: project?.name ?? "",
    client: project?.client ?? "",
    objective: project?.objective ?? "",
    description: project?.description ?? "",
    priority: (project?.priority ?? "medium") as Priority,
    dueDate: project?.dueDate ?? "",
  });
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const json = { ...f, dueDate: f.dueDate || null };
      const res = project
        ? await api<{ project: Project }>(`/api/projects/${project.id}`, { method: "PATCH", json })
        : await api<{ project: Project }>("/api/projects", { method: "POST", json });
      toast("success", project ? "Projeto atualizado." : "Projeto criado!");
      onSaved(res.project);
    } catch (err) {
      toast("error", (err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-3">
      <Field label="Nome do projeto">
        <input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={120} required placeholder="Ex.: Lançamento coleção verão" />
      </Field>
      <Field label="Cliente">
        <input className="input" value={f.client} onChange={(e) => setF({ ...f, client: e.target.value })} maxLength={120} placeholder="Ex.: Studio Foto Mobile" />
      </Field>
      <Field label="Objetivo">
        <textarea className="input min-h-[64px]" value={f.objective} onChange={(e) => setF({ ...f, objective: e.target.value })} maxLength={1000} placeholder="O que esse projeto precisa alcançar?" />
      </Field>
      <Field label="Descrição / contexto" hint="Esse contexto é enviado aos agentes em todas as tarefas do projeto.">
        <textarea className="input min-h-[90px]" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} maxLength={4000} placeholder="Público, tom de voz, produtos, restrições..." />
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Prioridade">
          <PrioritySelect value={f.priority} onChange={(v) => setF({ ...f, priority: v })} />
        </Field>
        <Field label="Prazo">
          <input className="input" type="date" value={f.dueDate} onChange={(e) => setF({ ...f, dueDate: e.target.value })} />
        </Field>
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancelar</button>
        <button className="btn btn-primary" disabled={busy}>{busy && <Spinner size={14} />} {project ? "Salvar" : "Criar projeto"}</button>
      </div>
    </form>
  );
}

