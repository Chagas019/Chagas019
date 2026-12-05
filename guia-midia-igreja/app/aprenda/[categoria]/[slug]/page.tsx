import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ExternalLink } from "lucide-react";
import { getArtigo, todosArtigos, artigosDaCategoria, formatarData } from "@/lib/content";
import { getCategoria, accentClass } from "@/data/categorias";
import { site } from "@/data/site";
import { Destaque } from "@/components/editorial/Destaque";
import { Natureza } from "@/components/editorial/Natureza";
import { ArtigoCard } from "@/components/editorial/ArtigoCard";
import { Motivo } from "@/components/art/Motivo";
import { RevealLines } from "@/components/ui/Reveal";
import { Compartilhar } from "@/components/editorial/Compartilhar";
import { slugify, extrairTitulos } from "@/lib/toc";
import { cx } from "@/lib/format";

const corHex: Record<string, string> = { ember: "#e98b55", sun: "#e6c83f", sky: "#2877a8", petrol: "#1f8a75", rose: "#e9a6a0", cream: "#f3f0df" };

type Params = { params: Promise<{ categoria: string; slug: string }> };

export function generateStaticParams() {
  return todosArtigos().map((a) => ({ categoria: a.categoria, slug: a.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { categoria, slug } = await params;
  const a = getArtigo(categoria, slug);
  if (!a) return {};
  return {
    title: a.titulo,
    description: a.resumo,
    alternates: { canonical: `/aprenda/${a.categoria}/${a.slug}` },
    openGraph: { type: "article", title: a.titulo, description: a.resumo, publishedTime: a.data },
  };
}

function H2({ children }: { children?: React.ReactNode }) {
  const text = typeof children === "string" ? children : String(children);
  return <h2 id={slugify(text)}>{children}</h2>;
}

export default async function ArtigoPage({ params }: Params) {
  const { categoria, slug } = await params;
  const a = getArtigo(categoria, slug);
  if (!a) notFound();
  const c = getCategoria(a.categoria)!;
  const acc = accentClass[c.accent];
  const titulos = extrairTitulos(a.corpo);
  const relacionados = artigosDaCategoria(c.slug).filter((x) => x.slug !== a.slug).slice(0, 3);
  const url = `${site.url}/aprenda/${a.categoria}/${a.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.titulo,
    description: a.resumo,
    datePublished: a.data,
    inLanguage: "pt-BR",
    publisher: { "@type": "Organization", name: site.name },
    mainEntityOfPage: url,
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="relative overflow-hidden border-b border-cream/10">
        <div className="wrap grid gap-8 pb-12 pt-6 md:grid-cols-12 md:pt-10">
          <div className="md:col-span-9">
            <nav aria-label="Trilha" className="eyebrow text-muted">
              <Link href="/aprenda" className="hover:text-cream">
                Aprenda
              </Link>{" "}
              /{" "}
              <Link href={`/aprenda/${c.slug}`} className={cx(acc.text, "hover:underline")}>
                {c.nome}
              </Link>{" "}
              / {a.subtema}
            </nav>
            <h1 className="mt-5">
              <RevealLines className="display block text-hero" lines={[a.titulo]} />
            </h1>
            <p className="mt-6 max-w-3xl font-serif text-lede leading-snug text-cream/85">{a.resumo}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Natureza n={a.natureza} />
              <span className="eyebrow text-muted">
                {formatarData(a.data)} · {a.tempo} min de leitura · {a.nivel}
              </span>
            </div>
          </div>
          <div className="hidden md:col-span-3 md:block">
            <Motivo tipo={c.motivo} cor={corHex[c.accent]} className="ml-auto w-44 animate-float" />
          </div>
        </div>
      </header>

      <div className="wrap grid gap-12 py-14 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-28">
            {titulos.length > 1 && (
              <nav aria-label="Neste artigo" className="mb-10">
                <p className="eyebrow mb-3 text-muted">Neste artigo</p>
                <ol className="space-y-2 border-l border-cream/15 text-[0.95rem]">
                  {titulos.map((t) => (
                    <li key={t}>
                      <a href={`#${slugify(t)}`} className="-ml-px block border-l border-transparent pl-4 text-muted transition-colors hover:border-sun hover:text-cream">
                        {t}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
            <Compartilhar titulo={a.titulo} url={url} />
          </div>
        </aside>

        <div className="lg:col-span-8 lg:col-start-5">
          <div className="prose-guia">
            <MDXRemote source={a.corpo} components={{ Destaque, h2: H2 }} />
          </div>

          {a.fontes && a.fontes.length > 0 && (
            <section className="mt-16 rounded-[var(--radius-card)] border border-cream/15 p-6" aria-labelledby="fontes">
              <h2 id="fontes" className="eyebrow mb-4 text-muted">
                Fontes e documentos citados
              </h2>
              <ul className="space-y-2">
                {a.fontes.map((f) => (
                  <li key={f.titulo} className="text-[0.98rem]">
                    {f.url ? (
                      <a href={f.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-2 hover:text-sun">
                        {f.titulo} <ExternalLink className="mt-1 size-3.5 shrink-0" aria-hidden />
                        <span className="sr-only">(abre em nova aba)</span>
                      </a>
                    ) : (
                      <span>{f.titulo}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {a.tags && (
            <ul className="mt-10 flex flex-wrap gap-2" aria-label="Etiquetas">
              {a.tags.map((t) => (
                <li key={t}>
                  <Link href={`/busca?q=${encodeURIComponent(t)}`} className="tag border-cream/25 text-sm text-muted hover:text-cream">
                    #{t}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {relacionados.length > 0 && (
        <section className="border-t border-cream/10 bg-olive py-section" aria-labelledby="mais">
          <div className="wrap">
            <h2 id="mais" className="display mb-10 text-h2">
              Mais em {c.nome}
            </h2>
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {relacionados.map((r) => (
                <ArtigoCard key={r.slug} a={r} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
