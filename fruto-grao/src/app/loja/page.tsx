import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Catalog } from "@/components/Catalog";
import { categories, type Category } from "@/data/products";

export const metadata: Metadata = {
  title: "Loja · Cafés, kits e acessórios",
  description: "Café 100% arábica em grão ou moído na hora, cafés especiais das Matas de Minas, kits e acessórios. Envio para todo o Brasil.",
  alternates: { canonical: "/loja" },
};

export default async function LojaPage({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams;
  const initial = categories.some((c) => c.id === categoria) ? (categoria as Category) : undefined;
  return (
    <>
      <PageHero eyebrow="Loja Fruto Grão" title="Abasteça" outline="seu café.">
        Torrado por nós em Orizânia, moído depois do seu pedido. Escolha o perfil, a moagem e a quantidade.
      </PageHero>
      <Catalog initialCategory={initial} />
    </>
  );
}
