import type { Metadata } from "next";
import { LabShell } from "@/components/lab/LabShell";
import { CalendarioLiturgico } from "@/components/lab/CalendarioLiturgico";

export const metadata: Metadata = { title: "Calendário litúrgico", description: "Calendário litúrgico mensal com solenidades, festas, memórias e cores litúrgicas, calculado para o Brasil.", alternates: { canonical: "/laboratorio/calendario" } };

export default function Page() {
  return (
    <LabShell slug="calendario" aviso={<>Calculado conforme as Normas Universais do Ano Litúrgico e o calendário próprio do Brasil (Epifania, Ascensão, São Pedro e São Paulo, Assunção e Todos os Santos no domingo). Não inclui calendários próprios de dioceses e congregações. A referência oficial de cada ano é o <strong>Diretório da Liturgia e da Organização da Igreja no Brasil</strong>, publicado pela CNBB.</>}>
      <CalendarioLiturgico />
    </LabShell>
  );
}
