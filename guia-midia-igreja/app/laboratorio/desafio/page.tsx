import type { Metadata } from "next";
import { LabShell } from "@/components/lab/LabShell";
import { DesafioCriativo } from "@/components/lab/DesafioCriativo";

export const metadata: Metadata = { title: "Desafio criativo", description: "Exercícios de fotografia, design, audiovisual e escrita para equipes de comunicação.", alternates: { canonical: "/laboratorio/desafio" } };

export default function Page() {
  return (
    <LabShell slug="desafio">
      <DesafioCriativo />
    </LabShell>
  );
}
