"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart, summarize } from "@/lib/cart";
import { grindLabel } from "@/data/products";
import { money, priceLabel } from "@/lib/format";
import { ProductImage } from "@/components/ProductImage";
import { QtyStepper } from "./QtyStepper";
import { CepCalculator } from "./CepCalculator";

export function CartPage() {
  const { lines, setQty, remove, coupon, setCoupon } = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="min-h-[40vh]" />;
  const { items, subtotal, pending } = summarize(lines);

  if (!items.length)
    return (
      <div className="py-24 text-center">
        <p className="display text-6xl text-torra/25">Tanque vazio</p>
        <p className="mt-3 text-torra/70">Seu carrinho ainda não tem café.</p>
        <Link href="/loja" className="btn btn-primary mt-8">Comprar meu café</Link>
      </div>
    );

  return (
    <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
      <ul className="space-y-4">
        {items.map(({ line, product, total }) => (
          <li key={line.key} className="flex gap-5 rounded-3xl bg-white/70 p-4 ring-1 ring-torra/10 md:p-5">
            <Link href={`/produto/${product.slug}`} className="grid h-32 w-28 shrink-0 place-items-center rounded-2xl bg-kraft">
              <ProductImage product={product} className="h-28 w-24" sizes="96px" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex justify-between gap-3">
                <div>
                  <Link href={`/produto/${product.slug}`} className="display text-3xl hover:text-brasa">{product.name}</Link>
                  <p className="text-sm text-torra/60">{product.size}{line.grind ? ` · Moagem ${grindLabel(line.grind)}` : ""}</p>
                </div>
                <button onClick={() => remove(line.key)} className="self-start text-sm text-torra/50 hover:text-brasa" aria-label={`Remover ${product.name}`}>Remover</button>
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                <QtyStepper size="sm" value={line.qty} onChange={(v) => setQty(line.key, v)} />
                <span className="font-semibold">{total == null ? priceLabel(null) : money(total)}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-3xl bg-torra p-6 text-creme">
          <h2 className="display text-4xl">Resumo</h2>
          <dl className="mt-5 space-y-2">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{money(subtotal)}</dd></div>
            {pending > 0 && <div className="flex justify-between text-sm text-creme/70"><dt>Itens com preço a confirmar</dt><dd>{pending}</dd></div>}
            <div className="flex justify-between text-sm text-creme/70"><dt>Frete</dt><dd>confirmado no fechamento</dd></div>
          </dl>
          <div className="mt-5">
            <label htmlFor="cupom" className="label !text-creme/60">Cupom</label>
            <input id="cupom" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase().slice(0, 30))} placeholder="Se tiver, digite aqui" className="field !border-creme/20 !bg-creme/10 !text-creme placeholder:!text-creme/40" />
            <p className="mt-1.5 text-xs text-creme/55">O cupom (10% na primeira compra) vale só para cafés avulsos e é validado pela loja ao confirmar o pedido. Kits e caixas não aceitam cupom.</p>
          </div>
          <Link href="/checkout" className="btn btn-primary mt-6 w-full">Finalizar pedido</Link>
        </div>
        <div>
          <span className="label">Calcular frete</span>
          <CepCalculator />
        </div>
      </aside>
    </div>
  );
}
