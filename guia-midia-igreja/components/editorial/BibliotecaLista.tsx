"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Clock, Download, ExternalLink, Search } from "lucide-react";
import { biblioteca, tiposBiblioteca, type ItemBiblioteca } from "@/data/biblioteca";
import { cx, normalizar } from "@/lib/format";

const STATUS_LABEL: Record<ItemBiblioteca["status"], string> = {
  "link-oficial": "Fonte oficial",
  "no-guia": "No Guia",
  "em-preparacao": "Em preparação",
  arquivo: "Download",
};

export function BibliotecaLista() {
  const [tipo, setTipo] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [soDisponiveis, setSoDisponiveis] = useState(false);
  const lista = useMemo(() => {
    const nq = normalizar(q.trim());
    return biblioteca.filter((b) => (!tipo || b.tipo === tipo) && (!soDisponiveis || b.status !== "em-preparacao") && (!nq || normalizar(`${b.titulo} ${b.autor} ${b.resumo} ${b.tags.join(" ")}`).includes(nq)));
  }, [tipo, q, soDisponiveis]);

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-cream/12 bg-olive/60 p-4 md:p-6" role="search" aria-label="Filtrar a biblioteca">
        <label className="relative block">
          <span className="sr-only">Buscar na biblioteca</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} className="field pl-9" placeholder="Buscar por título, autor ou tema…" />
        </label>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setTipo(null)} aria-pressed={!tipo} className={cx("tag", !tipo ? "border-sun bg-sun text-ink" : "border-cream/25")}>
            Tudo
          </button>
          {tiposBiblioteca.map((t) => (
            <button key={t} onClick={() => setTipo(tipo === t ? null : t)} aria-pressed={tipo === t} className={cx("tag", tipo === t ? "border-sun bg-sun text-ink" : "border-cream/25 hover:border-cream")}>
              {t}
            </button>
          ))}
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={soDisponiveis} onChange={(e) => setSoDisponiveis(e.target.checked)} className="size-4 accent-[#e6c83f]" />
          Mostrar só o que já está disponível
        </label>
      </div>

      <p className="eyebrow mt-8 text-muted" role="status">
        {lista.length} itens
      </p>
      {lista.length === 0 ? (
        <p className="mt-6 rounded-[var(--radius-card)] border border-dashed border-cream/25 p-10 text-center text-muted">Nada encontrado. Tente outro termo ou tipo.</p>
      ) : (
        <ul className="mt-4 divide-y divide-cream/10 border-y border-cream/10">
          {lista.map((b) => (
            <li key={b.id} id={b.id} className="grid scroll-mt-28 gap-3 py-6 md:grid-cols-[8rem_1fr_auto] md:gap-8">
              <div>
                <p className="eyebrow text-sun">{b.ano ?? "—"}</p>
                <p className="eyebrow mt-1 text-muted">{b.tipo}</p>
              </div>
              <div>
                <h3 className="text-xl font-semibold leading-snug">{b.titulo}</h3>
                <p className="mt-1 text-sm text-muted">{b.autor}</p>
                <p className="mt-3 max-w-3xl text-cream/85">{b.resumo}</p>
              </div>
              <div className="md:text-right">
                <Acao b={b} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Acao({ b }: { b: ItemBiblioteca }) {
  const cls = "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium";
  if (b.status === "em-preparacao")
    return (
      <span className={cx(cls, "border border-dashed border-cream/30 text-muted")}>
        <Clock className="size-4" aria-hidden /> {STATUS_LABEL[b.status]}
      </span>
    );
  if (b.status === "no-guia" && b.url)
    return (
      <Link href={b.url} className={cx(cls, "bg-cream text-ink hover:bg-sun")}>
        Abrir <ArrowUpRight className="size-4" aria-hidden />
      </Link>
    );
  if (b.status === "arquivo" && b.arquivo)
    return (
      <a href={b.arquivo} download className={cx(cls, "bg-cream text-ink hover:bg-sun")}>
        <Download className="size-4" aria-hidden /> Baixar
      </a>
    );
  if (b.url)
    return (
      <a href={b.url} target="_blank" rel="noopener noreferrer" className={cx(cls, "border border-cream/40 hover:bg-cream hover:text-ink")}>
        {STATUS_LABEL[b.status]} <ExternalLink className="size-4" aria-hidden />
        <span className="sr-only">(abre em nova aba)</span>
      </a>
    );
  return null;
}
