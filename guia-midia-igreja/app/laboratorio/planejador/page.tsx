import type { Metadata } from "next";
import { LabShell } from "@/components/lab/LabShell";
import { PlanejadorConteudo } from "@/components/lab/PlanejadorConteudo";

export const metadata: Metadata = { title: "Planejador de conteúdo", description: "Calendário editorial para a PASCOM: organize ideias, publicações e campanhas.", alternates: { canonical: "/laboratorio/planejador" } };

export default function Page() {
  return (
    <LabShell slug="planejador">
      <PlanejadorConteudo />
    </LabShell>
  );
}
