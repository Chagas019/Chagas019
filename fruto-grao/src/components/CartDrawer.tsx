"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCart, summarize } from "@/lib/cart";
import { grindLabel } from "@/data/products";
import { money, priceLabel } from "@/lib/format";
import { ProductImage } from "@/components/ProductImage";
import { QtyStepper } from "./QtyStepper";

export function CartDrawer() {
  const { open, setOpen, lines, setQty, remove } = useCart();
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);
  if (!mounted) return null;
  const { items, subtotal, pending, count } = summarize(lines);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]">
          <motion.button
            aria-label="Fechar carrinho"
            className="absolute inset-0 bg-asfalto/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Carrinho"
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-creme shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="flex items-center justify-between border-b border-torra/10 px-6 py-5">
              <h2 className="display text-4xl">Seu café <span className="font-mono text-base font-normal">({count})</span></h2>
              <button ref={closeRef} onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-torra/10" aria-label="Fechar">
                <svg viewBox="0 0 24 24" className="size-5"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
            </div>
            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
                <p className="display text-5xl text-torra/25">Tanque vazio</p>
                <p className="text-torra/70">Seu carrinho ainda não tem café. Bora abastecer?</p>
                <Link href="/loja" onClick={() => setOpen(false)} className="btn btn-primary">Comprar meu café</Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-3 overflow-y-auto px-6 py-5">
                  <AnimatePresence initial={false}>
                    {items.map(({ line, product, total }) => (
                      <motion.li
                        key={line.key}
                        layout
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 40, height: 0 }}
                        className="flex gap-4 rounded-2xl bg-white/70 p-3"
                      >
                        <div className="grid h-24 w-20 shrink-0 place-items-center rounded-xl bg-kraft">
                          <ProductImage product={product} className="h-20 w-16" sizes="64px" />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold leading-tight">{product.name}</p>
                              <p className="text-xs text-torra/60">{product.size}{line.grind ? ` · ${grindLabel(line.grind)}` : ""}</p>
                            </div>
                            <button onClick={() => remove(line.key)} className="text-xs text-torra/50 underline-offset-2 hover:text-brasa hover:underline">Remover</button>
                          </div>
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <QtyStepper size="sm" value={line.qty} onChange={(v) => setQty(line.key, v)} />
                            <span className="text-sm font-semibold">{total == null ? priceLabel(null) : money(total)}</span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <div className="border-t border-torra/10 bg-kraft/50 px-6 py-5">
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Subtotal</span>
                    <span>{money(subtotal)}</span>
                  </div>
                  {pending > 0 && <p className="mt-1 text-xs text-torra/60">+ {pending} {pending === 1 ? "item" : "itens"} com preço confirmado no atendimento</p>}
                  <p className="mt-1 text-xs text-torra/60">Frete calculado pelo CEP no fechamento.</p>
                  <div className="mt-4 grid gap-2">
                    <Link href="/checkout" onClick={() => setOpen(false)} className="btn btn-primary w-full">Finalizar pedido</Link>
                    <Link href="/carrinho" onClick={() => setOpen(false)} className="btn btn-ghost w-full">Ver carrinho</Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
