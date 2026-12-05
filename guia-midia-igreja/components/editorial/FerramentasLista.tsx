"use client";
import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { ferramentas, tiposFerramenta } from "@/data/ferramentas";
import { cx } from "@/lib/format";

const PLATAFORMAS = ["Android", "iOS", "Web", "Windows", "macOS", "Linux"];

export function FerramentasLista() {
  const [tipo, setTipo] = useState<string | null>(null);
  const [plat, setPlat] = useState<string | null>(null);
  useEffect(() => setTipo(new URLSearchParams(window.location.search).get("tipo")), []);
  useEffect(() => {
    const p = new URLSearchParams();
    if (tipo) p.set("tipo", tipo);
    window.history.replaceState(null, "", p.toString() ? `?${p}` : window.location.pathname);
  }, [tipo]);
  const lista = ferramentas.filter((f) => (!tipo || f.tipo === tipo) && (!plat || f.plataformas.includes(plat)));

  return (
    <div>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Tipo">
          <span className="eyebrow mr-2 w-20 text-muted">Tipo</span>
          <button onClick={() => setTipo(null)} aria-pressed={!tipo} className={cx("tag", !tipo ? "border-sun bg-sun text-ink" : "border-cream/25")}>
            Todos
          </button>
          {tiposFerramenta.map((t) => (
            <button key={t} onClick={() => setTipo(tipo === t ? null : t)} aria-pressed={tipo === t} className={cx("tag", tipo === t ? "border-sun bg-sun text-ink" : "border-cream/25 hover:border-cream")}>
              {t}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Plataforma">
          <span className="eyebrow mr-2 w-20 text-muted">Onde roda</span>
          {PLATAFORMAS.map((p) => (
            <button key={p} onClick={() => setPlat(plat === p ? null : p)} aria-pressed={plat === p} className={cx("tag", plat === p ? "border-sky bg-sky text-cream" : "border-cream/25 hover:border-cream")}>
              {p}
            </button>
          ))}
        </div>
      </div>
      <p className="eyebrow mt-8 text-muted" role="status">
        {lista.length} ferramentas
      </p>
      {lista.length === 0 ? (
        <p className="mt-6 rounded-[var(--radius-card)] border border-dashed border-cream/25 p-10 text-center text-muted">Nenhuma ferramenta com essa combinação. Tire um dos filtros.</p>
      ) : (
        <ul className="mt-6 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-cream/12 bg-cream/12 md:grid-cols-2 lg:grid-cols-3">
          {lista.map((f) => (
            <li key={f.nome} id={f.nome} className="flex scroll-mt-28 flex-col bg-ink p-6">
              <div className="flex items-start justify-between gap-3">
                <h3 className="display text-[2rem] leading-none tracking-[-0.04em]">{f.nome}</h3>
                <span className="eyebrow shrink-0 rounded-full border border-sun/50 px-2 py-1 text-[0.58rem] text-sun">{f.custo}</span>
              </div>
              <p className="eyebrow mt-3 text-muted">
                {f.tipo} · {f.plataformas.join(", ")}
              </p>
              <p className="mt-4">{f.paraQue}</p>
              <p className="mt-3 border-l-2 border-ember pl-3 text-sm text-cream/80">
                <span className="font-semibold">Dica: </span>
                {f.dica}
              </p>
              <a href={f.url} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium text-sun hover:underline">
                Site oficial <ExternalLink className="size-3.5" aria-hidden />
                <span className="sr-only">de {f.nome} (abre em nova aba)</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
