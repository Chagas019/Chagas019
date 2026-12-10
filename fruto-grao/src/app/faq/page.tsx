import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { JsonLd } from "@/components/JsonLd";
import { faq } from "@/data/faq";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Dúvidas frequentes", description: "Moagem, frete, envio, pagamento e compra em quantidade: as dúvidas mais comuns sobre a Fruto Grão.", alternates: { canonical: "/faq" } };

export default function FaqPage() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  return (
    <>
      <PageHero eyebrow="Dúvidas" title="Pergunta" outline="de estrada." />
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-3xl px-5 md:px-8">
          <div className="divide-y divide-torra/10 border-y border-torra/10">
            {faq.map((f) => (
              <details key={f.q} className="group py-2">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-xl font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-torra text-creme transition-transform duration-300 group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="pb-6 pr-14 text-lg leading-relaxed text-torra/75">{f.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-14 rounded-[2rem] bg-torra p-8 text-creme md:p-10">
            <h2 className="display text-4xl md:text-5xl">Ficou alguma dúvida?</h2>
            <p className="mt-2 text-creme/70">Fala com a gente. Resposta direta, sem robô.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={whatsappLink("Olá, Fruto Grão! Tenho uma dúvida:")} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Falar pelo WhatsApp</a>
              <Link href="/contato" className="btn btn-ghost hover:!border-creme hover:!bg-creme hover:!text-torra">Outros contatos</Link>
            </div>
          </div>
        </div>
      </section>
      <JsonLd data={ld} />
    </>
  );
}
