import type { Metadata } from "next";
import Link from "next/link";
import { artigosDaCategoria } from "@/lib/content";
import { biblioteca } from "@/data/biblioteca";
import { ArtigoCard } from "@/components/editorial/ArtigoCard";
import { Destaque } from "@/components/editorial/Destaque";
import { Reveal, RevealLines } from "@/components/ui/Reveal";
import { BotaoLink } from "@/components/ui/Botao";
import { Rosacea, Ramo, Flor } from "@/components/art/Organicos";

export const metadata: Metadata = {
  title: "PASCOM — Pastoral da Comunicação",
  description: "História, identidade, missão, frentes de trabalho, documentos e espiritualidade da Pastoral da Comunicação, com fontes oficiais.",
  alternates: { canonical: "/pascom" },
};

const linha = [
  { ano: "1963", t: "Inter Mirifica", d: "O Concílio Vaticano II aprova, em 4 de dezembro, o decreto sobre os meios de comunicação social e pede um dia anual dedicado ao tema.", id: "inter-mirifica" },
  { ano: "1967", t: "1º Dia Mundial das Comunicações Sociais", d: "Começa a tradição da mensagem anual do Papa para esse dia.", id: "mensagens-dmcs" },
  { ano: "1971", t: "Communio et Progressio", d: "Instrução pastoral que aplica o decreto conciliar e apresenta Cristo como o “perfeito comunicador”.", id: "communio-et-progressio" },
  { ano: "1992", t: "Aetatis Novae", d: "Recomenda planos pastorais de comunicação em dioceses e conferências episcopais.", id: "aetatis-novae" },
  { ano: "2000–2005", t: "Ética, Internet e O Rápido Desenvolvimento", d: "Documentos sobre ética, a chegada da internet e a última carta de João Paulo II aos comunicadores.", id: "etica-comunicacoes" },
  { ano: "2014", t: "Diretório de Comunicação da Igreja no Brasil", d: "Documentos da CNBB 99: a referência brasileira para a comunicação e para a Pastoral da Comunicação.", id: "diretorio-comunicacao" },
  { ano: "2023", t: "Rumo à presença plena", d: "Reflexão pastoral do Dicastério para a Comunicação sobre a presença cristã nas redes sociais.", id: "rumo-presenca-plena" },
];

const frentes = [
  { n: "Comunicação interna", d: "Avisos, murais, folhetos e a comunicação entre pastorais, secretaria e conselho." },
  { n: "Comunicação externa", d: "Redes sociais, site, imprensa local e o diálogo com quem ainda não está na comunidade." },
  { n: "Registro e memória", d: "Fotografia, vídeo e um arquivo organizado da vida da paróquia." },
  { n: "Formação", d: "Capacitação técnica da equipe e formação crítica da comunidade para o uso das mídias." },
  { n: "Articulação", d: "Participação na PASCOM diocesana e regional; troca de experiências com outras equipes." },
];

