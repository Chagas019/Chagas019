"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Download, Plus, Trash2, X } from "lucide-react";
import { usePersistedState, uid } from "@/lib/storage";
import { cx, normalizar } from "@/lib/format";
import { CORES_LITURGICAS, d, diaLiturgico } from "@/lib/liturgia";

const CANAIS = ["Instagram", "Facebook", "WhatsApp", "YouTube", "Site", "Mural / impresso"] as const;
const FORMATOS = ["Post", "Carrossel", "Reels", "Stories", "Vídeo", "Aviso", "Transmissão"] as const;
const STATUS = ["Ideia", "Produzindo", "Agendado", "Publicado"] as const;
type Status = (typeof STATUS)[number];

type Item = { id: string; titulo: string; data: string; canal: string; formato: string; status: Status; campanha: string; notas: string };
type Erros = Partial<Record<keyof Item, string>>;

const vazio = (): Omit<Item, "id"> => ({ titulo: "", data: new Date().toISOString().slice(0, 10), canal: "Instagram", formato: "Post", status: "Ideia", campanha: "", notas: "" });
const corStatus: Record<Status, string> = { Ideia: "#b7b8a7", Produzindo: "#e6c83f", Agendado: "#2877a8", Publicado: "#1f8a75" };

function validar(v: Omit<Item, "id">): Erros {
  const e: Erros = {};
  if (v.titulo.trim().length < 3) e.titulo = "Dê um título com pelo menos 3 caracteres.";
  if (v.titulo.length > 120) e.titulo = "Use no máximo 120 caracteres.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.data)) e.data = "Escolha uma data válida.";
  if (v.notas.length > 1000) e.notas = "Use no máximo 1000 caracteres.";
  return e;
}

