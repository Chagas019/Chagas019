import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryLabel, getProduct, listing, products } from "@/data/products";
import { site } from "@/data/site";
import { BuyBox } from "@/components/BuyBox";
import { Gallery } from "@/components/Gallery";
import { ProductCard } from "@/components/ProductCard";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  return { title: `${p.name} ${p.size}`, description: p.description.slice(0, 160), alternates: { canonical: `/produto/${p.slug}` } };
}

export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const related = listing(products.filter((x) => x.category === p.category && x.family !== p.family)).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${p.name} ${p.size}`,
    description: p.description,
    brand: { "@type": "Brand", name: site.name },
    category: categoryLabel(p.category),
    image: `${site.url}${p.image}`,
    offers: { "@type": "Offer", priceCurrency: "BRL", price: p.price.toFixed(2), availability: "https://schema.org/InStock", url: `${site.url}/produto/${p.slug}` },
  };

  return (
    <>
      <section className="relative pb-24 pt-36 md:pt-40">
        <div className="mx-auto max-w-[1400px] px-5 md:px-8">
          <nav aria-label="Trilha" className="eyebrow mb-8 text-torra/50">
            <Link href="/loja" className="hover:text-brasa">Loja</Link> / <Link href={`/loja?categoria=${p.category}`} className="hover:text-brasa">{categoryLabel(p.category)}</Link> / <span className="text-torra">{p.name}</span>
          </nav>
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="relative lg:sticky lg:top-24 lg:self-start">
              <Gallery images={p.gallery ?? [p.image]} alt={p.name} />
            </div>

            <div>
              <p className="eyebrow text-brasa">{categoryLabel(p.category)}{p.roast ? ` · Torra ${p.roast === "media" ? "média" : "escura"}` : ""}</p>
              <h1 className="display mt-3 text-4xl md:text-6xl">{p.name}</h1>
              {p.notes && <p className="mt-4 text-sm font-semibold uppercase tracking-widest text-torra/60">{p.notes}</p>}
              <p className="mt-5 text-lg leading-relaxed text-torra/80">{p.description}</p>
              {p.intensity && (
                <div className="mt-5 flex items-center gap-1.5" aria-label={`Intensidade ${p.intensity} de 5`}>
                  <span className="eyebrow mr-2 text-torra/55">Intensidade</span>
                  {Array.from({ length: 5 }).map((_, i) => <span key={i} className={`h-2 w-7 rounded-full ${i < p.intensity! ? "bg-brasa" : "bg-torra/10"}`} />)}
                </div>
              )}
              <div className="mt-10">
                <BuyBox product={p} />
              </div>
              {p.grindable && (
                <ul className="mt-10 grid grid-cols-3 gap-3 border-t border-torra/10 pt-8 text-center text-sm">
                  {["Torra própria", "Moído na hora", "100% arábica"].map((t) => (
                    <li key={t} className="rounded-2xl bg-kraft/60 px-2 py-4 font-semibold">{t}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-kraft/50 py-24">
          <div className="mx-auto max-w-[1400px] px-5 md:px-8">
            <Reveal><h2 className="display mb-20 text-5xl md:text-6xl">Você também vai gostar</h2></Reveal>
            <div className="grid gap-x-5 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((r) => <ProductCard key={r.slug} product={r} />)}
            </div>
          </div>
        </section>
      )}
      <JsonLd data={jsonLd} />
    </>
  );
}
