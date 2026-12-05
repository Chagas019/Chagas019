import type { Metadata, Viewport } from "next";
import "@fontsource-variable/outfit";
import "@fontsource/shrikhand/400.css";
import "@fontsource/dm-mono/400.css";
import "@fontsource/dm-mono/500.css";
import "./globals.css";
import { site } from "@/data/site";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { MotionProvider } from "@/components/MotionProvider";
import { WhatsAppFab } from "@/components/WhatsAppFab";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} · Café mineiro torrado por nós`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  keywords: ["café mineiro", "café 100% arábica", "café especial", "torrefação", "Orizânia", "Matas de Minas", "BR-116", "café em grão", "café moído na hora"],
  openGraph: { type: "website", locale: "pt_BR", siteName: site.name, title: `${site.name} · Combustível mineiro`, description: site.description },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#3b1f17", width: "device-width", initialScale: 1 };

const localBusiness = {
  "@context": "https://schema.org",
  "@type": "CafeOrCoffeeShop",
  name: site.name,
  description: site.description,
  url: site.url,
  slogan: site.slogan,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    addressRegion: site.address.state,
    postalCode: site.address.zip,
    addressCountry: "BR",
  },
  openingHours: `Mo-Su ${site.hours.open}-${site.hours.close}`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-faixa focus:px-4 focus:py-2 focus:font-semibold">
          Pular para o conteúdo
        </a>
        <MotionProvider>
          <Header />
          <main id="conteudo">{children}</main>
          <Footer />
          <CartDrawer />
          <WhatsAppFab />
        </MotionProvider>
        <JsonLd data={localBusiness} />
      </body>
    </html>
  );
}
