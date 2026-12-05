"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { categories, listing, products, type Category } from "@/data/products";
import { ProductCard } from "./ProductCard";

type Sort = "relevancia" | "menor" | "maior" | "intensidade";
const normalize = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function Catalog({ initialCategory }: { initialCategory?: Category }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "todos">(initialCategory ?? "todos");
  const [roast, setRoast] = useState<"todas" | "media" | "escura">("todas");
  const [strength, setStrength] = useState<"todas" | "suave" | "equilibrado" | "forte">("todas");
  const [sort, setSort] = useState<Sort>("relevancia");

  const list = useMemo(() => {
    const nq = normalize(q.trim());
    const out = listing(products).filter((p) => {
      if (cat !== "todos" && p.category !== cat) return false;
      if (roast !== "todas" && p.roast !== roast) return false;
      if (strength !== "todas") {
        const i = p.intensity ?? 0;
        if (!i) return false;
        if (strength === "suave" && i > 2) return false;
        if (strength === "equilibrado" && i !== 3) return false;
        if (strength === "forte" && i < 4) return false;
      }
      if (nq && !normalize([p.name, p.short, p.notes ?? "", ...p.tags].join(" ")).includes(nq)) return false;
      return true;
    });
        if (sort === "menor") out.sort((a, b) => a.price - b.price);
    if (sort === "maior") out.sort((a, b) => b.price - a.price);
    if (sort === "intensidade") out.sort((a, b) => (b.intensity ?? 0) - (a.intensity ?? 0));
    return out;
  }, [q, cat, roast, strength, sort]);

  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${active ? "bg-torra text-creme" : "bg-white/60 ring-1 ring-torra/10 hover:bg-kraft"}`;
  const coffeeFilters = cat === "todos" || cat === "cafes" || cat === "especiais";

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-14 md:px-8">
      <div className="sticky top-[68px] z-20 -mx-5 mb-12 space-y-4 bg-creme/90 px-5 py-4 backdrop-blur md:mx-0 md:rounded-3xl md:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Buscar produtos</span>
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-torra/40" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar café por nome, nota ou torra" className="field !rounded-full !pl-12" />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-torra/60">Ordenar</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field !w-auto !rounded-full !py-2.5">
              <option value="relevancia">Relevância</option>
              <option value="menor">Menor preço</option>
              <option value="maior">Maior preço</option>
              <option value="intensidade">Mais intenso</option>
            </select>
          </label>
        </div>
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0 [scrollbar-width:none]" role="group" aria-label="Categoria">
          <button className={chip(cat === "todos")} aria-pressed={cat === "todos"} onClick={() => setCat("todos")}>Tudo</button>
          {categories.map((c) => (
            <button key={c.id} className={chip(cat === c.id)} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.label}</button>
          ))}
        </div>
        {coffeeFilters && (
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <div className="flex items-center gap-2" role="group" aria-label="Torra">
              <span className="eyebrow text-torra/50">Torra</span>
              {(["todas", "media", "escura"] as const).map((r) => (
                <button key={r} aria-pressed={roast === r} onClick={() => setRoast(r)} className={`rounded-full px-3 py-1 ${roast === r ? "bg-brasa text-torra" : "hover:bg-kraft"}`}>
                  {{ todas: "Todas", media: "Média", escura: "Escura" }[r]}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2" role="group" aria-label="Intensidade">
              <span className="eyebrow text-torra/50">Força</span>
              {(["todas", "suave", "equilibrado", "forte"] as const).map((r) => (
                <button key={r} aria-pressed={strength === r} onClick={() => setStrength(r)} className={`rounded-full px-3 py-1 capitalize ${strength === r ? "bg-brasa text-torra" : "hover:bg-kraft"}`}>
                  {r === "todas" ? "Todas" : r}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <p className="mb-14 text-sm text-torra/60" aria-live="polite">{list.length} {list.length === 1 ? "produto" : "produtos"}</p>
      {list.length === 0 ? (
        <div className="py-20 text-center">
          <p className="display text-5xl text-torra/30">Nada nessa estrada</p>
          <p className="mt-3 text-torra/70">Tente outra busca ou limpe os filtros.</p>
        </div>
      ) : (
        <motion.ul layout className="grid gap-x-5 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {list.map((p) => (
              <motion.li key={p.slug} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.35 }}>
                <ProductCard product={p} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
