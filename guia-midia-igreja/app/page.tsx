import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categorias } from "@/data/categorias";
import { ferramentasLab } from "@/data/laboratorio";
import { ferramentas } from "@/data/ferramentas";
import { biblioteca } from "@/data/biblioteca";
import { metas } from "@/lib/content";
import { CenaCapa } from "@/components/art/CenaCapa";
import { Estrela, Folha, Ramo, Rosacea, Fita, Flor } from "@/components/art/Organicos";
import { Reveal, RevealLines, ImageReveal } from "@/components/ui/Reveal";
import { Marquee } from "@/components/ui/Marquee";
import { BotaoLink } from "@/components/ui/Botao";
import { CabecalhoSecao } from "@/components/ui/Cabecalho";
import { ArtigoCard } from "@/components/editorial/ArtigoCard";
import { IndiceEditorias } from "@/components/editorial/IndiceEditorias";
import { HojeLiturgia } from "@/components/lab/HojeLiturgia";
import { RegioesBrasil } from "@/components/editorial/RegioesBrasil";

export default function Home() {
  const artigos = metas();
  const destaques = artigos.filter((a) => a.destaque);
  const [capa, ...outrosDestaques] = destaques;
  const recentes = artigos.slice(0, 6);
  const docs = biblioteca.filter((b) => b.tipo === "Documento oficial").slice(0, 4);

  return (
    <>
      {/* ============ CAPA ============ */}
      <section className="relative overflow-hidden pb-10" aria-labelledby="capa-titulo">
        <div className="wrap">
          <div className="flex items-center justify-between pt-4 md:pt-2">
            <p className="eyebrow text-muted">Edição nº 01 · Dezembro de 2026</p>
            <p className="eyebrow hidden text-muted sm:block">Formação gratuita · Brasil</p>
          </div>

          <div className="mt-2 grid items-end gap-6 lg:grid-cols-12">
            <h1 id="capa-titulo" className="relative lg:col-span-7">
              <span className="sr-only">Guia para Mídia da Igreja</span>
              <RevealLines
                className="display block text-[clamp(6rem,40vw,27rem)] leading-[0.76] tracking-[-0.05em] text-cream lg:text-[clamp(6rem,25vw,27rem)]"
                lines={[
                  <span key="g" aria-hidden className="relative inline-block pr-[0.08em]">
                    Guia<span className="text-sun">.</span>
                    <Estrela className="absolute -top-[0.02em] right-[0.06em] w-[0.22em] animate-spin-slow" />
                  </span>,
                ]}
              />
            </h1>
            <Reveal className="lg:col-span-5 lg:pb-[2.2vw]" delay={0.2}>
              <p className="display text-[clamp(2.2rem,4.6vw,4.4rem)] leading-[0.9]">
                para mídia <span className="font-serif font-normal italic tracking-[-0.02em]">da</span> Igreja
              </p>
              <nav aria-label="Editorias" className="mt-6 flex flex-wrap gap-2">
                {categorias.map((c) => (
                  <Link key={c.slug} href={`/aprenda/${c.slug}`} className="tag border-petrol-2 bg-petrol/25 text-cream hover:-translate-y-0.5 hover:bg-petrol">
                    {c.nome}
                  </Link>
                ))}
                <Link href="/busca" className="tag border-petrol-2 bg-petrol text-cream hover:bg-petrol-2" aria-label="Buscar todos os temas">
                  •••
                </Link>
              </nav>
            </Reveal>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-12">
            <Reveal className="md:col-span-7 lg:col-span-6" delay={0.3}>
              <p className="max-w-xl font-serif text-lede leading-snug text-cream/85">
                Uma publicação independente de fotografia, audiovisual, design e cultura digital que encontrou na comunicação católica a sua missão. Gratuita, para comunicadores de todo o Brasil.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <BotaoLink href="/aprenda">Explore o Guia</BotaoLink>
                <BotaoLink href="/laboratorio" variant="outline">
                  Descubra as ferramentas
                </BotaoLink>
              </div>
            </Reveal>
            <Reveal className="md:col-span-5 lg:col-span-4 lg:col-start-9" delay={0.4}>
              <ol className="eyebrow space-y-2 border-l border-cream/20 pl-4 text-muted">
                {["Descobrir conteúdos", "Aprender técnicas", "Experimentar ferramentas", "Encontrar materiais", "Aplicar na comunidade"].map((t, i) => (
                  <li key={t}>
                    <span className="text-sun">{String(i + 1).padStart(2, "0")}</span> {t}
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </div>

        <ImageReveal className="wrap relative mt-8 md:mt-2" color="#171b0f">
          <CenaCapa className="mx-auto w-full max-w-[86rem]" />
        </ImageReveal>
      </section>

      <Marquee className="display border-y border-cream/10 bg-olive py-4 text-[clamp(1.6rem,3.4vw,2.8rem)] text-cream/90" items={categorias.flatMap((c) => c.subtemas.slice(0, 3))} />

      {/* ============ NESTA EDIÇÃO ============ */}
      <section className="wrap py-section" aria-labelledby="edicao">
        <CabecalhoSecao numero="01" rubrica="Nesta edição" titulo={<span id="edicao">Para ler com calma</span>}>
          Artigos aprofundados, escritos para quem serve na comunicação da Igreja — do primeiro dia na PASCOM ao trabalho experiente.
        </CabecalhoSecao>
        <div className="mt-14 grid gap-x-8 gap-y-14 lg:grid-cols-12">
          {capa && (
            <Reveal className="lg:col-span-7">
              <ArtigoCard a={capa} variante="grande" />
            </Reveal>
          )}
          <div className="grid gap-12 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {outrosDestaques.slice(0, 2).map((a, i) => (
              <Reveal key={a.slug} delay={0.1 * (i + 1)}>
                <ArtigoCard a={a} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ EDITORIAS ============ */}
      <section className="relative overflow-hidden border-t border-cream/10 py-section" aria-labelledby="editorias">
        <Ramo className="pointer-events-none absolute -left-10 top-10 hidden w-44 opacity-70 lg:block" />
        <div className="wrap">
          <CabecalhoSecao numero="02" rubrica="Editorias" titulo={<span id="editorias">Sete caminhos para aprender</span>}>
            Cada editoria tem a sua capa, os seus temas e os seus filtros. Passe o cursor — ou toque — para conhecer.
          </CabecalhoSecao>
          <IndiceEditorias contagem={Object.fromEntries(categorias.map((c) => [c.slug, artigos.filter((a) => a.categoria === c.slug).length]))} />
        </div>
      </section>

      {/* ============ LABORATÓRIO (superfície clara) ============ */}
      <section className="on-paper relative overflow-hidden bg-paper py-section text-paper-ink" aria-labelledby="lab">
        <Rosacea className="pointer-events-none absolute -bottom-40 -left-32 w-[22rem] opacity-90 md:w-[26rem]" />
        <div className="wrap relative">
          <CabecalhoSecao tom="paper" numero="03" rubrica="Laboratório do comunicador" titulo={<span id="lab">Ferramentas que funcionam</span>}>
            Nada de demonstração: configure a câmera, consulte o calendário litúrgico, marque checklists e planeje o mês. Tudo fica salvo no seu aparelho.
          </CabecalhoSecao>
          <div className="mt-14 grid gap-6 lg:grid-cols-12">
            <ul className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border-[1.5px] border-paper-ink bg-paper-ink sm:grid-cols-2 lg:col-span-9 lg:grid-cols-3">
              {ferramentasLab.map((f, i) => {
                const Icone = f.icone;
                return (
                  <li key={f.slug} className="bg-paper">
                    <Reveal delay={i * 0.05} className="h-full">
                      <Link href={`/laboratorio/${f.slug}`} className="group flex h-full flex-col gap-4 p-6 transition-colors hover:bg-paper-ink hover:text-paper">
                        <span className="flex items-center justify-between">
                          <span className="flex size-12 items-center justify-center rounded-full border-[1.5px] border-current" style={{ background: f.cor }}>
                            <Icone className="size-5 text-ink" aria-hidden />
                          </span>
                          <ArrowUpRight className="size-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden />
                        </span>
                        <span className="display text-[1.7rem] leading-[0.95] tracking-[-0.035em]">{f.nome}</span>
                        <span className="text-[0.95rem] leading-snug opacity-80">{f.resumo}</span>
                      </Link>
                    </Reveal>
                  </li>
                );
              })}
            </ul>
            <div className="flex flex-col gap-6 lg:col-span-3">
              <HojeLiturgia />
              <div className="relative flex-1 overflow-hidden rounded-[var(--radius-card)] bg-ink p-6 text-cream">
                <p className="eyebrow text-sun">Laboratório de fotografia</p>
                <p className="mt-3 text-lg leading-snug">ISO, velocidade e balanço de branco para a sua igreja, explicados um a um.</p>
                <BotaoLink href="/laboratorio/camera" className="mt-6" variant="solid">
                  Configurar câmera
                </BotaoLink>
                <Folha className="absolute -bottom-6 -right-6 w-28 rotate-12" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FORMAÇÃO PASCOM ============ */}
      <section className="relative overflow-hidden py-section" aria-labelledby="pascom">
        <div className="wrap grid items-center gap-12 lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <p aria-hidden className="display select-none text-giga leading-[0.8] text-petrol-2">
              Mis
              <br />
              são.
            </p>
            <Flor className="absolute bottom-0 right-[10%] w-12 md:w-16" />
            <Flor className="absolute bottom-0 right-[22%] h-40 w-10 md:h-56" color="#e6c83f" center="#2877a8" />
          </div>
          <Reveal className="lg:col-span-5 lg:col-start-8">
            <p className="eyebrow mb-4 flex items-center gap-3 text-muted">
              <span className="text-sun">04</span>
              <span className="h-px w-8 bg-current opacity-50" /> Formação PASCOM
            </p>
            <h2 id="pascom" className="display text-h2">Comunicação é pastoral.</h2>
            <p className="mt-6 font-serif text-lede leading-snug text-cream/85">
              Do Inter Mirifica ao Diretório de Comunicação da Igreja no Brasil: a história, a identidade, a missão e a espiritualidade de quem comunica na Igreja — com as fontes oficiais ao alcance de um clique.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <BotaoLink href="/pascom">Conheça a PASCOM</BotaoLink>
              <BotaoLink href="/aprenda/pascom" variant="outline">
                Artigos de formação
              </BotaoLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ RECENTES ============ */}
      <section className="wrap pb-section" aria-labelledby="recentes">
        <div className="mb-8 flex items-end justify-between gap-6">
          <h2 id="recentes" className="display text-h3 md:text-h2">Artigos recentes</h2>
          <Link href="/aprenda" className="link-underline shrink-0 pb-1">
            Ver todos →
          </Link>
        </div>
        <div>
          {recentes.map((a) => (
            <ArtigoCard key={a.slug} a={a} variante="linha" />
          ))}
        </div>
      </section>

      {/* ============ FERRAMENTAS GRATUITAS ============ */}
      <section className="border-y border-cream/10 bg-olive py-section" aria-labelledby="gratis">
        <div className="wrap">
          <CabecalhoSecao numero="05" rubrica="Ferramentas gratuitas" titulo={<span id="gratis">O kit sem custo</span>}>
            Aplicativos e programas gratuitos ou de código aberto, com a dica de quem usa na prática.
          </CabecalhoSecao>
        </div>
        <ul className="scrollbar-none mt-12 flex snap-x gap-4 overflow-x-auto px-[var(--spacing-gutter)] pb-4" aria-label="Ferramentas em destaque">
          {ferramentas.slice(0, 8).map((f) => (
            <li key={f.nome} className="w-[17rem] shrink-0 snap-start">
              <Link href={`/ferramentas?tipo=${encodeURIComponent(f.tipo)}`} className="group flex h-full flex-col rounded-[var(--radius-card)] border border-cream/15 bg-ink p-5 transition-colors hover:border-sun">
                <span className="eyebrow text-muted">{f.tipo}</span>
                <span className="display mt-6 text-[2rem] tracking-[-0.04em] group-hover:text-sun">{f.nome}</span>
                <span className="mt-2 text-sm leading-snug text-muted">{f.paraQue}</span>
                <span className="eyebrow mt-auto pt-6 text-sun">{f.custo}</span>
              </Link>
            </li>
          ))}
          <li className="flex w-[14rem] shrink-0 snap-start items-center">
            <BotaoLink href="/ferramentas" variant="outline">
              Ver todas
            </BotaoLink>
          </li>
        </ul>
      </section>

      {/* ============ BIBLIOTECA ============ */}
      <section className="wrap py-section" aria-labelledby="biblioteca">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow mb-4 flex items-center gap-3 text-muted">
              <span className="text-sun">06</span>
              <span className="h-px w-8 bg-current opacity-50" /> Biblioteca
            </p>
            <h2 id="biblioteca" className="display text-h2">Documentos, guias e modelos.</h2>
            <p className="mt-6 max-w-md text-muted">
              Os documentos da Igreja sobre comunicação com link para a fonte oficial, e materiais práticos do Guia. Quando um material ainda está em preparação, dizemos isso com clareza.
            </p>
            <BotaoLink href="/biblioteca" className="mt-8">
              Abrir a biblioteca
            </BotaoLink>
          </div>
          <ol className="relative border-l border-cream/15 lg:col-span-6 lg:col-start-7">
            {docs.map((d, i) => (
              <Reveal as="li" key={d.id} delay={i * 0.06} className="relative pb-8 pl-8 last:pb-0">
                <span className="absolute -left-[7px] top-1.5 size-3 rounded-full bg-sun" aria-hidden />
                <p className="eyebrow text-sun">{d.ano}</p>
                <Link href={`/biblioteca#${d.id}`} className="mt-1 block text-xl font-medium leading-snug hover:text-sun">
                  {d.titulo}
                </Link>
                <p className="mt-1 text-sm text-muted">{d.autor}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ============ PASCOM PELO BRASIL ============ */}
      <section className="relative overflow-hidden border-t border-cream/10 py-section" aria-labelledby="brasil">
        <div className="wrap grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow mb-4 flex items-center gap-3 text-muted">
              <span className="text-sun">07</span>
              <span className="h-px w-8 bg-current opacity-50" /> PASCOM pelo Brasil
            </p>
            <h2 id="brasil" className="display text-h2">Do Oiapoque ao Chuí, uma mesma missão.</h2>
            <p className="mt-6 font-serif text-lede leading-snug text-cream/85">
              Um espaço para histórias, entrevistas e boas práticas de paróquias, dioceses e comunidades. As primeiras histórias estão sendo recebidas agora — a da sua equipe pode ser uma delas.
            </p>
            <BotaoLink href="/pascom-pelo-brasil#enviar" className="mt-8">
              Contar a nossa história
            </BotaoLink>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <RegioesBrasil />
          </div>
        </div>
      </section>

      {/* ============ CHAMADA FINAL ============ */}
      <section className="relative overflow-hidden bg-sun py-section text-ink" aria-labelledby="final">
        <Fita className="pointer-events-none absolute -left-10 top-6 w-72 opacity-90" color="#e98b55" />
        <div className="wrap relative text-center">
          <h2 id="final" className="display mx-auto max-w-5xl text-giga">
            Aprenda. Experimente. Sirva.
          </h2>
          <p className="mx-auto mt-6 max-w-xl font-serif text-lede">O conhecimento é gratuito. O que você fizer com ele, na sua comunidade, é a parte mais bonita.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <BotaoLink href="/aprenda" variant="paper">
              Explore o Guia
            </BotaoLink>
            <BotaoLink href="/laboratorio" variant="paper" className="!bg-transparent border-[1.5px] border-ink !text-ink hover:!bg-ink hover:!text-cream">
              Descubra as ferramentas
            </BotaoLink>
          </div>
        </div>
      </section>
    </>
  );
}
