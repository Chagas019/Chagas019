"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { familyOf, grindLabel, listing, products, type Category, type GrindId, type Product } from "@/data/products";
import { useCart } from "@/lib/cart";
import { money } from "@/lib/format";
import { site } from "@/data/site";

const tabs: { id: Category; label: string }[] = [
  { id: "cafes", label: "Cafés" },
  { id: "especiais", label: "Especiais" },
  { id: "kits", label: "Kits" },
  { id: "itens", label: "Itens" },
];

/** Mancha de café atrás da aba ativa. */
function Splash() {
  return (
    <svg viewBox="0 0 200 90" className="absolute left-1/2 top-1/2 -z-10 h-[150%] w-[150%] -translate-x-1/2 -translate-y-1/2 text-torra" aria-hidden="true">
      <path
        fill="currentColor"
        d="M28 44c-6-14 8-26 24-27 10-1 16-9 30-8 12 1 16 6 28 4 18-3 34 2 42 14 6 9 22 6 26 17 4 12-10 20-24 21-10 1-14 9-30 9-12 0-18-6-30-4-16 3-30 6-44-2-9-5-20-6-22-14z"
      />
      <circle cx="18" cy="30" r="4" fill="currentColor" />
      <circle cx="186" cy="64" r="3" fill="currentColor" />
      <circle cx="172" cy="22" r="2.5" fill="currentColor" />
      <circle cx="40" cy="74" r="2" fill="currentColor" />
    </svg>
  );
}

export function Showcase() {
  const [tab, setTab] = useState<Category>("cafes");
  const items = useMemo(() => listing(products.filter((p) => p.category === tab)).slice(0, 7), [tab]);
  const [slug, setSlug] = useState(items[0].slug);
  const current = items.find((p) => p.slug === slug) ?? items[0];

  return (
    <section className="bg-creme py-20 md:py-28" aria-labelledby="vitrine">
      <h2 id="vitrine" className="sr-only">Vitrine da loja</h2>
      <div role="tablist" aria-label="Categorias" className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-center gap-x-0.5 gap-y-3 px-2 text-[0.8rem] font-bold uppercase tracking-[0.1em] sm:text-sm sm:tracking-[0.18em] md:gap-x-4 md:text-base">
        {tabs.map((t, k) => (
          <span key={t.id} className="flex items-center gap-0.5 sm:gap-2 md:gap-4">
            {k > 0 && <span className="text-torra/30" aria-hidden="true">|</span>}
            <button
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => {
                setTab(t.id);
                const first = listing(products.filter((p) => p.category === t.id))[0];
                setSlug(first.slug);
              }}
              className={`relative isolate px-3 py-3 sm:px-5 transition-colors ${tab === t.id ? "text-creme" : "text-torra/70 hover:text-torra"}`}
            >
              {tab === t.id && (
                <motion.span layoutId="splash" className="absolute inset-0 -z-10" transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                  <Splash />
                </motion.span>
              )}
              {t.label}
            </button>
          </span>
        ))}
      </div>

      <div className="mx-auto mt-14 grid max-w-[1240px] items-center gap-12 px-5 md:px-8 lg:grid-cols-2">
        <Orbit items={items} current={current} onPick={setSlug} />
        <AnimatePresence mode="wait">
          <motion.div key={current.slug} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }}>
            <Detail product={current} />
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

