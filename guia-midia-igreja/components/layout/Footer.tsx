import Link from "next/link";
import { nav, site } from "@/data/site";
import { categorias } from "@/data/categorias";
import { Ramo, Rosacea } from "@/components/art/Organicos";
import { Marquee } from "@/components/ui/Marquee";

export function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-cream/10 bg-olive">
      <Marquee
        className="display border-b border-cream/10 py-5 text-[clamp(2.4rem,6vw,5rem)] text-cream/90"
        items={["Fotografia", "Audiovisual", "Design", "Redes sociais", "PASCOM", "Evangelização digital", "Tecnologia"]}
      />
      <div className="wrap relative grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="display text-[clamp(3rem,7vw,6rem)] leading-[0.85]">
            A comunicação
            <br />
            também é <span className="text-sun">missão.</span>
          </p>
          <p className="mt-6 max-w-sm text-muted">
            Uma publicação independente e gratuita de formação para comunicadores católicos de todo o Brasil.
          </p>
        </div>
        <nav aria-label="Seções" className="md:col-span-3">
          <p className="eyebrow mb-4 text-muted">Seções</p>
          <ul className="space-y-2">
            {nav.slice(1).map((n) => (
              <li key={n.href}>
                <Link className="link-underline" href={n.href}>
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link className="link-underline" href="/busca">
                Busca
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Editorias" className="md:col-span-4">
          <p className="eyebrow mb-4 text-muted">Editorias</p>
          <ul className="flex flex-wrap gap-2">
            {categorias.map((c) => (
              <li key={c.slug}>
                <Link href={`/aprenda/${c.slug}`} className="tag text-cream/90 hover:bg-cream hover:text-ink">
                  {c.nome}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="wrap relative flex flex-col gap-3 border-t border-cream/10 py-6 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <p>
          © {new Date().getFullYear()} {site.name}. Conteúdo gratuito para formação. Não é um canal oficial da CNBB ou da Santa Sé.
        </p>
        <p className="eyebrow">Feito no Brasil · com olhar de quem serve</p>
      </div>
      <Ramo className="pointer-events-none absolute -bottom-10 right-4 hidden w-40 opacity-60 md:block" />
      <Rosacea className="pointer-events-none absolute -right-24 top-28 hidden w-72 opacity-[0.08] lg:block" />
    </footer>
  );
}
