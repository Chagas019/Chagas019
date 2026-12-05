import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { RoadMap } from "@/components/RoadMap";
import Image from "next/image";
import { Reveal } from "@/components/Reveal";
import { mapsUrl, site, wazeUrl } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Loja física na BR-116, km 622 · Orizânia-MG",
  description: "Loja e torrefação da Fruto Grão na Rodovia BR-116, km 622, em Orizânia-MG. Café na hora, pacotes frescos e rota pelo Google Maps ou Waze.",
  alternates: { canonical: "/loja-fisica" },
};

export default function LojaFisicaPage() {
  return (
    <>
      <PageHero eyebrow={`${site.address.road} · km ${site.address.km}`} title="Pode" outline="encostar.">
        Nossa loja e torrefação ficam na beira da BR-116, em Orizânia-MG. Parada obrigatória pra quem pega estrada.
      </PageHero>
      <section className="bg-asfalto py-20 text-creme grain-dark md:py-28">
        <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-5 md:px-8 lg:grid-cols-2">
          <Reveal><RoadMap className="w-full" /></Reveal>
          <Reveal delay={0.1}>
            <dl className="grid gap-8 sm:grid-cols-2">
              <div>
                <dt className="eyebrow text-faixa">Endereço</dt>
                <dd className="mt-2 text-lg">{site.address.street}<br />{site.address.city}-{site.address.state}<br />CEP {site.address.zip}</dd>
              </div>
              <div>
                <dt className="eyebrow text-faixa">Horário</dt>
                <dd className="mt-2 text-lg">{site.hours.label}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="eyebrow text-faixa">O que tem lá</dt>
                <dd className="mt-2 text-lg text-creme/80">Todos os nossos cafés, moídos na hora, kits, acessórios e produtos da marca.</dd>
              </div>
            </dl>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Abrir no Google Maps</a>
              <a href={wazeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-light">Abrir no Waze</a>
              <a href={whatsappLink("Olá! Estou passando pela BR-116 e quero saber se a loja está aberta.")} target="_blank" rel="noopener noreferrer" className="btn btn-ghost hover:!border-creme hover:!bg-creme hover:!text-torra">Falar pelo WhatsApp</a>
            </div>
          </Reveal>
        </div>
      </section>
      <section className="py-20">
        <div className="mx-auto grid max-w-[1400px] gap-5 px-5 md:grid-cols-3 md:px-8">
          <figure className="relative overflow-hidden rounded-2xl aspect-[3/4] "><Image src="/img/loja-orizania-1200.webp" alt="Interior da loja da Fruto Grão em Orizânia" fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" /></figure>
          <figure className="relative overflow-hidden rounded-2xl aspect-[3/4] md:mt-16"><Image src="/img/hotrod-car-portrait-1200.webp" alt="Hot rod com o selo da Fruto Grão" fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" /></figure>
          <figure className="relative overflow-hidden rounded-2xl aspect-[3/4] bg-white"><Image src="/img/pack-torra-escura.webp" alt="Pacote de café Torra Escura" fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" /></figure>
        </div>
      </section>
    </>
  );
}
