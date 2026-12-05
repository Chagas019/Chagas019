import type { Metadata } from "next";
import { LabShell } from "@/components/lab/LabShell";
import { ChecklistPascom } from "@/components/lab/ChecklistPascom";

export const metadata: Metadata = { title: "Checklist da PASCOM", description: "Checklists interativos para cobertura de Missas, casamentos, batizados, procissões e eventos.", alternates: { canonical: "/laboratorio/checklist" } };

export default function Page() {
  return (
    <LabShell slug="checklist" aviso="As marcações ficam salvas neste aparelho. Adapte as listas às orientações da sua paróquia.">
      <ChecklistPascom />
    </LabShell>
  );
}