/** Imagem grande no centro com as variações sobre um arco fino. */
function Orbit({ items, current, onPick }: { items: Product[]; current: Product; onPick: (s: string) => void }) {
  const n = items.length;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[540px]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full text-torra/25" aria-hidden="true">
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="0.25" />
      </svg>
      <div className="absolute inset-[16%] rounded-full bg-kraft" aria-hidden="true" />
      <AnimatePresence mode="popLayout">
        <motion.div
          key={current.image}
          initial={{ opacity: 0, scale: 0.9, rotate: -6 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-[14%]"
        >
          <Image src={current.image} alt={current.name} fill sizes="(max-width:1024px) 70vw, 380px" className="rounded-full object-contain mix-blend-multiply" />
        </motion.div>
      </AnimatePresence>
      {items.map((p, k) => {
        // distribui no arco esquerdo, de cima (-150°) a baixo (150°) passando por 180°
        const start = 115, end = 245;
        const a = ((n === 1 ? 180 : start + ((end - start) * k) / (n - 1)) * Math.PI) / 180;
        const x = 50 + 46 * Math.cos(a), y = 50 + 46 * Math.sin(a);
        const active = p.slug === current.slug;
        return (
          <button
            key={p.slug}
            onClick={() => onPick(p.slug)}
            aria-label={`Ver ${p.short}`}
            aria-pressed={active}
            style={{ left: `${x}%`, top: `${y}%` }}
            className={`absolute size-14 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-white shadow-md ring-2 transition-all sm:size-[4.5rem] ${active ? "scale-110 ring-torra" : "ring-white hover:ring-brasa"}`}
          >
            <Image src={p.image} alt="" fill sizes="72px" className="object-cover" />
          </button>
        );
      })}
    </div>
  );
}

function Detail({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const family = familyOf(product);
  const [slug, setSlug] = useState(product.slug);
  const p = family.find((f) => f.slug === slug) ?? product;
  const [grind, setGrind] = useState<GrindId | undefined>(p.grinds[0]);
  const [qty, setQty] = useState(1);
  const g = grind && p.grinds.includes(grind) ? grind : p.grinds[0];

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brasa-escuro">{p.tags[0]}</p>
      <h3 className="mt-2 text-4xl font-extrabold uppercase leading-none tracking-tight text-torra md:text-5xl">{p.short}</h3>
      {p.intensity && (
        <div className="mt-4 flex items-center gap-1.5" aria-label={`Intensidade ${p.intensity} de 5`}>
          {Array.from({ length: 5 }).map((_, k) => (
            <svg key={k} viewBox="0 0 24 32" className={`h-5 ${k < p.intensity! ? "text-brasa" : "text-torra/15"}`} aria-hidden="true">
              <ellipse cx="12" cy="16" rx="10" ry="14" fill="currentColor" />
              <path d="M12.5 3c-4 4.5 3.5 8.5-.5 13s3 9-.5 13" fill="none" stroke="#efeeec" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          ))}
          <span className="ml-2 text-xs uppercase tracking-widest text-torra/50">intensidade</span>
        </div>
      )}
      <p className="mt-5 flex items-baseline gap-3">
        <span className="text-3xl font-bold text-torra">{money(p.price)}</span>
        {p.compareAt && <s className="text-torra/45">{money(p.compareAt)}</s>}
        <span className="text-sm text-torra/55">no Pix ou no cartão</span>
      </p>
      {p.notes && <p className="mt-3 text-sm font-semibold uppercase tracking-widest text-torra/60">{p.notes}</p>}
      <p className="mt-4 max-w-lg leading-relaxed text-torra/70">{p.description}</p>

      {family.length > 1 && (
        <div className="mt-6">
          <span className="label">{p.category === "cafes" && p.size.includes("×") ? "Torra" : "Tamanho"}</span>
          <div className="flex flex-wrap gap-2">
            {family.map((f) => (
              <button key={f.slug} onClick={() => setSlug(f.slug)} aria-pressed={f.slug === p.slug} className={`rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors ${f.slug === p.slug ? "border-torra bg-torra text-creme" : "border-torra/20 hover:border-torra"}`}>
                {f.option} · {money(f.price)}
              </button>
            ))}
          </div>
        </div>
      )}
      {p.grinds.length > 0 && (
        <div className="mt-5">
          <span className="label">Moagem · feita depois do seu pedido</span>
          <div className="flex flex-wrap gap-2">
            {p.grinds.map((id) => (
              <button key={id} onClick={() => setGrind(id)} aria-pressed={g === id} className={`rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors ${g === id ? "border-brasa bg-brasa text-torra" : "border-torra/20 hover:border-torra"}`}>
                {grindLabel(id)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <div className="inline-flex items-center rounded-full bg-torra text-creme" role="group" aria-label="Quantidade">
          <button className="grid size-12 place-items-center text-xl" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label="Aumentar">+</button>
          <output className="w-8 text-center text-lg font-semibold" aria-live="polite">{qty}</output>
          <button className="grid size-12 place-items-center text-xl disabled:opacity-30" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Diminuir">−</button>
        </div>
        <button onClick={() => add(p.slug, qty, g)} className="btn btn-primary !rounded-lg !px-8 !py-4">Adicionar à sacola</button>
        <Link href={`/produto/${p.slug}`} className="text-sm font-semibold underline underline-offset-4 hover:text-brasa-escuro">Ver detalhes</Link>
      </div>
      {p.category === "kits" && <p className="mt-4 text-xs text-torra/55">{site.rules.kitsNote}</p>}
    </div>
  );
}
