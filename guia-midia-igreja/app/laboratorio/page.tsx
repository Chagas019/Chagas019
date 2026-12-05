import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ferramentasLab } from "@/data/laboratorio";
import { RevealLines, Reveal } from "@/components/ui/Reveal";
import { Rosacea, Estrela } from "@/components/art/Organicos";
import { HojeLiturgia } from "@/components/lab/HojeLiturgia";

export const metadata: Metadata = {
  title: "Laboratório do comunicador",
  description: "Seis ferramentas gratuitas que funcionam: configurador de câmera, calendário litúrgico, checklists, planejador de conteúdo, gerador de ideias e desafios criativos.",
  alternates: { canonical: "/laboratorio" },
};

export default function LaboratorioPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="wrap grid gap-8 pb-12 pt-6 md:grid-cols-12 md:pt-10">
          <div className="md:col-span-8">
            <p className="eyebrow text-muted">03 · Laboratório</p>
            <h1 className="mt-2">
              <RevealLines className="display block text-giga" lines={["Laborató", <span key="b" className="text-sun">rio.</span>]} />
            </h1>
            <p className="mt-6 max-w-2xl font-serif text-lede leading-snug text-cream/85">
              Um lugar para experimentar. As ferramentas funcionam no navegador, não pedem cadastro e guardam seus dados só no seu aparelho.
            </p>
          </div>
          <div className="relative md:col-span-4">
            <Rosacea className="mx-auto w-56 animate-spin-slow md:w-72" />
            <Estrela className="absolute right-6 top-0 w-12" color="#e9a6a0" />
          </div>
        </div>
      </section>
      <section className="wrap pb-section">
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ferramentasLab.map((f, i) => {
            const Icone = f.icone;
            return (
              <Reveal as="li" key={f.slug} delay={i * 0.05}>
                <Link href={`/laboratorio/${f.slug}`} className="group relative flex h-full min-h-[18rem] flex-col overflow-hidden rounded-[var(--radius-card)] border border-cream/12 bg-olive p-7 transition-colors hover:border-transparent">
                  <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-y-100" style={{ background: f.cor }} />
                  <span className="relative flex items-center justify-between">
                    <span className="eyebrow text-muted transition-colors group-hover:text-ink">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex size-12 items-center justify-center rounded-full transition-colors group-hover:bg-ink" style={{ background: f.cor }}>
                      <Icone className="size-5 text-ink transition-colors group-hover:text-cream" aria-hidden />
                    </span>
                  </span>
                  <span className="display relative mt-auto pt-10 text-[2.2rem] leading-[0.92] transition-colors group-hover:text-ink">{f.nome}</span>
                  <span className="relative mt-3 text-muted transition-colors group-hover:text-ink">{f.resumo}</span>
                  <ArrowUpRight className="relative mt-5 size-5 transition-[color,transform] group-hover:translate-x-1 group-hover:text-ink" aria-hidden />
                </Link>
              </Reveal>
            );
          })}
        </ul>
        <div className="mt-10 max-w-md">
          <HojeLiturgia tom="dark" />
        </div>
      </section>
    </>
  );
}
