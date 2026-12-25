import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'OVI', short_name: 'OVI', description: 'Seu assistente pessoal de olhos bem abertos.', lang: 'pt-BR',
    start_url: '/', display: 'standalone', background_color: '#f9efe6', theme_color: '#f9efe6',
    icons: [
      { src: '/icone-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
