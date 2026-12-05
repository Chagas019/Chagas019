import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { brewGuide } from "@/data/brew";
import { grindLabel } from "@/data/products";

export const metadata: Metadata = {
  title: "Guia de preparo · Moagem certa para cada método",
  description: "Coado, prensa francesa, moka e espresso: proporção, tempo e a moagem certa para cada preparo do seu café Fruto Grão.",
  alternates: { canonical: "/guia-de-preparo" },
};

export default function GuiaPage() {
  return (
    <>
      <PageHero eyebrow="Guia de preparo" title="Moagem certa," outline="café certo.">
        Como moemos depois do seu pedido, dá pra acertar a granulometria do seu método. Proporções de referência: ajuste ao seu gosto.
      </PageHero>
      <section className="py-20 md:py-28">
        <div className="mx-auto grid max-w-[1400px] gap-6 px-5 md:grid-cols-2 md:px-8">
          {brewGuide.map((b, i) => (
            <Reveal key={b.id} delay={(i % 2) * 0.1}>
              <article id={b.id} className={`h-full rounded-[2rem] p-8 md:p-10 ${i % 3 === 0 ? "bg-torra text-creme grain-dark" : "bg-white/70 ring-1 ring-torra/10"}`}>
                <div className="flex items-start justify-between gap-4">
                  <h2 className="display text-6xl">{b.name}</h2>
                  <span className="eyebrow rounded-full bg-brasa px-3 py-1.5 text-creme">Moagem {grindLabel(b.grind)}</span>
                </div>
                <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-current/15 py-5 text-sm">
                  <div><dt className="eyebrow opacity-60">Proporção</dt><dd className="mt-1 font-semibold">{b.ratio}</dd></div>
                  <div><dt className="eyebrow opacity-60">Tempo</dt><dd className="mt-1 font-semibold">{b.time}</dd></div>
                </dl>
                <ol className="mt-6 space-y-3">
                  {b.steps.map((s, j) => (
                    <li key={j} className="flex gap-4">
                      <span className="font-mono text-brasa">{String(j + 1).padStart(2, "0")}</span>
                      <span className="opacity-85">{s}</span>
                    </li>
                  ))}
                </ol>
              </article>
            </Reveal>
          ))}
        </div>
        <div className="mx-auto mt-14 flex max-w-[1400px] flex-wrap gap-3 px-5 md:px-8">
          <Link href="/loja" className="btn btn-primary">Comprar meu café</Link>
          <Link href="/loja?categoria=itens" className="btn btn-ghost">Ver itens</Link>
        </div>
      </section>
    </>
  );
}
