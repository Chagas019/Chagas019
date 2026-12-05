import type { Metadata } from "next";
import { LabShell } from "@/components/lab/LabShell";
import { GeradorIdeias } from "@/components/lab/GeradorIdeias";

export const metadata: Metadata = { title: "Gerador de ideias", description: "Pautas de posts, Reels, Stories e campanhas para a comunicação paroquial, a partir do tempo litúrgico.", alternates: { canonical: "/laboratorio/ideias" } };

export default function Page() {
  return (
    <LabShell slug="ideias">
      <GeradorIdeias />
    </LabShell>
  );
}
