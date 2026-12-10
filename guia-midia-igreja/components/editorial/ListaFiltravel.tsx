"use client";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search, RotateCcw } from "lucide-react";
import type { ArtigoMeta } from "@/lib/content";
import { categorias } from "@/data/categorias";
import { ArtigoCard } from "./ArtigoCard";
import { cx, normalizar } from "@/lib/format";

const NIVEIS = ["Iniciante", "Intermediário", "Avançado"] as const;

type Props = { artigos: ArtigoMeta[]; subtemas?: string[]; mostrarCategorias?: boolean };

/** Lista de artigos com filtros (tema, nível, editoria e texto), sincronizada com a URL. */
export function ListaFiltravel({ artigos, subtemas, mostrarCategorias }: Props) {
  const [tema, setTema] = useState<string | null>(null);
  const [nivel, setNivel] = useState<string | null>(null);
  const [cat, setCat] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const reduce = useReducedMotion();

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setTema(p.get("tema"));
    setNivel(p.get("nivel"));
    setCat(p.get("editoria"));
    setQ(p.get("q") ?? "");
  }, []);

  useEffect(() => {
    const p = new URLSearchParams();
    if (tema) p.set("tema", tema);
    if (nivel) p.set("nivel", nivel);
    if (cat) p.set("editoria", cat);
    if (q) p.set("q", q);
    const s = p.toString();
    window.history.replaceState(null, "", s ? `?${s}` : window.location.pathname);
  }, [tema, nivel, cat, q]);

  const filtrados = useMemo(() => {
    const nq = normalizar(q.trim());
    return artigos.filter(
      (a) =>
        (!tema || a.subtema === tema) &&
        (!nivel || a.nivel === nivel) &&
        (!cat || a.categoria === cat) &&
        (!nq || normalizar(`${a.titulo} ${a.resumo} ${(a.tags ?? []).join(" ")}`).includes(nq)),
    );
  }, [artigos, tema, nivel, cat, q]);

  const limpar = () => {
    setTema(null);
    setNivel(null);
    setCat(null);
    setQ("");
  };
  const algum = tema || nivel || cat || q;

  return (
    <div>
      <div className="flex flex-col gap-5 rounded-[var(--radius-card)] border border-cream/12 bg-olive/60 p-4 md:p-6" role="search" aria-label="Filtrar artigos">
        <label className="relative block">
          <span className="sr-only">Filtrar por palavra</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrar por palavra…" className="field pl-9" />
        </label>
        {mostrarCategorias && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow mr-2 w-16 text-muted">Editoria</span>
            {categorias.map((c) => (
              <Chip key={c.slug} ativo={cat === c.slug} onClick={() => setCat(cat === c.slug ? null : c.slug)} count={artigos.filter((a) => a.categoria === c.slug).length}>
                {c.nome}
              </Chip>
            ))}
          </div>
        )}
        {subtemas && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow mr-2 w-16 text-muted">Tema</span>
            {subtemas.map((s) => (
              <Chip key={s} ativo={tema === s} onClick={() => setTema(tema === s ? null : s)} count={artigos.filter((a) => a.subtema === s).length}>
                {s}
              </Chip>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <span className="eyebrow mr-2 w-16 text-muted">Nível</span>
          {NIVEIS.map((n) => (
            <Chip key={n} ativo={nivel === n} onClick={() => setNivel(nivel === n ? null : n)}>
              {n}
            </Chip>
          ))}
          {algum && (
            <button type="button" onClick={limpar} className="ml-auto inline-flex items-center gap-1.5 text-sm text-muted hover:text-cream">
              <RotateCcw className="size-3.5" aria-hidden /> Limpar filtros
            </button>
          )}
        </div>
      </div>

      <p className="eyebrow mt-8 text-muted" role="status" aria-live="polite">
        {filtrados.length} {filtrados.length === 1 ? "artigo" : "artigos"}
      </p>

      {filtrados.length === 0 ? (
        <div className="mt-6 rounded-[var(--radius-card)] border border-dashed border-cream/25 p-10 text-center">
          <p className="display text-3xl">Ainda não há artigos aqui.</p>
          <p className="mx-auto mt-3 max-w-md text-muted">
            {artigos.length === 0 ? "Esta editoria está sendo escrita. Os primeiros textos chegam nas próximas edições." : "Nenhum artigo combina com esses filtros. Tente outro tema ou nível."}
          </p>
          {algum && (
            <button onClick={limpar} className="tag mt-6 border-cream/40 hover:bg-cream hover:text-ink">
              Limpar filtros
            </button>
          )}
        </div>
      ) : (
        <motion.ul layout={!reduce} className="mt-6 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtrados.map((a) => (
              <motion.li key={a.slug} layout={!reduce} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                <ArtigoCard a={a} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}

function Chip({ ativo, onClick, children, count }: { ativo: boolean; onClick: () => void; children: React.ReactNode; count?: number }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={ativo} className={cx("tag", ativo ? "border-sun bg-sun text-ink" : "border-cream/30 text-cream/90 hover:border-cream")}>
      {children}
      {count !== undefined && <span className="font-mono text-[0.7em] opacity-70">{count}</span>}
    </button>
  );
}
