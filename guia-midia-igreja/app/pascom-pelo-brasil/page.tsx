import type { Metadata } from "next";
import { RevealLines, Reveal } from "@/components/ui/Reveal";
import { RegioesBrasil } from "@/components/editorial/RegioesBrasil";
import { HistoriasBrasil } from "@/components/editorial/HistoriasBrasil";
import { FormContribuicao } from "@/components/editorial/FormContribuicao";
import { Estrela, Ramo } from "@/components/art/Organicos";

export const metadata: Metadata = {
  title: "PASCOM pelo Brasil",
  description: "Histórias, entrevistas, projetos e boas práticas de comunicação de paróquias, dioceses e comunidades de todo o Brasil. Envie a história da sua equipe.",
  alternates: { canonical: "/pascom-pelo-brasil" },
};

const formatos = [
  ["Histórias", "Como a equipe nasceu, cresceu e o que mudou na comunidade."],
  ["Entrevistas", "Conversas com comunicadores, padres e coordenadores."],
  ["Projetos", "Campanhas, coberturas, podcasts, rádios comunitárias."],
  ["Experiências", "O que deu certo — e o que vocês fariam diferente."],
  ["Fotografias", "Ensaios visuais da vida da comunidade, com autorização."],
  ["Boas práticas", "Processos simples que outras equipes podem copiar."],
];

export default function BrasilPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="wrap grid gap-10 pb-12 pt-6 md:grid-cols-12 md:pt-10">
          <div className="md:col-span-7">
            <p className="eyebrow text-muted">06 · PASCOM pelo Brasil</p>
            <h1 className="mt-2">
              <RevealLines className="display block text-giga" lines={["Do Oiapoque", <span key="2" className="text-ember">ao Chuí.</span>]} />
            </h1>
            <p className="mt-6 max-w-xl font-serif text-lede leading-snug text-cream/85">
              Um espaço editorial para mostrar como paróquias, dioceses e comunidades comunicam a fé em cada canto do país — com histórias reais, contadas por quem faz.
            </p>
          </div>
          <Reveal className="relative md:col-span-5" delay={0.2}>
            <RegioesBrasil />
            <Estrela className="absolute right-4 top-0 w-10 animate-spin-slow" />
          </Reveal>
        </div>
      </section>

      <section className="wrap pb-section" aria-labelledby="historias">
        <h2 id="historias" className="display mb-8 text-h2">
          Histórias publicadas
        </h2>
        <HistoriasBrasil />
      </section>

      <section className="border-y border-cream/10 bg-olive py-section" aria-labelledby="o-que">
        <div className="wrap">
          <h2 id="o-que" className="display max-w-3xl text-h2">
            O que publicamos
          </h2>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-cream/12 bg-cream/12 sm:grid-cols-2 lg:grid-cols-3">
            {formatos.map(([t, d], i) => (
              <li key={t} className="bg-ink p-6">
                <span className="eyebrow text-sun">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display mt-5 text-3xl">{t}</h3>
                <p className="mt-2 text-muted">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="enviar" className="relative scroll-mt-20 overflow-hidden py-section" aria-labelledby="enviar-titulo">
        <Ramo className="pointer-events-none absolute -left-10 top-10 hidden w-36 opacity-70 lg:block" />
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="enviar-titulo" className="display text-h2">
              Conte a história da sua equipe.
            </h2>
            <ol className="mt-8 space-y-5">
              {["Você envia o relato pelo formulário.", "A equipe editorial lê e, se precisar, entra em contato.", "Combinamos texto, fotos e autorizações.", "A história é publicada com os créditos da equipe."].map((t, i) => (
                <li key={t} className="grid grid-cols-[2rem_1fr] gap-3">
                  <span className="display text-2xl text-sun">{i + 1}</span>
                  <span className="text-cream/85">{t}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="lg:col-span-8">
            <FormContribuicao />
          </div>
        </div>
      </section>
    </>
  );
}
