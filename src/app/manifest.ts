import type { MetadataRoute } from 'next'

/** PWA-маніфест: «Додати на головний екран» відкриває застосунок без панелі браузера. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Для тебе ❤️',
    short_name: '❤️',
    description: 'Кілька причин, чому я тебе кохаю',
    lang: 'uk',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    theme_color: '#7A1F3D',
    background_color: '#FFF7F2',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/heart.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
  }
}
