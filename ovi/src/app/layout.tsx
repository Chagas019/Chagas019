import type { Metadata, Viewport } from 'next'
import { cookies } from 'next/headers'
import '@fontsource-variable/inter-tight'
import { Registrar } from '@/componentes/Registrar'
import './globals.css'

export const metadata: Metadata = {
  title: 'OVI',
  description: 'Seu assistente pessoal de olhos bem abertos.',
  appleWebApp: { capable: true, title: 'OVI', statusBarStyle: 'black-translucent' },
  robots: { index: false },
}
export const viewport: Viewport = { themeColor: '#0f0603', width: 'device-width', initialScale: 1, viewportFit: 'cover', interactiveWidget: 'resizes-content' }

export default async function Raiz({ children }: { children: React.ReactNode }) {
  const tema = (await cookies()).get('ovi_tema')?.value
  return <html lang="pt-BR" data-tema={tema === 'claro' || tema === 'automatico' ? tema : 'escuro'} suppressHydrationWarning><body>{children}<Registrar /></body></html>
}
