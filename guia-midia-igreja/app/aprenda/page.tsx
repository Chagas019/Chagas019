import type { Metadata } from "next";
import { metas } from "@/lib/content";
import { ListaFiltravel } from "@/components/editorial/ListaFiltravel";
import { IndiceEditorias } from "@/components/editorial/IndiceEditorias";
import { categorias } from "@/data/categorias";
import { RevealLines } from "@/components/ui/Reveal";
import { Ramo, Estrela } from "@/components/art/Organicos";

export const metadata: Metadata = {
  title: "Aprenda",
  description: "Artigos de formação para comunicadores católicos: fotografia mobile, audiovisual, design, redes sociais, PASCOM, evangelização digital e tecnologia.",
  alternates: { canonical: "/aprenda" },
};

export default function AprendaPage() {
  const artigos = metas();
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="wrap pb-12 pt-6 md:pt-10">
          <p className="eyebrow text-muted">01 · Aprenda</p>
          <h1 className="relative mt-2">
            <RevealLines className="display block text-giga" lines={["Aprenda", <span key="2" className="text-sun">fazendo.</span>]} />
            <Estrela className="absolute right-[8%] top-[10%] hidden w-16 animate-spin-slow md:block" color="#e98b55" />
          </h1>
          <p className="mt-6 max-w-2xl font-serif text-lede leading-snug text-cream/85">
            Técnica, sensibilidade e consciência evangelizadora. Escolha uma editoria ou filtre por tema, nível e palavra-chave.
          </p>
        </div>
        <Ramo className="pointer-events-none absolute -right-6 top-6 hidden w-40 rotate-12 opacity-60 lg:block" />
      </section>
      <section className="wrap" aria-label="Editorias">
        <IndiceEditorias contagem={Object.fromEntries(categorias.map((c) => [c.slug, artigos.filter((a) => a.categoria === c.slug).length]))} />
      </section>
      <section className="wrap py-section" aria-labelledby="todos">
        <h2 id="todos" className="display mb-8 text-h2">
          Todos os artigos
        </h2>
        <ListaFiltravel artigos={artigos} mostrarCategorias />
      </section>
    </>
  );
}
