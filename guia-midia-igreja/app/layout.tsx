import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans, Fraunces, IBM_Plex_Mono } from "next/font/google";
import "@/styles/globals.css";
import { site } from "@/data/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BuscaProvider } from "@/components/layout/Busca";
import { indiceBusca } from "@/lib/search-index";
import { MotionProvider } from "@/components/ui/Reveal";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", axes: ["wdth", "opsz"], display: "swap" });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", style: ["normal", "italic"], axes: ["opsz", "SOFT"], display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — formação gratuita para comunicadores católicos`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  keywords: ["PASCOM", "Pastoral da Comunicação", "comunicação católica", "fotografia litúrgica", "evangelização digital", "calendário litúrgico", "redes sociais paróquia"],
  openGraph: { type: "website", locale: site.locale, siteName: site.name, title: site.name, description: site.description, url: site.url },
  twitter: { card: "summary_large_image", title: site.name, description: site.description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#171b0f", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const indice = indiceBusca();
  return (
    <html lang="pt-BR" className={`${bricolage.variable} ${instrument.variable} ${fraunces.variable} ${plexMono.variable}`}>
      <body className="grain">
        <MotionProvider>
        <BuscaProvider indice={indice}>
          <Header />
          <main id="conteudo">{children}</main>
          <Footer />
        </BuscaProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