export function PlanejadorConteudo() {
  const [itens, setItens, { ready }] = usePersistedState<Item[]>("guia:planejador", []);
  const [vista, setVista] = useState<"quadro" | "mes">("quadro");
  const [form, setForm] = useState<(Omit<Item, "id"> & { id?: string }) | null>(null);
  const [erros, setErros] = useState<Erros>({});
  const [filtroCanal, setFiltroCanal] = useState<string>("");
  const [ym, setYm] = useState(() => {
    const n = new Date();
    return { y: n.getFullYear(), m: n.getMonth() + 1 };
  });

  const visiveis = useMemo(() => itens.filter((i) => !filtroCanal || i.canal === filtroCanal).sort((a, b) => a.data.localeCompare(b.data)), [itens, filtroCanal]);

  const salvar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const errs = validar(form);
    setErros(errs);
    if (Object.keys(errs).length) return;
    const limpo = { ...form, titulo: form.titulo.trim(), campanha: form.campanha.trim(), notas: form.notas.trim() };
    if (form.id) setItens(itens.map((i) => (i.id === form.id ? ({ ...limpo, id: form.id } as Item) : i)));
    else setItens([...itens, { ...limpo, id: uid() } as Item]);
    setForm(null);
  };
  const excluir = (id: string) => {
    if (window.confirm("Excluir este item do planejamento?")) {
      setItens(itens.filter((i) => i.id !== id));
      setForm(null);
    }
  };
  const mover = (id: string, status: Status) => setItens(itens.map((i) => (i.id === id ? { ...i, status } : i)));

  const exportarCSV = () => {
    const cab = ["data", "titulo", "canal", "formato", "status", "campanha", "notas"];
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const linhas = [cab.join(";"), ...visiveis.map((i) => [i.data, i.titulo, i.canal, i.formato, i.status, i.campanha, i.notas].map(esc).join(";"))];
    const blob = new Blob(["﻿" + linhas.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `planejamento-pascom-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => { setErros({}); setForm(vazio()); }} className="inline-flex items-center gap-2 rounded-full bg-cream px-5 py-3 font-medium text-ink hover:bg-sun">
          <Plus className="size-4" aria-hidden /> Nova publicação
        </button>
        <div className="flex rounded-full border border-cream/25 p-1" role="group" aria-label="Visualização">
          {(["quadro", "mes"] as const).map((v) => (
            <button key={v} onClick={() => setVista(v)} aria-pressed={vista === v} className={cx("rounded-full px-4 py-2 text-sm", vista === v ? "bg-cream text-ink" : "hover:text-sun")}>
              {v === "quadro" ? "Quadro" : "Mês"}
            </button>
          ))}
        </div>
        <label className="ml-auto flex items-center gap-2 text-sm">
          <span className="text-muted">Canal</span>
          <select value={filtroCanal} onChange={(e) => setFiltroCanal(e.target.value)} className="field !w-auto !py-2">
            <option value="">Todos</option>
            {CANAIS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <button onClick={exportarCSV} disabled={!visiveis.length} className="tag border-cream/30 hover:bg-cream hover:text-ink disabled:opacity-40">
          <Download className="size-3.5" aria-hidden /> Exportar CSV
        </button>
      </div>
      <p className="mt-3 text-sm text-muted">Os dados ficam salvos apenas neste navegador. Exporte o CSV para compartilhar com a equipe.</p>

      {ready && itens.length === 0 && (
        <div className="mt-8 rounded-[var(--radius-card)] border border-dashed border-cream/25 p-10 text-center">
          <p className="display text-3xl">Seu calendário editorial começa aqui.</p>
          <p className="mx-auto mt-3 max-w-md text-muted">Adicione a primeira publicação. Dica: comece pelas datas do calendário litúrgico e pelas festas da comunidade.</p>
        </div>
      )}

      {vista === "quadro" && itens.length > 0 && (
        <div className="scrollbar-none mt-8 grid auto-cols-[minmax(16rem,1fr)] grid-flow-col gap-4 overflow-x-auto pb-4 lg:grid-flow-row lg:grid-cols-4">
          {STATUS.map((s) => {
            const col = visiveis.filter((i) => i.status === s);
            return (
              <section key={s} aria-label={s} className="rounded-[var(--radius-card)] bg-olive p-3">
                <h3 className="eyebrow flex items-center gap-2 px-2 pb-3 pt-1">
                  <span className="size-2.5 rounded-full" style={{ background: corStatus[s] }} aria-hidden /> {s} <span className="text-muted">{col.length}</span>
                </h3>
                <ul className="space-y-2">
                  <AnimatePresence>
                    {col.map((i) => (
                      <motion.li key={i.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl border border-cream/10 bg-ink p-3">
                        <button onClick={() => { setErros({}); setForm(i); }} className="block w-full text-left">
                          <span className="eyebrow text-muted">
                            {new Date(i.data + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })} · {i.canal}
                          </span>
                          <span className="mt-1 block font-medium leading-snug hover:text-sun">{i.titulo}</span>
                          <span className="mt-1 block text-xs text-muted">
                            {i.formato}
                            {i.campanha && ` · ${i.campanha}`}
                          </span>
                        </button>
                        <label className="mt-2 flex items-center gap-2 text-xs">
                          <span className="sr-only">Mudar status</span>
                          <select value={i.status} onChange={(e) => mover(i.id, e.target.value as Status)} className="field !py-1 !text-xs">
                            {STATUS.map((x) => (
                              <option key={x}>{x}</option>
                            ))}
                          </select>
                        </label>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {vista === "mes" && (
        <VistaMes ym={ym} setYm={setYm} itens={visiveis} abrir={(i) => { setErros({}); setForm(i); }} novo={(data) => { setErros({}); setForm({ ...vazio(), data }); }} />
      )}

      <AnimatePresence>
        {form && (
          <motion.div className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/80 p-3 backdrop-blur-sm sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && setForm(null)}>
            <motion.form
              role="dialog"
              aria-modal="true"
              aria-labelledby="form-titulo"
              onSubmit={salvar}
              noValidate
              onKeyDown={(e) => e.key === "Escape" && setForm(null)}
              className="on-paper max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[var(--radius-card)] bg-paper p-6 text-paper-ink"
              initial={{ y: 30 }}
              animate={{ y: 0 }}
              exit={{ y: 30 }}
            >
              <div className="flex items-center justify-between">
                <h2 id="form-titulo" className="display text-3xl">
                  {form.id ? "Editar publicação" : "Nova publicação"}
                </h2>
                <button type="button" onClick={() => setForm(null)} className="rounded-full p-2 hover:bg-paper-2" aria-label="Fechar">
                  <X className="size-5" />
                </button>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Campo label="Título *" erro={erros.titulo} className="sm:col-span-2">
                  {(p) => <input {...p} autoFocus value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} className="field" placeholder="Ex.: Carrossel — as velas do Advento" />}
                </Campo>
                <Campo label="Data *" erro={erros.data}>
                  {(p) => <input {...p} type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} className="field" />}
                </Campo>
                <Campo label="Status">
                  {(p) => (
                    <select {...p} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })} className="field">
                      {STATUS.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  )}
                </Campo>
                <Campo label="Canal">
                  {(p) => (
                    <select {...p} value={form.canal} onChange={(e) => setForm({ ...form, canal: e.target.value })} className="field">
                      {CANAIS.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  )}
                </Campo>
                <Campo label="Formato">
                  {(p) => (
                    <select {...p} value={form.formato} onChange={(e) => setForm({ ...form, formato: e.target.value })} className="field">
                      {FORMATOS.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  )}
                </Campo>
                <Campo label="Campanha (opcional)" className="sm:col-span-2">
                  {(p) => <input {...p} value={form.campanha} onChange={(e) => setForm({ ...form, campanha: e.target.value })} className="field" placeholder="Ex.: Festa do padroeiro" maxLength={80} />}
                </Campo>
                <Campo label="Notas (opcional)" erro={erros.notas} className="sm:col-span-2">
                  {(p) => <textarea {...p} rows={3} value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} className="field" placeholder="Responsável, referências, legenda…" />}
                </Campo>
              </div>
              {/^\d{4}-\d{2}-\d{2}$/.test(form.data) && <DicaLiturgica data={form.data} />}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button type="submit" className="rounded-full bg-ink px-6 py-3 font-medium text-cream hover:bg-petrol">
                  Salvar
                </button>
                <button type="button" onClick={() => setForm(null)} className="rounded-full px-4 py-3 hover:bg-paper-2">
                  Cancelar
                </button>
                {form.id && (
                  <button type="button" onClick={() => excluir(form.id!)} className="ml-auto inline-flex items-center gap-1.5 text-sm text-wine hover:underline">
                    <Trash2 className="size-4" aria-hidden /> Excluir
                  </button>
                )}
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Campo({ label, erro, className, children }: { label: string; erro?: string; className?: string; children: (p: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => React.ReactNode }) {
  const id = "c-" + normalizar(label).replace(/[^a-z0-9]+/g, "-").replace(/-+$/, "");
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children({ id, "aria-invalid": erro ? true : undefined, "aria-describedby": erro ? `${id}-erro` : undefined })}
      {erro && (
        <p id={`${id}-erro`} role="alert" className="mt-1 text-sm text-wine">
          {erro}
        </p>
      )}
    </div>
  );
}

function DicaLiturgica({ data }: { data: string }) {
  const [y, m, n] = data.split("-").map(Number);
  if (y < 1900 || y > 2200) return null;
  const dia = diaLiturgico(d(y, m, n));
  const cor = CORES_LITURGICAS[dia.principal.cor];
  return (
    <p className="mt-5 flex items-center gap-2 rounded-xl bg-paper-2 px-3 py-2 text-sm">
      <span className="size-3 shrink-0 rounded-full ring-1 ring-paper-ink/30" style={{ background: cor.hex }} aria-hidden />
      <span>
        Neste dia: <strong>{dia.principal.nome}</strong> ({cor.nome.toLowerCase()})
      </span>
    </p>
  );
}

function VistaMes({ ym, setYm, itens, abrir, novo }: { ym: { y: number; m: number }; setYm: (v: { y: number; m: number }) => void; itens: Item[]; abrir: (i: Item) => void; novo: (data: string) => void }) {
  const total = new Date(ym.y, ym.m, 0).getDate();
  const offset = new Date(ym.y, ym.m - 1, 1).getDay();
  const mudar = (delta: number) => {
    const m0 = ym.m - 1 + delta;
    setYm({ y: ym.y + Math.floor(m0 / 12), m: (((m0 % 12) + 12) % 12) + 1 });
  };
  const nome = new Date(ym.y, ym.m - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  return (
    <div className="mt-8">
      <div className="mb-4 flex items-center gap-2">
        <button onClick={() => mudar(-1)} className="rounded-full border border-cream/30 p-2 hover:bg-cream hover:text-ink" aria-label="Mês anterior">
          <ChevronLeft className="size-4" />
        </button>
        <h3 className="display min-w-[12ch] text-center text-2xl capitalize" aria-live="polite">
          {nome}
        </h3>
        <button onClick={() => mudar(1)} className="rounded-full border border-cream/30 p-2 hover:bg-cream hover:text-ink" aria-label="Próximo mês">
          <ChevronRight className="size-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {["D", "S", "T", "Q", "Q", "S", "S"].map((s, i) => (
          <div key={i} className="eyebrow pb-1 text-center text-muted">
            {s}
          </div>
        ))}
        {Array.from({ length: offset }).map((_, i) => (
          <div key={`v${i}`} aria-hidden />
        ))}
        {Array.from({ length: total }).map((_, i) => {
          const dia = i + 1;
          const iso = `${ym.y}-${String(ym.m).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
          const doDia = itens.filter((x) => x.data === iso);
          const cor = CORES_LITURGICAS[diaLiturgico(d(ym.y, ym.m, dia)).principal.cor];
          return (
            <div key={iso} className="relative min-h-[5.5rem] overflow-hidden rounded-lg border border-cream/10 bg-olive/60 p-1.5">
              <span className="absolute inset-x-0 top-0 h-1" style={{ background: cor.hex }} aria-hidden />
              <button onClick={() => novo(iso)} className="eyebrow mt-0.5 rounded px-1 text-muted hover:bg-cream hover:text-ink" aria-label={`Adicionar publicação em ${dia}`}>
                {dia}
              </button>
              <ul className="mt-1 space-y-1">
                {doDia.map((x) => (
                  <li key={x.id}>
                    <button onClick={() => abrir(x)} className="block w-full truncate rounded px-1 py-0.5 text-left text-[0.68rem] leading-tight text-ink" style={{ background: corStatus[x.status] }} title={x.titulo}>
                      {x.titulo}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
