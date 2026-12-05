import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Quiz } from "@/components/Quiz";

export const metadata: Metadata = { title: "Descubra seu café", description: "Quatro perguntas rápidas para descobrir o café Fruto Grão ideal para o seu jeito de preparar e de beber.", alternates: { canonical: "/quiz" } };

export default function QuizPage() {
  return (
    <>
      <PageHero eyebrow="Quiz · 30 segundos" title="Descubra" outline="seu café." />
      <Quiz />
    </>
  );
}
