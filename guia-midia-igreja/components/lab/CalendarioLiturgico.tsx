"use client";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ANO_LITURGICO_CICLO, CORES_LITURGICAS, d, mesLiturgico, type DiaLiturgico, type Grau } from "@/lib/liturgia";
import { hojeNoBrasil } from "./HojeLiturgia";
import { cx } from "@/lib/format";

const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
type Filtro = "todos" | "solenidades" | "festas" | "memorias";

const passa = (f: Filtro, g: Grau) =>
  f === "todos" ||
  (f === "solenidades" && (g === "Solenidade" || g === "Tríduo Pascal")) ||
  (f === "festas" && g === "Festa") ||
  (f === "memorias" && (g === "Memória" || g === "Memória facultativa"));

export function CalendarioLiturgico() {
  const [hoje, setHoje] = useState<string | null>(null);
  const [ym, setYm] = useState<{ y: number; m: number } | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>("todos");

  useEffect(() => {
    const h = hojeNoBrasil();
    setHoje(h.toISOString().slice(0, 10));
    setSel(h.toISOString().slice(0, 10));
    setYm({ y: h.getUTCFullYear(), m: h.getUTCMonth() + 1 });
  }, []);

  const dias = useMemo(() => (ym ? mesLiturgico(ym.y, ym.m) : []), [ym]);
  if (!ym) return <p className="text-muted">Carregando calendário…</p>;

  const offset = d(ym.y, ym.m, 1).getUTCDay();
  const mudar = (delta: number) => {
    const m0 = ym.m - 1 + delta;
    const y = ym.y + Math.floor(m0 / 12);
    const m = ((m0 % 12) + 12) % 12;
    setYm({ y, m: m + 1 });
    setSel(null);
  };
  const irHoje = () => {
    const h = hojeNoBrasil();
    setYm({ y: h.getUTCFullYear(), m: h.getUTCMonth() + 1 });
    setSel(h.toISOString().slice(0, 10));
  };

  const selecionado = dias.find((x) => x.iso === sel) ?? null;
  const visiveis = dias.filter((x) => passa(filtro, x.principal.grau) || x.outras.some((o) => passa(filtro, o.grau)));
  const ciclo = ANO_LITURGICO_CICLO(d(ym.y, ym.m, 15));

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button onClick={() => mudar(-1)} className="rounded-full border border-cream/30 p-2.5 hover:bg-cream hover:text-ink" aria-label="Mês anterior">
              <ChevronLeft className="size-5" />
            </button>
            <h2 className="display min-w-[13ch] text-center text-[clamp(1.8rem,3.6vw,3rem)]" aria-live="polite">
              {MESES[ym.m - 1]} <span className="text-muted">{ym.y}</span>
            </h2>
            <button onClick={() => mudar(1)} className="rounded-full border border-cream/30 p-2.5 hover:bg-cream hover:text-ink" aria-label="Próximo mês">
              <ChevronRight className="size-5" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className="eyebrow text-muted">Ano {ciclo}</span>
            <button onClick={irHoje} className="tag border-cream/40 hover:bg-cream hover:text-ink">
              Hoje
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filtrar celebrações">
          {(
            [
              ["todos", "Todos os dias"],
              ["solenidades", "Solenidades"],
              ["festas", "Festas"],
              ["memorias", "Memórias"],
            ] as [Filtro, string][]
          ).map(([f, l]) => (
            <button key={f} onClick={() => setFiltro(f)} aria-pressed={filtro === f} className={cx("tag", filtro === f ? "border-sun bg-sun text-ink" : "border-cream/25 hover:border-cream")}>
              {l}
            </button>
          ))}
        </div>

        {/* Grade (tablet e desktop) */}
        <div className="mt-6 hidden md:block">
          <div className="grid grid-cols-7 gap-1.5" role="grid" aria-label={`${MESES[ym.m - 1]} de ${ym.y}`}>
            {SEMANA.map((s) => (
              <div key={s} className="eyebrow pb-2 text-center text-muted" role="columnheader">
                {s}
              </div>
            ))}
            {Array.from({ length: offset }).map((_, i) => (
              <div key={`v${i}`} aria-hidden />
            ))}
            {dias.map((dia) => {
              const dimmed = filtro !== "todos" && !visiveis.includes(dia);
              return <Celula key={dia.iso} dia={dia} hoje={dia.iso === hoje} sel={dia.iso === sel} dim={dimmed} onClick={() => setSel(dia.iso)} />;
            })}
          </div>
        </div>

        {/* Lista (celular) */}
        <ol className="mt-6 divide-y divide-cream/10 border-y border-cream/10 md:hidden">
          {visiveis.map((dia) => {
            const cor = CORES_LITURGICAS[dia.principal.cor];
            const n = Number(dia.iso.slice(8));
            const ds = SEMANA[d(ym.y, ym.m, n).getUTCDay()];
            return (
              <li key={dia.iso}>
                <button onClick={() => setSel(dia.iso)} className={cx("flex w-full items-start gap-4 py-3 text-left", dia.iso === sel && "bg-olive-2")}>
                  <span className="w-10 shrink-0 text-center">
                    <span className="display block text-2xl leading-none">{n}</span>
                    <span className="eyebrow text-[0.6rem] text-muted">{ds}</span>
                  </span>
                  <span className="mt-1.5 size-3 shrink-0 rounded-full ring-1 ring-cream/40" style={{ background: cor.hex }} aria-label={`Cor ${cor.nome}`} />
                  <span className="flex-1">
                    <span className={cx("block leading-snug", dia.principal.grau === "Solenidade" || dia.principal.grau === "Tríduo Pascal" ? "font-semibold text-sun" : dia.principal.grau === "Festa" ? "font-medium" : "")}>{dia.principal.nome}</span>
                    {dia.outras.length > 0 && <span className="block text-sm text-muted">{dia.outras.map((o) => o.nome).join(" · ")}</span>}
                  </span>
                  {dia.iso === hoje && <span className="eyebrow rounded bg-sun px-1.5 py-0.5 text-[0.6rem] text-ink">hoje</span>}
                </button>
              </li>
            );
          })}
          {visiveis.length === 0 && <li className="py-6 text-center text-muted">Nenhuma celebração deste tipo neste mês.</li>}
        </ol>
      </div>

      <aside className="space-y-6 lg:col-span-4">
        <Detalhe dia={selecionado} />
        <div className="rounded-[var(--radius-card)] border border-cream/15 p-5">
          <p className="eyebrow mb-4 text-muted">Cores litúrgicas</p>
          <ul className="space-y-3">
            {Object.entries(CORES_LITURGICAS).map(([k, c]) => (
              <li key={k} className="flex gap-3 text-sm leading-snug">
                <span className="mt-0.5 size-4 shrink-0 rounded-full ring-1 ring-cream/40" style={{ background: c.hex }} aria-hidden />
                <span>
                  <strong className="font-semibold">{c.nome}.</strong> <span className="text-muted">{c.sentido}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

function Celula({ dia, hoje, sel, dim, onClick }: { dia: DiaLiturgico; hoje: boolean; sel: boolean; dim: boolean; onClick: () => void }) {
  const cor = CORES_LITURGICAS[dia.principal.cor];
  const n = Number(dia.iso.slice(8));
  const forte = dia.principal.grau === "Solenidade" || dia.principal.grau === "Tríduo Pascal";
  return (
    <button
      role="gridcell"
      aria-selected={sel}
      aria-label={`${n}: ${dia.principal.nome}, ${dia.principal.grau}, cor ${cor.nome}`}
      onClick={onClick}
      className={cx(
        "group relative flex min-h-[6.4rem] flex-col overflow-hidden rounded-lg border p-2 text-left transition-[border-color,background-color,opacity]",
        sel ? "border-sun bg-olive-2" : "border-cream/10 bg-olive/60 hover:border-cream/40",
        dim && "opacity-30",
      )}
    >
      <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: cor.hex }} aria-hidden />
      <span className="mt-1 flex items-center justify-between">
        <span className={cx("display text-xl leading-none", hoje && "rounded bg-sun px-1 text-ink")}>{n}</span>
        {dia.principal.confira && <span className="eyebrow text-[0.55rem] text-ember">confira</span>}
      </span>
      <span className={cx("mt-1.5 line-clamp-3 text-[0.72rem] leading-tight", forte ? "font-semibold text-sun" : dia.principal.grau === "Festa" ? "font-medium text-cream" : "text-muted")}>{dia.principal.nome}</span>
    </button>
  );
}

function Detalhe({ dia }: { dia: DiaLiturgico | null }) {
  if (!dia) return <div className="rounded-[var(--radius-card)] border border-dashed border-cream/25 p-6 text-muted">Selecione um dia para ver os detalhes.</div>;
  const cor = CORES_LITURGICAS[dia.principal.cor];
  const [y, m, n] = dia.iso.split("-").map(Number);
  const data = d(y, m, n).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const claro = dia.principal.cor === "branco" || dia.principal.cor === "rosa";
  return (
    <div className="overflow-hidden rounded-[var(--radius-card)]" aria-live="polite">
      <div className="p-6" style={{ background: cor.hex, color: claro ? "#171b0f" : "#f3f0df" }}>
        <p className="eyebrow opacity-75">{data}</p>
        <p className="display mt-3 text-[1.9rem] leading-[0.98]">{dia.principal.nome}</p>
        <p className="mt-3 text-sm font-medium">
          {dia.principal.grau} · {cor.nome}
          {dia.principal.corAlternativa ? ` (ou ${CORES_LITURGICAS[dia.principal.corAlternativa].nome.toLowerCase()})` : ""}
        </p>
      </div>
      <div className="space-y-3 bg-olive p-6 text-sm">
        <p>
          <span className="eyebrow text-muted">Tempo</span>
          <br />
          {dia.tempo} — {dia.semana}
        </p>
        {dia.outras.length > 0 && (
          <div>
            <span className="eyebrow text-muted">Também neste dia</span>
            <ul className="mt-1 space-y-1">
              {dia.outras.map((o) => (
                <li key={o.nome}>
                  {o.nome} <span className="text-muted">({o.grau.toLowerCase()})</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {dia.principal.nota && <p className="text-muted">{dia.principal.nota}</p>}
        {dia.principal.confira && <p className="text-ember">Dia com coincidência de celebrações: confirme no Diretório da Liturgia da CNBB deste ano.</p>}
      </div>
    </div>
  );
}
