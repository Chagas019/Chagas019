import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/onest'
import './globals.css'

export const metadata: Metadata = {
  title: 'OVI',
  description: 'Seu assistente pessoal de olhos bem abertos.',
  appleWebApp: { capable: true, title: 'OVI', statusBarStyle: 'default' },
  robots: { index: false },
}
export const viewport: Viewport = { themeColor: '#f9efe6', width: 'device-width', initialScale: 1, viewportFit: 'cover', interactiveWidget: 'resizes-content' }

export default function Raiz({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>
}
