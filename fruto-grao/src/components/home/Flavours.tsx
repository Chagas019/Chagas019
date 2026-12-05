"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { getProduct, grindLabel, type Product } from "@/data/products";
import { useCart } from "@/lib/cart";
import { money } from "@/lib/format";

const slugs = [
  "torra-escura-500g",
  "torra-media-500g",
  "especial-chocolate-caramelo",
  "especial-chocolate-amargo",
  "especial-frutado-intenso",
  "especial-frutado-suave",
  "especial-intenso-medio",
];

export function Flavours() {
  const list = slugs.map((s) => getProduct(s)!).filter(Boolean);
  const track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const pages = 2;

  const go = (k: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: (el.scrollWidth - el.clientWidth) * (k / (pages - 1)), behavior: "smooth" });
  };

  return (
    <section id="sabores" className="bg-creme pb-20 pt-28 md:pb-28 md:pt-36" aria-labelledby="sabores-t">
      <div className="mx-auto max-w-[1240px] px-5 md:px-8">
        <h2 id="sabores-t" className="text-center text-[clamp(2rem,4.4vw,3.4rem)] font-extrabold uppercase tracking-tight text-torra">
          Nossos sabores
        </h2>
        <p className="mx-auto mt-3 max-w-md text-center text-torra/60">8 cafés e 8 kits · a partir de {money(27.5)}</p>
      </div>
      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          const max = el.scrollWidth - el.clientWidth;
          setPage(max <= 0 ? 0 : Math.round((el.scrollLeft / max) * (pages - 1)));
        }}
        className="mx-auto mt-24 flex max-w-[1240px] snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-6 pt-16 [scrollbar-width:none] md:px-8"
      >
        {list.map((p, k) => (
          <Card key={p.slug} p={p} highlight={k === 0} />
        ))}
      </div>
      <div className="mt-6 flex justify-center gap-2.5">
        {Array.from({ length: pages }).map((_, k) => (
          <button key={k} onClick={() => go(k)} aria-label={`Página ${k + 1}`} aria-current={page === k} className={`h-2.5 rounded-full transition-all ${page === k ? "w-8 bg-torra" : "w-2.5 bg-torra/25"}`} />
        ))}
      </div>
      <div className="mt-10 text-center">
        <Link href="/loja" className="btn btn-dark">Ver toda a loja</Link>
      </div>
    </section>
  );
}

function Card({ p, highlight }: { p: Product; highlight: boolean }) {
  const add = useCart((s) => s.add);
  return (
    <article className={`group relative w-[78%] shrink-0 snap-start rounded-[1.75rem] sm:w-[46%] lg:w-[calc(25%-1.125rem)] ${highlight ? "bg-brasa" : "bg-white"} shadow-[0_20px_50px_-30px_rgba(59,31,23,.45)]`}>
      <span className={`absolute -top-4 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.18em] ${highlight ? "bg-torra text-creme" : "bg-brasa text-torra"}`}>
        {p.tags[0]}
      </span>
      <Link href={`/produto/${p.slug}`} className="relative block h-64">
        <div className={`absolute inset-x-4 bottom-0 top-10 rounded-t-[999px] ${highlight ? "bg-torra" : "bg-torra"}`} aria-hidden="true" />
        <div className="absolute inset-x-6 -top-2 bottom-2 transition-transform duration-700 ease-(--ease-estrada) group-hover:-translate-y-3">
          <Image src={p.cutout ?? p.image} alt={p.name} fill sizes="260px" className={`object-contain drop-shadow-[0_24px_24px_rgba(0,0,0,.35)] ${p.cutout ? "" : "rounded-2xl object-cover"}`} />
        </div>
      </Link>
      <div className="p-5 pt-5 text-center">
        <h3 className="text-lg font-bold uppercase leading-tight text-torra">{p.short}</h3>
        {p.notes && <p className="mt-1 line-clamp-1 text-xs text-torra/60">{p.notes}</p>}
        <p className="mt-2 font-semibold text-torra">{money(p.price)} <span className="text-xs font-normal text-torra/55">· {p.size}</span></p>
        <button
          onClick={() => add(p.slug, 1, p.grinds[0])}
          className={`mt-4 w-full rounded-lg border-2 py-2.5 text-xs font-bold uppercase tracking-[0.18em] transition-colors ${highlight ? "border-torra bg-torra text-creme hover:bg-asfalto" : "border-torra text-torra hover:bg-torra hover:text-creme"}`}
        >
          Adicionar à sacola
        </button>
        {p.grinds[0] && (
          <p className="mt-2 text-[0.68rem] text-torra/55">
            Vai em {grindLabel(p.grinds[0]).toLowerCase()} ·{" "}
            <Link href={`/produto/${p.slug}`} className="underline underline-offset-2">outra moagem</Link>
          </p>
        )}
      </div>
    </article>
  );
}
