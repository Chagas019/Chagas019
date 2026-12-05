import type { Metadata } from "next";
import { Checkout } from "@/components/Checkout";

export const metadata: Metadata = { title: "Finalizar pedido", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <section className="mx-auto max-w-[1400px] px-5 pb-24 pt-32 md:px-8">
      <p className="eyebrow text-brasa">Quase lá</p>
      <h1 className="display mb-12 mt-3 text-7xl md:text-8xl">Finalizar pedido</h1>
      <Checkout />
    </section>
  );
}
