import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/', name: 'OVI', short_name: 'OVI', description: 'Seu assistente pessoal de olhos bem abertos.', lang: 'pt-BR',
    start_url: '/', scope: '/', display: 'standalone', background_color: '#0f0603', theme_color: '#0f0603', categories: ['productivity', 'lifestyle'],
    icons: [
      { src: '/icone-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icone-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icone-mascara-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
