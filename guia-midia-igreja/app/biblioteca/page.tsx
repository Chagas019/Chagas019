import type { Metadata } from "next";
import { BibliotecaLista } from "@/components/editorial/BibliotecaLista";
import { RevealLines } from "@/components/ui/Reveal";
import { Folha } from "@/components/art/Organicos";

export const metadata: Metadata = {
  title: "Biblioteca",
  description: "Documentos da Igreja sobre comunicação, guias, checklists e modelos para a PASCOM, com links para as fontes oficiais.",
  alternates: { canonical: "/biblioteca" },
};

export default function BibliotecaPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="wrap pb-12 pt-6 md:pt-10">
          <p className="eyebrow text-muted">05 · Biblioteca</p>
          <h1 className="mt-2">
            <RevealLines className="display block text-giga" lines={["Biblio", <span key="t" className="text-rose">teca.</span>]} />
          </h1>
          <p className="mt-6 max-w-2xl font-serif text-lede leading-snug text-cream/85">
            Documentos oficiais da Igreja sobre comunicação, sempre com link para a fonte, e materiais práticos do Guia. O que ainda está sendo produzido aparece como <em>em preparação</em> — sem downloads de mentira.
          </p>
        </div>
        <Folha className="pointer-events-none absolute right-[6%] top-12 hidden w-36 rotate-12 md:block" />
      </section>
      <section className="wrap pb-section">
        <BibliotecaLista />
        <div className="mt-14 rounded-[var(--radius-card)] border border-cream/12 p-6 text-sm text-muted">
          <p className="eyebrow mb-2 text-cream">Para a equipe do Guia — como adicionar arquivos</p>
          <p>
            Coloque o arquivo em <code className="text-cream">public/biblioteca/</code> e cadastre-o em <code className="text-cream">data/biblioteca.ts</code> com <code className="text-cream">status: &quot;arquivo&quot;</code> e <code className="text-cream">arquivo: &quot;/biblioteca/nome.pdf&quot;</code>. O botão de download só aparece quando o arquivo existe no cadastro.
          </p>
        </div>
      </section>
    </>
  );
}