export default function PascomPage() {
  const artigos = artigosDaCategoria("pascom");
  const docs = biblioteca.filter((b) => b.tipo === "Documento oficial");
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="wrap grid gap-8 pb-10 pt-6 md:grid-cols-12 md:pt-10">
          <div className="md:col-span-9">
            <p className="eyebrow text-muted">02 · PASCOM</p>
            <h1 className="mt-2">
              <span className="sr-only">PASCOM — Pastoral da Comunicação</span>
              <RevealLines className="display block text-mega leading-[0.78] text-petrol-2" lines={[<span key="m" aria-hidden>Missão.</span>]} />
            </h1>
            <p className="display mt-4 text-[clamp(1.6rem,3vw,2.6rem)] leading-none">Pastoral da Comunicação</p>
          </div>
          <div className="relative hidden md:col-span-3 md:block">
            <Rosacea className="ml-auto w-56 animate-spin-slow" />
          </div>
          <Reveal className="md:col-span-7" delay={0.2}>
            <p className="font-serif text-lede leading-snug text-cream/85">
              A PASCOM não é o “setor de mídia” da paróquia. É uma pastoral: um jeito de a Igreja cuidar das pessoas e anunciar o Evangelho por meio da comunicação. Antes da técnica, vem a escuta; antes do alcance, o encontro.
            </p>
          </Reveal>
        </div>
      </section>

      <nav aria-label="Nesta página" className="wrap pb-12">
        <ul className="flex flex-wrap gap-2">
          {[
            ["historia", "História"],
            ["identidade", "Identidade"],
            ["missao", "Missão"],
            ["frentes", "Frentes de trabalho"],
            ["documentos", "Documentos"],
            ["espiritualidade", "Espiritualidade"],
          ].map(([id, l]) => (
            <li key={id}>
              <a href={`#${id}`} className="tag border-petrol-2 bg-petrol/25 hover:bg-petrol">
                {l}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* História */}
      <section id="historia" className="scroll-mt-24 border-t border-cream/10 py-section">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-sun">História</p>
            <h2 className="display mt-3 text-h2">Uma reflexão que nasce no Concílio.</h2>
            <Destaque tipo="oficial">
              Datas e títulos conforme os documentos publicados pela Santa Sé e pela CNBB. Cada marco tem link para a fonte na Biblioteca.
            </Destaque>
          </div>
          <ol className="relative lg:col-span-7 lg:col-start-6">
            <span aria-hidden className="absolute bottom-2 left-[4.5rem] top-2 w-px bg-cream/15 md:left-[6.5rem]" />
            {linha.map((l, i) => (
              <Reveal as="li" key={l.ano} delay={i * 0.04} className="relative grid grid-cols-[4rem_1fr] gap-6 pb-10 md:grid-cols-[6rem_1fr]">
                <span className="display pt-0.5 text-right text-xl text-sun md:text-2xl">{l.ano}</span>
                <div className="relative pl-6">
                  <span aria-hidden className="absolute -left-[5px] top-2.5 size-2.5 rounded-full bg-sun" />
                  <Link href={`/biblioteca#${l.id}`} className="text-xl font-semibold hover:text-sun">
                    {l.t}
                  </Link>
                  <p className="mt-1 text-muted">{l.d}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Identidade + Missão (superfície clara) */}
      <section className="on-paper relative overflow-hidden bg-paper py-section text-paper-ink">
        <Ramo className="pointer-events-none absolute -right-8 bottom-0 w-36 opacity-90" />
        <div className="wrap grid gap-16 lg:grid-cols-2">
          <div id="identidade" className="scroll-mt-24">
            <p className="eyebrow text-petrol">Identidade</p>
            <h2 className="display mt-3 text-h2">Comunicar é criar comunhão.</h2>
            <ol className="mt-8 space-y-6">
              {[
                ["A comunicação é dimensão de toda a Igreja.", "Não um setor isolado: a PASCOM serve às outras pastorais e ajuda a comunidade a se comunicar por dentro e com a sociedade."],
                ["O comunicador é agente de pastoral.", "A vida de fé, a participação na comunidade e o compromisso com as pessoas vêm antes da técnica."],
                ["O objetivo é o encontro.", "Não a audiência: que as pessoas se sintam parte, informadas, acolhidas e chamadas ao seguimento de Jesus."],
              ].map(([t, d], i) => (
                <li key={t} className="grid grid-cols-[2.5rem_1fr] gap-3">
                  <span className="display text-3xl text-petrol">{i + 1}</span>
                  <p>
                    <strong className="font-semibold">{t}</strong> <span className="text-paper-muted">{d}</span>
                  </p>
                </li>
              ))}
            </ol>
          </div>
          <div id="missao" className="scroll-mt-24">
            <p className="eyebrow text-petrol">Missão</p>
            <h2 className="display mt-3 text-h2">Servir, formar, anunciar.</h2>
            <p className="mt-8 font-serif text-xl leading-snug">
              A PASCOM existe para que a comunidade se comunique bem — com verdade, beleza e caridade — e para que a Boa Notícia chegue a quem está perto e a quem está longe.
            </p>
            <p className="mt-4 text-paper-muted">
              A orientação completa sobre a organização e as tarefas da Pastoral da Comunicação no Brasil está no <strong className="text-paper-ink">Diretório de Comunicação da Igreja no Brasil</strong> (Documentos da CNBB 99). Leia com a sua equipe e procure a coordenação de PASCOM da sua diocese.
            </p>
          </div>
        </div>
      </section>

      {/* Frentes */}
      <section id="frentes" className="scroll-mt-24 py-section">
        <div className="wrap">
          <p className="eyebrow text-sun">Frentes de trabalho</p>
          <h2 className="display mt-3 max-w-3xl text-h2">Como o trabalho costuma se organizar na paróquia.</h2>
          <div className="mt-6 max-w-3xl">
            <Destaque>Esta divisão é uma sugestão prática do Guia para organizar a equipe. Adapte-a ao que o Diretório e a sua diocese orientam.</Destaque>
          </div>
          <ul className="mt-6 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-cream/12 bg-cream/12 md:grid-cols-2 lg:grid-cols-5">
            {frentes.map((f, i) => (
              <li key={f.n} className="bg-ink p-6">
                <span className="eyebrow text-sun">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display mt-6 text-[1.7rem] leading-[0.95]">{f.n}</h3>
                <p className="mt-3 text-sm text-muted">{f.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Documentos */}
      <section id="documentos" className="scroll-mt-24 border-t border-cream/10 bg-olive py-section">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-sun">Documentos</p>
            <h2 className="display mt-3 text-h2">Leia na fonte.</h2>
            <BotaoLink href="/biblioteca" className="mt-8">
              Ver todos na Biblioteca
            </BotaoLink>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
            {docs.map((d) => (
              <li key={d.id}>
                <Link href={`/biblioteca#${d.id}`} className="block h-full rounded-xl border border-cream/12 bg-ink p-5 transition-colors hover:border-sun">
                  <span className="eyebrow text-sun">{d.ano ?? "Anual"}</span>
                  <span className="mt-2 block font-semibold leading-snug">{d.titulo}</span>
                  <span className="mt-1 block text-sm text-muted">{d.autor}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Espiritualidade */}
      <section id="espiritualidade" className="relative scroll-mt-24 overflow-hidden py-section">
        <Flor className="pointer-events-none absolute bottom-0 left-[6%] hidden h-64 w-14 md:block" />
        <Flor className="pointer-events-none absolute bottom-0 left-[10%] hidden h-48 w-10 md:block" color="#e6c83f" center="#2877a8" />
        <div className="wrap max-w-4xl text-center">
          <p className="eyebrow text-sun">Espiritualidade</p>
          <blockquote className="mt-6">
            <p className="display text-[clamp(2.2rem,5vw,4.4rem)] leading-[0.95]">Cristo, o perfeito comunicador.</p>
            <footer className="eyebrow mt-4 text-muted">Communio et Progressio, n. 11</footer>
          </blockquote>
          <p className="mx-auto mt-8 max-w-2xl font-serif text-lede leading-snug text-cream/85">
            Ele se fez próximo, falou a língua do povo, contou parábolas a partir da vida e comunicou, sobretudo, com a própria entrega. Daí nascem as atitudes do comunicador: escutar antes de falar, dizer a verdade com caridade e pôr o talento a serviço.
          </p>
          <ul className="mx-auto mt-10 grid max-w-3xl gap-3 text-left sm:grid-cols-3">
            {["Rezar com a equipe antes das coberturas e reuniões.", "Ler juntos, todo ano, a mensagem do Papa para o Dia Mundial das Comunicações Sociais.", "Avaliar o trabalho pelo bem que fez às pessoas, não só pelo alcance."].map((t) => (
              <li key={t} className="rounded-xl border border-cream/12 p-4 text-sm">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {artigos.length > 0 && (
        <section className="wrap pb-section" aria-labelledby="formacao">
          <h2 id="formacao" className="display mb-10 text-h2">
            Artigos de formação
          </h2>
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {artigos.map((a) => (
              <ArtigoCard key={a.slug} a={a} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
