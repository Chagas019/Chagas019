import type { Metadata } from "next";
import Link from "next/link";
import { indiceBusca } from "@/lib/search-index";
import { buscar } from "@/lib/buscar";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = { title: "Busca", robots: { index: false } };

export default async function BuscaPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const resultados = q ? buscar(indiceBusca(), q, 60) : [];
  return (
    <section className="wrap pb-section pt-10">
      <h1 className="display text-hero">Busca</h1>
      <form action="/busca" className="mt-8 flex max-w-2xl gap-2" role="search">
        <label htmlFor="q" className="sr-only">
          Termo de busca
        </label>
        <input id="q" name="q" defaultValue={q} className="field text-lg" placeholder="O que você quer aprender?" />
        <button className="rounded-xl bg-cream px-5 font-medium text-ink hover:bg-sun">Buscar</button>
      </form>
      {q && (
        <p className="eyebrow mt-8 text-muted" role="status">
          {resultados.length} resultados para “{q}”
        </p>
      )}
      {q && resultados.length === 0 && <p className="mt-4 max-w-xl text-muted">Nada encontrado. Tente termos mais simples como “foto”, “vídeo”, “Canva”, “liturgia” ou “PASCOM”.</p>}
      <ul className="mt-6 divide-y divide-cream/10 border-y border-cream/10">
        {resultados.map((r) => (
          <li key={r.href + r.titulo}>
            <Link href={r.href} className="group flex items-center gap-6 py-4">
              <span className="eyebrow w-28 shrink-0 text-muted">{r.grupo}</span>
              <span className="flex-1 text-lg group-hover:text-sun">{r.titulo}</span>
              <ArrowUpRight className="size-4 opacity-60" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
