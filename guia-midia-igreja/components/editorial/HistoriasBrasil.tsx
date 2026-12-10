"use client";
import { useEffect, useState } from "react";
import { regioes } from "@/data/regioes";
import { historias } from "@/data/historias";
import { cx } from "@/lib/format";

export function HistoriasBrasil() {
  const [regiao, setRegiao] = useState<string | null>(null);
  useEffect(() => setRegiao(new URLSearchParams(window.location.search).get("regiao")), []);
  const lista = historias.filter((h) => !regiao || h.regiao === regiao);
  const nome = regioes.find((r) => r.id === regiao)?.nome;

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por região">
        <button onClick={() => setRegiao(null)} aria-pressed={!regiao} className={cx("tag", !regiao ? "border-sun bg-sun text-ink" : "border-cream/25")}>
          Todo o Brasil
        </button>
        {regioes.map((r) => (
          <button key={r.id} onClick={() => setRegiao(regiao === r.id ? null : r.id)} aria-pressed={regiao === r.id} className={cx("tag", regiao === r.id ? "border-sun bg-sun text-ink" : "border-cream/25 hover:border-cream")}>
            {r.nome}
          </button>
        ))}
      </div>
      {lista.length === 0 ? (
        <div className="mt-8 grid gap-6 rounded-[var(--radius-card)] border border-dashed border-cream/25 p-8 md:grid-cols-[1fr_auto] md:items-center md:p-12">
          <div>
            <p className="display text-[clamp(2rem,4vw,3.2rem)] leading-[0.95]">{nome ? `Ainda não publicamos histórias do ${nome}.` : "As primeiras histórias estão chegando."}</p>
            <p className="mt-3 max-w-xl text-muted">Preferimos mostrar este espaço vazio a inventar relatos. Cada história publicada aqui será real, lida pela equipe editorial e autorizada pelas pessoas envolvidas.</p>
          </div>
          <a href="#enviar" className="tag justify-self-start border-sun bg-sun px-5 py-3 text-ink hover:bg-cream">
            Enviar a primeira
          </a>
        </div>
      ) : (
        <ul className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {lista.map((h) => (
            <li key={h.slug} className="rounded-[var(--radius-card)] border border-cream/12 p-6">
              <p className="eyebrow text-sun">
                {h.formato} · {h.cidade}/{h.uf}
              </p>
              <h3 className="display mt-3 text-2xl leading-tight">{h.titulo}</h3>
              <p className="mt-2 text-sm text-muted">{h.comunidade}</p>
              <p className="mt-3">{h.resumo}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
