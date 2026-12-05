import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categorias, getCategoria, accentClass } from "@/data/categorias";
import { artigosDaCategoria } from "@/lib/content";
import { ListaFiltravel } from "@/components/editorial/ListaFiltravel";
import { Motivo } from "@/components/art/Motivo";
import { Folha, Ramo } from "@/components/art/Organicos";
import { RevealLines, Reveal } from "@/components/ui/Reveal";
import { cx } from "@/lib/format";

const corHex: Record<string, string> = { ember: "#e98b55", sun: "#e6c83f", sky: "#2877a8", petrol: "#1f8a75", rose: "#e9a6a0", cream: "#f3f0df" };

export function generateStaticParams() {
  return categorias.map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ categoria: string }> }): Promise<Metadata> {
  const { categoria } = await params;
  const c = getCategoria(categoria);
  if (!c) return {};
  return { title: c.nome, description: c.intro, alternates: { canonical: `/aprenda/${c.slug}` } };
}

export default async function CategoriaPage({ params }: { params: Promise<{ categoria: string }> }) {
  const { categoria } = await params;
  const c = getCategoria(categoria);
  if (!c) notFound();
  const artigos = artigosDaCategoria(c.slug);
  const idx = categorias.findIndex((x) => x.slug === c.slug);
  const prox = categorias[(idx + 1) % categorias.length];
  const acc = accentClass[c.accent];

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="wrap grid gap-8 pb-10 pt-6 md:grid-cols-12 md:pt-10">
          <div className="md:col-span-8">
            <nav aria-label="Trilha" className="eyebrow text-muted">
              <Link href="/aprenda" className="hover:text-cream">
                Aprenda
              </Link>{" "}
              / <span className={acc.text}>{c.nome}</span>
            </nav>
            <h1 className="mt-3">
              <span className="sr-only">{c.nome}</span>
              <RevealLines className={cx("display block text-[clamp(5rem,19vw,17rem)] leading-[0.78]", acc.text)} lines={[<span key="p" aria-hidden>{c.palavra}.</span>]} />
            </h1>
            <p className="display mt-4 text-[clamp(1.8rem,3.4vw,3rem)] leading-none" aria-hidden>
              {c.nome}
            </p>
          </div>
          <Reveal className="relative md:col-span-4" delay={0.2}>
            <Motivo tipo={c.motivo} cor={corHex[c.accent]} className="mx-auto w-48 animate-float md:ml-auto md:w-60" />
          </Reveal>
          <Reveal className="md:col-span-7" delay={0.25}>
            <p className="font-serif text-lede leading-snug text-cream/85">{c.intro}</p>
          </Reveal>
          <Reveal className="md:col-span-5" delay={0.3}>
            <p className="eyebrow mb-3 text-muted">Nesta editoria</p>
            <ul className="flex flex-wrap gap-2">
              {c.subtemas.map((s) => (
                <li key={s} className={cx("tag", acc.text)}>
                  {s}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <Ramo className="pointer-events-none absolute -left-12 bottom-0 hidden w-32 opacity-50 lg:block" />
      </section>

      <section className="wrap py-12" aria-label={`Artigos de ${c.nome}`}>
        <ListaFiltravel artigos={artigos} subtemas={c.subtemas} />
      </section>

      <section className="wrap pb-8">
        <Link href={`/aprenda/${prox.slug}`} className="group relative flex items-center justify-between overflow-hidden rounded-[var(--radius-card)] border border-cream/15 p-8 transition-colors hover:bg-cream hover:text-ink md:p-12">
          <span>
            <span className="eyebrow text-muted group-hover:text-paper-muted">Próxima editoria</span>
            <span className="display mt-2 block text-[clamp(2.4rem,6vw,5rem)] leading-none">{prox.nome} →</span>
          </span>
          <Folha className="hidden w-24 transition-transform duration-700 group-hover:rotate-12 md:block" />
        </Link>
      </section>
    </>
  );
}
