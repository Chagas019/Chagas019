import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { LeadForm } from "@/components/LeadForm";
import Image from "next/image";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Para empresas · Café em quantidade",
  description: "Café 100% arábica torrado por nós para comércios, escritórios, restaurantes e estabelecimentos. Caixa com 10 pacotes de 500 g.",
  alternates: { canonical: "/empresas" },
};

export default function EmpresasPage() {
  return (
    <>
      <PageHero eyebrow="Para empresas" title="Café em" outline="quantidade.">
        Para comércios, escritórios, restaurantes, postos e quem serve café todo dia. Torra própria, moagem do seu jeito e atendimento direto.
      </PageHero>
      <section className="py-20 md:py-28">
        <div className="mx-auto grid max-w-[1400px] items-start gap-14 px-5 md:px-8 lg:grid-cols-2">
          <Reveal>
            <div className="relative grid h-[420px] place-items-center rounded-[2rem] bg-torra grain-dark">
              <div className="relative h-80 w-[80%]"><Image src="/img/caixa5-escura.webp" alt="Caixa de café 5 kg Fruto Grão" fill sizes="500px" className="rounded-2xl object-contain" /></div>
              <span className="display absolute bottom-6 left-8 text-6xl text-creme">10 × 500 g</span>
            </div>
            <ul className="mt-8 space-y-3 text-lg">
              {["Caixa com 10 pacotes de 500 g", "Moagem escolhida por você", "Envio para todo o Brasil", "Atendimento direto com a torrefação"].map((t) => (
                <li key={t} className="flex items-center gap-3"><span className="size-2.5 rounded-full bg-brasa" />{t}</li>
              ))}
            </ul>
            <Link href="/produto/caixa-cafe-5kg" className="btn btn-dark mt-8">Ver a caixa de 5 kg</Link>
          </Reveal>
          <Reveal delay={0.1} className="rounded-[2rem] bg-white/70 p-8 ring-1 ring-torra/10 md:p-10">
            <h2 className="display text-5xl">Fale com o comercial</h2>
            <p className="mb-8 mt-2 text-torra/70">Conte o que sua empresa precisa e respondemos pelo WhatsApp.</p>
            <LeadForm
              intro="Olá, Fruto Grão! Quero comprar café para minha empresa."
              submitLabel="Enviar pelo WhatsApp"
              fields={[
                { name: "empresa", label: "Empresa", required: true, autoComplete: "organization" },
                { name: "nome", label: "Seu nome", required: true, autoComplete: "name" },
                { name: "telefone", label: "WhatsApp", type: "tel", required: true, autoComplete: "tel" },
                { name: "cidade", label: "Cidade/UF", required: true, autoComplete: "address-level2" },
                { name: "volume", label: "Volume mensal estimado (kg)" },
                { name: "preparo", label: "Como vocês preparam o café?" },
                { name: "mensagem", label: "Mensagem", textarea: true },
              ]}
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
