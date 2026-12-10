"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Plus, Printer, RotateCcw, Trash2 } from "lucide-react";
import { checklists } from "@/data/laboratorio";
import { usePersistedState } from "@/lib/storage";
import { cx } from "@/lib/format";

type Estado = { marcados: Record<string, boolean>; extras: Record<string, string[]> };

export function ChecklistPascom() {
  const [listaId, setListaId] = usePersistedState("guia:checklist:lista", checklists[0].id);
  const [estado, setEstado] = usePersistedState<Estado>("guia:checklist:estado", { marcados: {}, extras: {} });
  const [novo, setNovo] = useState("");
  const [erro, setErro] = useState("");
  const lista = checklists.find((c) => c.id === listaId) ?? checklists[0];
  const extras = estado.extras[lista.id] ?? [];
  const grupos = [...lista.grupos, ...(extras.length ? [{ titulo: "Itens da sua equipe", itens: extras }] : [])];
  const chaves = grupos.flatMap((g) => g.itens.map((i) => `${lista.id}::${g.titulo}::${i}`));
  const feitos = chaves.filter((k) => estado.marcados[k]).length;
  const pct = chaves.length ? Math.round((feitos / chaves.length) * 100) : 0;

  const toggle = (k: string) => setEstado({ ...estado, marcados: { ...estado.marcados, [k]: !estado.marcados[k] } });
  const reiniciar = () => {
    const m = { ...estado.marcados };
    chaves.forEach((k) => delete m[k]);
    setEstado({ ...estado, marcados: m });
  };
  const adicionar = (e: React.FormEvent) => {
    e.preventDefault();
    const t = novo.trim();
    if (t.length < 3) return setErro("Escreva pelo menos 3 caracteres.");
    if (extras.includes(t) || lista.grupos.some((g) => g.itens.includes(t))) return setErro("Esse item já está na lista.");
    setEstado({ ...estado, extras: { ...estado.extras, [lista.id]: [...extras, t] } });
    setNovo("");
    setErro("");
  };
  const remover = (t: string) => setEstado({ ...estado, extras: { ...estado.extras, [lista.id]: extras.filter((x) => x !== t) } });

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="no-print lg:col-span-4">
        <p className="eyebrow mb-3 text-muted">Escolha a cobertura</p>
        <ul className="space-y-2">
          {checklists.map((c) => {
            const ks = [...c.grupos, { titulo: "Itens da sua equipe", itens: estado.extras[c.id] ?? [] }].flatMap((g) => g.itens.map((i) => `${c.id}::${g.titulo}::${i}`));
            const f = ks.filter((k) => estado.marcados[k]).length;
            return (
              <li key={c.id}>
                <button onClick={() => setListaId(c.id)} aria-pressed={c.id === lista.id} className={cx("flex w-full items-center justify-between rounded-xl border-[1.5px] px-4 py-3 text-left transition-colors", c.id === lista.id ? "border-sun bg-sun/10" : "border-cream/15 hover:border-cream/40")}>
                  <span className="font-medium">{c.nome}</span>
                  <span className="eyebrow text-muted">
                    {f}/{ks.length}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <form onSubmit={adicionar} className="mt-8" noValidate>
          <label htmlFor="novo-item" className="eyebrow mb-2 block text-muted">
            Acrescentar item a “{lista.nome}”
          </label>
          <div className="flex gap-2">
            <input id="novo-item" value={novo} onChange={(e) => setNovo(e.target.value)} className="field" placeholder="Ex.: levar extensão elétrica" aria-invalid={!!erro} aria-describedby="novo-item-erro" maxLength={120} />
            <button className="shrink-0 rounded-xl bg-cream px-3 text-ink hover:bg-sun" aria-label="Adicionar item">
              <Plus className="size-5" />
            </button>
          </div>
          <p id="novo-item-erro" role="alert" className="mt-1 min-h-5 text-sm text-ember">
            {erro}
          </p>
        </form>
      </div>

      <div className="on-paper rounded-[var(--radius-card)] bg-paper p-6 text-paper-ink md:p-10 lg:col-span-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-paper-muted">Checklist</p>
            <h2 className="display text-[clamp(2rem,4vw,3.2rem)] leading-none">{lista.nome}</h2>
          </div>
          <div className="no-print flex gap-2">
            <button onClick={reiniciar} className="tag text-paper-ink hover:bg-paper-ink hover:text-paper">
              <RotateCcw className="size-3.5" aria-hidden /> Desmarcar tudo
            </button>
            <button onClick={() => window.print()} className="tag text-paper-ink hover:bg-paper-ink hover:text-paper">
              <Printer className="size-3.5" aria-hidden /> Imprimir
            </button>
          </div>
        </div>
        <div className="mt-6" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso">
          <div className="h-2.5 overflow-hidden rounded-full bg-paper-2">
            <motion.div className="h-full rounded-full bg-petrol" animate={{ width: `${pct}%` }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
          </div>
          <p className="eyebrow mt-2 text-paper-muted">
            {feitos} de {chaves.length} · {pct}%{pct === 100 && " — tudo pronto. Bom serviço!"}
          </p>
        </div>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {grupos.map((g) => (
            <fieldset key={g.titulo}>
              <legend className="eyebrow mb-3 text-petrol">{g.titulo}</legend>
              <ul className="space-y-1">
                {g.itens.map((i) => {
                  const k = `${lista.id}::${g.titulo}::${i}`;
                  const on = !!estado.marcados[k];
                  const extra = g.titulo === "Itens da sua equipe";
                  return (
                    <li key={k} className="flex items-start gap-2">
                      <label className="flex flex-1 cursor-pointer items-start gap-3 rounded-lg px-2 py-1.5 hover:bg-paper-2">
                        <input type="checkbox" checked={on} onChange={() => toggle(k)} className="peer sr-only" />
                        <span aria-hidden className={cx("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-[1.5px] border-paper-ink transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-petrol", on && "bg-paper-ink text-paper")}>
                          {on && <Check className="size-3.5" />}
                        </span>
                        <span className={cx("leading-snug transition-opacity", on && "line-through opacity-50")}>{i}</span>
                      </label>
                      {extra && (
                        <button onClick={() => remover(i)} className="no-print mt-1 rounded p-1 text-paper-muted hover:text-wine" aria-label={`Remover “${i}”`}>
                          <Trash2 className="size-4" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          ))}
        </div>
      </div>
    </div>
  );
}
