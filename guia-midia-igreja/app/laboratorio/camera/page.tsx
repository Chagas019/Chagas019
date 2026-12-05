import type { Metadata } from "next";
import { LabShell } from "@/components/lab/LabShell";
import { ConfiguradorCamera } from "@/components/lab/ConfiguradorCamera";

export const metadata: Metadata = { title: "Configurador de câmera", description: "Ajustes recomendados de câmera de celular para fotografar na igreja, por aparelho, ambiente e objetivo.", alternates: { canonical: "/laboratorio/camera" } };

export default function Page() {
  return (
    <LabShell slug="camera" aviso="Recomendações práticas do Guia, baseadas em princípios gerais de fotografia. Os nomes dos menus variam conforme a marca e a versão do sistema.">
      <ConfiguradorCamera />
    </LabShell>
  );
}
