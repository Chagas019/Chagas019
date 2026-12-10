"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { familyOf, grindLabel, type GrindId, type Product } from "@/data/products";
import { site } from "@/data/site";
import { useCart } from "@/lib/cart";
import { money } from "@/lib/format";
import { QtyStepper } from "./QtyStepper";
import { CepCalculator } from "./CepCalculator";

export function BuyBox({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const family = familyOf(product);
  const [grind, setGrind] = useState<GrindId | undefined>(product.grinds[0]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    add(product.slug, qty, grind);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="space-y-7">
      <div>
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="text-4xl font-bold">{money(product.price)}</span>
          {product.compareAt && <s className="text-lg text-torra/45">{money(product.compareAt)}</s>}
          {qty > 1 && <span className="text-torra/60">total {money(product.price * qty)}</span>}
        </div>
        <p className="mt-1 text-sm text-torra/60">No Pix ou no cartão · {site.rules.payment}</p>
      </div>

      {family.length > 1 && (
        <div>
          <span className="label">{product.family === "caixa-5kg" ? "Torra" : "Tamanho"}</span>
          <div className="flex flex-wrap gap-2">
            {family.map((f) => (
              <Link
                key={f.slug}
                href={`/produto/${f.slug}`}
                scroll={false}
                aria-current={f.slug === product.slug ? "page" : undefined}
                className={`rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors ${f.slug === product.slug ? "border-torra bg-torra text-creme" : "border-torra/20 hover:border-torra"}`}
              >
                {f.option} · {money(f.price)}
              </Link>
            ))}
          </div>
        </div>
      )}

      {product.grinds.length > 0 && (
        <fieldset>
          <legend className="label">Moagem · feita só depois do seu pedido</legend>
          <div className="flex flex-wrap gap-2">
            {product.grinds.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setGrind(id)}
                aria-pressed={grind === id}
                className={`rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors ${grind === id ? "border-brasa bg-brasa text-torra" : "border-torra/20 hover:border-torra"}`}
              >
                {grindLabel(id)}
              </button>
            ))}
          </div>
          {product.category === "kits" && <p className="mt-2 text-xs text-torra/55">Quer moagens diferentes em cada pacote? Avise no pedido pelo WhatsApp.</p>}
        </fieldset>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <QtyStepper value={qty} onChange={setQty} />
        <button onClick={handleAdd} className="btn btn-primary relative min-w-56 flex-1 overflow-hidden" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={added ? "ok" : "add"} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ duration: 0.25 }}>
              {added ? "✓ Na sacola" : "Adicionar à sacola"}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
      {product.category === "kits" && <p className="text-xs text-torra/60">{site.rules.kitsNote}</p>}

      <div className="rounded-2xl bg-kraft/70 p-5 text-sm text-torra/75">
        <p className="font-semibold text-torra">{site.rules.freeShipping}.</p>
        <p className="mt-1">{site.rules.freeShippingNote}</p>
      </div>

      <div>
        <span className="label">Calcular frete</span>
        <CepCalculator />
      </div>

      {/* Barra fixa de compra no mobile */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-torra/10 bg-creme/95 px-4 py-3 backdrop-blur md:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{product.short} · {product.option}</p>
          <p className="text-xs text-torra/60">{money(product.price)}</p>
        </div>
        <button onClick={handleAdd} className="btn btn-primary !px-5 !py-3">{added ? "✓ Adicionado" : "Adicionar"}</button>
      </div>
    </div>
  );
}
