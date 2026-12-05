import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { LeadForm } from "@/components/LeadForm";
import { mapsUrl, site } from "@/data/site";

export const metadata: Metadata = { title: "Contato", description: "Fale com a Fruto Grão pelo WhatsApp ou visite a loja na BR-116, km 622, em Orizânia-MG.", alternates: { canonical: "/contato" } };

export default function ContatoPage() {
  return (
    <>
      <PageHero eyebrow="Contato" title="Bora" outline="prosear." />
      <section className="py-16 md:py-24">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-5 md:px-8 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-8">
            <div>
              <h2 className="eyebrow text-brasa">Loja e torrefação</h2>
              <address className="mt-2 text-lg not-italic">{site.address.street}<br />{site.address.city}-{site.address.state} · CEP {site.address.zip}</address>
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-semibold text-brasa underline underline-offset-4">Ver no mapa</a>
            </div>
            <div>
              <h2 className="eyebrow text-brasa">Horário</h2>
              <p className="mt-2 text-lg">{site.hours.label}</p>
            </div>
            {site.instagram && (
              <div>
                <h2 className="eyebrow text-brasa">Instagram</h2>
                <a href={`https://instagram.com/${site.instagram}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-lg font-semibold">@{site.instagram}</a>
              </div>
            )}
          </div>
          <div className="rounded-[2rem] bg-white/70 p-8 ring-1 ring-torra/10 md:p-10">
            <LeadForm
              intro="Olá, Fruto Grão! Vim pelo site."
              submitLabel="Enviar pelo WhatsApp"
              fields={[
                { name: "nome", label: "Nome", required: true, autoComplete: "name" },
                { name: "telefone", label: "WhatsApp", type: "tel", autoComplete: "tel" },
                { name: "mensagem", label: "Mensagem", textarea: true, required: true },
              ]}
            />
          </div>
        </div>
      </section>
    </>
  );
}
