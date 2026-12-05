import type { Metadata } from "next";
import { faq } from "@/data/faq";
import { Faq } from "@/components/editorial/Faq";
import { RevealLines, Reveal } from "@/components/ui/Reveal";
import { BotaoLink } from "@/components/ui/Botao";
import { Rosacea, Folha, Estrela } from "@/components/art/Organicos";

export const metadata: Metadata = {
  title: "Sobre o Guia",
  description: "O Guia para Mídia da Igreja é uma publicação digital gratuita de formação para comunicadores católicos. Conheça o projeto, os princípios editoriais e as perguntas frequentes.",
  alternates: { canonical: "/sobre" },
};

const principios = [
  ["Gratuito, sempre.", "Conhecimento que circula livremente fortalece a comunicação de toda a Igreja."],
  ["Fonte antes de opinião.", "Conteúdos pastorais e litúrgicos citam documentos oficiais. Sugestões práticas são sinalizadas como tais."],
  ["Nada inventado.", "Sem depoimentos, números ou downloads fictícios. Quando algo ainda não existe, dizemos."],
  ["Técnica a serviço.", "Câmera, design e redes são meios. O fim é o encontro das pessoas com Cristo e com a comunidade."],
];

export default function SobrePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.pergunta, acceptedAnswer: { "@type": "Answer", text: f.resposta } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative overflow-hidden">
        <div className="wrap grid gap-8 pb-12 pt-6 md:grid-cols-12 md:pt-10">
          <div className="md:col-span-8">
            <p className="eyebrow text-muted">07 · Sobre</p>
            <h1 className="mt-2">
              <RevealLines className="display block text-giga" lines={["Sobre", <span key="n">nós<span className="text-sun">.</span></span>]} />
            </h1>
          </div>
          <div className="relative md:col-span-4">
            <Rosacea className="mx-auto w-48 md:ml-auto md:w-60" />
            <Estrela className="absolute left-4 top-4 w-10" color="#e98b55" />
          </div>
          <Reveal className="md:col-span-7" delay={0.15}>
            <p className="font-serif text-[clamp(1.4rem,2.3vw,2rem)] leading-snug">
              O Guia para Mídia da Igreja é uma publicação digital independente e gratuita, criada para democratizar o conhecimento e ajudar a fortalecer a comunicação da Igreja no Brasil.
            </p>
          </Reveal>
          <Reveal className="text-cream/80 md:col-span-5" delay={0.25}>
            <p>
              Comunicadores de paróquias pequenas e grandes enfrentam o mesmo desafio: encontrar formação organizada, acessível e prática. Aqui reunimos técnica, formação pastoral, criatividade e ferramentas interativas em um só lugar — para quem está começando na PASCOM e para quem já tem estrada.
            </p>
            <p className="mt-4">Imaginamos o Guia como uma revista feita por gente apaixonada por fotografia, design, comunicação e cultura — e que encontrou na evangelização a sua missão.</p>
          </Reveal>
        </div>
      </section>

      <section className="on-paper relative overflow-hidden bg-paper py-section text-paper-ink" aria-labelledby="principios">
        <Folha className="pointer-events-none absolute -right-4 top-10 w-32 rotate-12" />
        <div className="wrap">
          <h2 id="principios" className="display text-h2">
            Princípios editoriais
          </h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-2">
            {principios.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[3.5rem_1fr] gap-4 border-t-[1.5px] border-paper-ink pt-5">
                <span className="display text-4xl text-petrol">{i + 1}</span>
                <div>
                  <p className="display text-[1.8rem] leading-none">{t}</p>
                  <p className="mt-2 text-paper-muted">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap py-section" aria-labelledby="faq">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="faq" className="display text-h2">
              Perguntas frequentes
            </h2>
            <p className="mt-4 text-muted">Dúvidas reais sobre a plataforma e sobre a comunicação na Igreja.</p>
            <BotaoLink href="/pascom-pelo-brasil#enviar" variant="outline" className="mt-8">
              Fale com a gente
            </BotaoLink>
          </div>
          <div className="lg:col-span-8">
            <Faq />
          </div>
        </div>
      </section>
    </>
  );
}
