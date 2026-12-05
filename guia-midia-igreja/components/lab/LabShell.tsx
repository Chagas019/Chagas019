import Link from "next/link";
import { ferramentasLab } from "@/data/laboratorio";
import { cx } from "@/lib/format";

/** Moldura comum às ferramentas do Laboratório. */
export function LabShell({ slug, children, aviso }: { slug: string; children: React.ReactNode; aviso?: React.ReactNode }) {
  const f = ferramentasLab.find((x) => x.slug === slug)!;
  const Icone = f.icone;
  return (
    <>
      <section className="wrap pb-10 pt-6 md:pt-10">
        <nav aria-label="Trilha" className="eyebrow text-muted">
          <Link href="/laboratorio" className="hover:text-cream">
            Laboratório
          </Link>{" "}
          / {f.nome}
        </nav>
        <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h1 className="display flex items-center gap-4 text-hero">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full md:size-20" style={{ background: f.cor }}>
              <Icone className="size-6 text-ink md:size-9" aria-hidden />
            </span>
            {f.nome}
          </h1>
        </div>
        <p className="mt-5 max-w-2xl font-serif text-lede leading-snug text-cream/85">{f.resumo}</p>
        {aviso && <div className="mt-5 max-w-3xl text-sm text-muted">{aviso}</div>}
      </section>
      <section className="wrap pb-16">{children}</section>
      <nav aria-label="Outras ferramentas" className="wrap pb-8">
        <p className="eyebrow mb-4 text-muted">Outras ferramentas do Laboratório</p>
        <ul className="scrollbar-none flex gap-2 overflow-x-auto pb-2">
          {ferramentasLab.map((x) => (
            <li key={x.slug} className="shrink-0">
              <Link href={`/laboratorio/${x.slug}`} aria-current={x.slug === slug ? "page" : undefined} className={cx("tag", x.slug === slug ? "border-sun bg-sun text-ink" : "border-cream/25 hover:border-cream")}>
                {x.nome}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
