import type { Metadata } from "next";
import { CartPage } from "@/components/CartPage";

export const metadata: Metadata = { title: "Carrinho", robots: { index: false } };

export default function Carrinho() {
  return (
    <section className="mx-auto max-w-[1400px] px-5 pb-24 pt-32 md:px-8">
      <h1 className="display mb-10 text-7xl md:text-8xl">Seu café</h1>
      <CartPage />
    </section>
  );
}
