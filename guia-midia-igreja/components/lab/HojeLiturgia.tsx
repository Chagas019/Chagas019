"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CORES_LITURGICAS, d, diaLiturgico, type DiaLiturgico } from "@/lib/liturgia";

export function hojeNoBrasil() {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const [y, m, day] = p.split("-").map(Number);
  return d(y, m, day);
}

/** Cartão "Hoje na liturgia" — calculado no navegador, na data de Brasília. */
export function HojeLiturgia({ tom = "paper" }: { tom?: "paper" | "dark" }) {
  const [dia, setDia] = useState<DiaLiturgico | null>(null);
  useEffect(() => setDia(diaLiturgico(hojeNoBrasil())), []);
  const cor = dia ? CORES_LITURGICAS[dia.principal.cor] : null;
  const paper = tom === "paper";
  return (
    <Link href="/laboratorio/calendario" className={`group block rounded-[var(--radius-card)] border-[1.5px] p-5 transition-colors ${paper ? "border-paper-ink/80 hover:bg-paper-ink hover:text-paper" : "border-cream/30 hover:bg-cream hover:text-ink"}`} aria-live="polite">
      <p className="eyebrow mb-3 opacity-70">Hoje na liturgia</p>
      {dia && cor ? (
        <>
          <div className="flex items-start gap-3">
            <span className="mt-1 size-5 shrink-0 rounded-full border-2 border-current" style={{ background: cor.hex }} aria-hidden />
            <p className="text-lg font-semibold leading-snug">{dia.principal.nome}</p>
          </div>
          <p className="mt-2 text-sm opacity-75">
            {dia.principal.grau} · cor {cor.nome.toLowerCase()} · {dia.semana}
          </p>
        </>
      ) : (
        <p className="text-sm opacity-70">Calculando o dia litúrgico…</p>
      )}
      <p className="eyebrow mt-4 underline-offset-4 group-hover:underline">Abrir o calendário →</p>
    </Link>
  );
}
