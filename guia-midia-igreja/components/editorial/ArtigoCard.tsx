import Link from "next/link";
import type { ArtigoMeta } from "@/lib/content";
import { formatarData, hrefArtigo, cx } from "@/lib/format";
import { accentClass, getCategoria } from "@/data/categorias";
import { Motivo } from "@/components/art/Motivo";

const corHex: Record<string, string> = { ember: "#e98b55", sun: "#e6c83f", sky: "#2877a8", petrol: "#1f8a75", rose: "#e9a6a0", cream: "#f3f0df" };

export function ArtigoCard({ a, variante = "padrao", className }: { a: ArtigoMeta; variante?: "padrao" | "grande" | "linha"; className?: string }) {
  const cat = getCategoria(a.categoria)!;
  const acc = accentClass[cat.accent];

  if (variante === "linha") {
    return (
      <Link href={hrefArtigo(a)} className={cx("group grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-1 border-t border-cream/12 py-5 md:grid-cols-[9rem_1fr_auto]", className)}>
        <span className={cx("eyebrow", acc.text)}>{cat.nome}</span>
        <span className="text-xl font-medium leading-snug transition-colors group-hover:text-sun md:text-2xl">{a.titulo}</span>
        <span className="eyebrow col-start-2 text-muted md:col-start-3">
          {a.tempo} min · {a.nivel}
        </span>
      </Link>
    );
  }

  const grande = variante === "grande";
  return (
    <Link href={hrefArtigo(a)} className={cx("group flex flex-col", className)}>
      <div className={cx("relative overflow-hidden rounded-[var(--radius-card)] bg-olive-2", grande ? "aspect-[4/3] md:aspect-[16/10]" : "aspect-[4/3]")}>
        <div className={cx("absolute inset-0 opacity-90 transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-105")} style={{ background: `radial-gradient(120% 90% at 85% 10%, ${corHex[cat.accent]}33, transparent 60%)` }} />
        <span aria-hidden className="display absolute -bottom-[0.18em] -left-[0.05em] text-[clamp(5rem,12vw,10rem)] leading-none text-cream/[0.07] transition-transform duration-700 group-hover:-translate-y-2">
          {cat.palavra}
        </span>
        <Motivo tipo={cat.motivo} cor={corHex[cat.accent]} className={cx("absolute right-[8%] top-1/2 -translate-y-1/2 transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:rotate-6 group-hover:scale-110", grande ? "w-[38%]" : "w-[42%]")} />
        <span className={cx("tag absolute left-4 top-4 bg-ink/60 backdrop-blur", acc.text)}>{a.subtema}</span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <span className={cx("eyebrow", acc.text)}>{cat.nome}</span>
        <span className="eyebrow text-muted">
          {a.tempo} min · {formatarData(a.data)}
        </span>
      </div>
      <h3 className={cx("mt-2 font-semibold leading-[1.12] tracking-[-0.01em] transition-colors group-hover:text-sun", grande ? "text-[clamp(1.6rem,2.6vw,2.4rem)] display !font-extrabold" : "text-xl")}>{a.titulo}</h3>
      <p className={cx("mt-2 text-muted", grande ? "font-serif text-lg leading-snug" : "line-clamp-3 text-[0.98rem]")}>{a.resumo}</p>
    </Link>
  );
}
