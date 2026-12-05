import type { Metadata } from "next";
import { HomeHero } from "@/components/home/HomeHero";
import { Showcase } from "@/components/home/Showcase";
import { Process } from "@/components/home/Process";
import { ScrollStory } from "@/components/home/ScrollStory";
import { Flavours } from "@/components/home/Flavours";
import { Newsletter } from "@/components/home/Newsletter";

export const metadata: Metadata = {
  title: { absolute: "Fruto Grão Coffee · Combustível mineiro. Café 100% arábica de Orizânia-MG" },
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <HomeHero />
      <Showcase />
      <Process />
      <ScrollStory />
      <Flavours />
      <Newsletter />
    </>
  );
}
