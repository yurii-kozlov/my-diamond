import type { Metadata, Viewport } from 'next'
import { Comfortaa, Nunito } from 'next/font/google'
import type { ReactNode } from 'react'
import './globals.css'

// Шрифти з кирилицею. next/font хостить їх на нашому ж домені —
// без запитів до Google під час перегляду і з офлайн-кешем через service worker.
const comfortaa = Comfortaa({ subsets: ['cyrillic', 'latin'], variable: '--font-comfortaa', display: 'swap' })
const nunito = Nunito({ subsets: ['cyrillic', 'latin'], variable: '--font-nunito', display: 'swap' })

export const metadata: Metadata = {
  title: 'Для тебе ❤️',
  description: 'Кілька причин, чому я тебе кохаю',
  robots: { index: false, follow: false },
  icons: { icon: '/icons/heart.svg', apple: '/icons/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Для тебе ❤️', statusBarStyle: 'default' },
  other: { 'mobile-web-app-capable': 'yes' },
}

// viewport-fit=cover — контент заходить під «чубчик», відступи беремо з safe-area
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#7A1F3D',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uk" className={`${comfortaa.variable} ${nunito.variable}`}>
      <body>{children}</body>
    </html>
  )
}
