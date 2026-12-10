import Image from "next/image";
import Link from "next/link";
import { fromPrice, familyOf, type Product } from "@/data/products";
import { money } from "@/lib/format";

/** Card no estilo da vitrine: etiqueta no topo, produto saindo do arco escuro, base clara. */
export function ProductCard({ product, highlight = false }: { product: Product; highlight?: boolean }) {
  const many = familyOf(product).length > 1;
  const cut = product.cutout;
  return (
    <Link
      href={`/produto/${product.slug}`}
      className={`group relative flex h-full flex-col rounded-[1.75rem] shadow-[0_20px_50px_-30px_rgba(59,31,23,.45)] transition-transform duration-500 ease-(--ease-estrada) hover:-translate-y-1.5 ${highlight ? "bg-brasa" : "bg-white"}`}
    >
      <span className={`absolute -top-4 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.18em] ${highlight ? "bg-torra text-creme" : "bg-brasa text-torra"}`}>
        {product.tags[0]}
      </span>
      <div className="relative h-60">
        <div className="absolute inset-x-4 bottom-0 top-10 rounded-t-[999px] bg-torra" aria-hidden="true" />
        {cut ? (
          <div className="absolute inset-x-8 top-0 bottom-2 transition-transform duration-700 ease-(--ease-estrada) group-hover:-translate-y-3">
            <Image src={cut} alt={product.name} fill sizes="240px" className="object-contain drop-shadow-[0_24px_24px_rgba(0,0,0,.35)]" />
          </div>
        ) : (
          <div className="absolute inset-x-8 bottom-4 top-14 overflow-hidden rounded-2xl bg-white transition-transform duration-700 ease-(--ease-estrada) group-hover:-translate-y-2">
            <Image src={product.image} alt={product.name} fill sizes="240px" className="object-contain" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5 text-center">
        <h3 className="text-lg font-bold uppercase leading-tight text-torra">{product.short}</h3>
        {product.notes && <p className="mt-1 line-clamp-1 text-xs text-torra/60">{product.notes}</p>}
        <p className="mt-2 font-semibold text-torra">
          {many && <span className="text-xs font-normal text-torra/55">a partir de </span>}
          {money(many ? fromPrice(product) : product.price)}
          {!many && <span className="text-xs font-normal text-torra/55"> · {product.size}</span>}
        </p>
        <span className={`mt-auto block w-full rounded-lg border-2 py-2.5 pt-2.5 text-xs font-bold uppercase tracking-[0.18em] transition-colors ${highlight ? "border-torra bg-torra text-creme" : "border-torra text-torra group-hover:bg-torra group-hover:text-creme"}`} style={{ marginTop: "1rem" }}>
          Ver e comprar
        </span>
      </div>
    </Link>
  );
}
