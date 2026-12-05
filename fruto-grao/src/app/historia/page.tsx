import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import Image from "next/image";
import { PhotoSlot } from "@/components/PhotoSlot";
import { Reveal, CurtainReveal } from "@/components/Reveal";
import { Marquee } from "@/components/Marquee";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Nossa história e a torrefação",
  description: "A Fruto Grão nasceu em Orizânia, nas Matas de Minas, na beira da BR-116. Conheça a história, o Abraão e o caminho do grão até a sua xícara.",
  alternates: { canonical: "/historia" },
};

const steps = [
  { n: "01", t: "Origem", d: "Grãos 100% arábica de Orizânia e região, nas Matas de Minas." },
  { n: "02", t: "Torra", d: "Torramos em pequenos lotes, na nossa torrefação na BR-116." },
  { n: "03", t: "Pedido", d: "Você escolhe o perfil, a moagem e a quantidade." },
  { n: "04", t: "Moagem", d: "Moemos depois do seu pedido, na medida do seu preparo." },
  { n: "05", t: "Estrada", d: "O pacote sai de Orizânia para qualquer lugar do Brasil." },
];

export default function HistoriaPage() {
  return (
    <>
      <PageHero eyebrow="Nossa história" title="Origem," outline="estrada e torra.">
        Uma marca mineira de café que mistura a tradição da torra artesanal com a energia de quem vive na estrada.
      </PageHero>

      <section className="py-24 md:py-32">
        <div className="mx-auto grid max-w-[1400px] items-center gap-14 px-5 md:px-8 lg:grid-cols-2">
          <CurtainReveal>
            <PhotoSlot label="Foto real: Abraão, fundador da Fruto Grão" ratio="aspect-[4/5]" dark />
          </CurtainReveal>
          <div>
            <Reveal>
              <p className="eyebrow text-brasa">Quem está por trás</p>
              <h2 className="display mt-3 text-6xl md:text-7xl">O Abraão e o km 622</h2>
            </Reveal>
            <Reveal delay={0.1} className="mt-8 space-y-5 text-lg leading-relaxed text-torra/80">
              <p>A Fruto Grão nasceu em {site.origin.city}, {site.origin.region}, pelas mãos do Abraão. A ideia era simples: torrar o café da nossa terra do jeito certo e entregar fresco para quem gosta de café de verdade.</p>
              <p>A loja fica na beira da BR-116, no km 622. Por ali passam caminhoneiros, viajantes, famílias e gente da região. Foi nessa estrada que a Fruto Grão ganhou personalidade: café forte, atendimento direto e nada de frescura.</p>
              <p>{site.yearsLabel}. A torra continua sendo nossa, o café continua sendo 100% arábica e a moagem continua acontecendo só depois do seu pedido.</p>
            </Reveal>
          </div>
        </div>
      </section>

      <Marquee className="bg-torra text-creme" items={["Combustível mineiro", "Café capa de revista", "Café puro", "Muito mais que café"]} />

      <section className="paper py-24 md:py-32" aria-labelledby="torrefacao">
        <div className="mx-auto max-w-[1400px] px-5 md:px-8">
          <Reveal className="max-w-3xl">
            <p className="eyebrow text-brasa">A torrefação</p>
            <h2 id="torrefacao" className="display mt-3 text-6xl md:text-8xl">Do pé à xícara, sem atalho.</h2>
          </Reveal>
          <ol className="relative mt-16 grid gap-6 md:grid-cols-5">
            <div className="road-line absolute left-0 right-0 top-7 hidden h-1 md:block" aria-hidden="true" />
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08}>
                <li className="relative">
                  <span className="relative z-10 grid size-14 place-items-center rounded-full bg-torra font-mono text-creme ring-8 ring-kraft">{s.n}</span>
                  <h3 className="display mt-5 text-4xl">{s.t}</h3>
                  <p className="mt-2 text-torra/75">{s.d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
          <div className="mt-16 grid gap-5 md:grid-cols-3">
            <figure className="relative overflow-hidden rounded-2xl aspect-[4/3] "><Image src="/img/hotrod-car-portrait-1200.webp" alt="Hot rod com o selo da Fruto Grão" fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" /></figure>
            <figure className="relative overflow-hidden rounded-2xl aspect-[4/3] bg-white"><Image src="/img/caixa5-mista.webp" alt="Caixa com pacotes de café Fruto Grão" fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" /></figure>
            <figure className="relative overflow-hidden rounded-2xl aspect-[4/3] "><Image src="/img/loja-orizania-1200.webp" alt="Loja da Fruto Grão na BR-116, em Orizânia" fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" /></figure>
          </div>
          <div className="mt-14 flex flex-wrap gap-3">
            <Link href="/loja" className="btn btn-primary">Comprar meu café</Link>
            <Link href="/loja-fisica" className="btn btn-ghost">Visitar nossa loja</Link>
          </div>
        </div>
      </section>
    </>
  );
}
