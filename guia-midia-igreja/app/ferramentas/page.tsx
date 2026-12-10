import type { Metadata } from "next";
import { FerramentasLista } from "@/components/editorial/FerramentasLista";
import { RevealLines } from "@/components/ui/Reveal";
import { BotaoLink } from "@/components/ui/Botao";
import { Fita } from "@/components/art/Organicos";

export const metadata: Metadata = {
  title: "Ferramentas gratuitas",
  description: "Curadoria de aplicativos e programas gratuitos ou de código aberto para design, vídeo, áudio, fotografia, organização e transmissões da PASCOM.",
  alternates: { canonical: "/ferramentas" },
};

export default function FerramentasPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="wrap pb-12 pt-6 md:pt-10">
          <p className="eyebrow text-muted">04 · Ferramentas</p>
          <h1 className="mt-2">
            <RevealLines className="display block text-giga" lines={["O kit", <span key="2">sem <span className="text-ember">custo.</span></span>]} />
          </h1>
          <div className="mt-6 grid gap-6 md:grid-cols-12">
            <p className="font-serif text-lede leading-snug text-cream/85 md:col-span-7">
              Aplicativos e programas que uma PASCOM pode usar sem pagar nada — ou com um plano gratuito que dá conta do essencial. Planos e preços mudam: confira sempre no site oficial.
            </p>
            <div className="md:col-span-5 md:text-right">
              <BotaoLink href="/laboratorio" variant="outline">
                Ferramentas do Laboratório
              </BotaoLink>
            </div>
          </div>
        </div>
        <Fita className="pointer-events-none absolute -right-10 top-10 hidden w-80 rotate-12 opacity-80 md:block" color="#2877a8" />
      </section>
      <section className="wrap pb-section">
        <FerramentasLista />
      </section>
    </>
  );
}
