'use client'

import dynamic from 'next/dynamic'
import { useEffect } from 'react'

/** Серце, яке видно, поки завантажується застосунок. */
function Loader() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="heartbeat text-6xl" aria-label="Завантаження">
        ❤️
      </div>
    </div>
  )
}

// Застосунок читає localStorage уже під час першого рендера, тому рендеримо
// його лише в браузері — так немає розбіжностей гідрації.
const App = dynamic(() => import('@/App'), { ssr: false, loading: Loader })

export default function ClientApp() {
  useEffect(() => {
    // Service worker лише в продакшені — у dev він заважав би гарячому оновленню
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then(() => navigator.serviceWorker.ready)
        .then((reg) => {
          // Файли, завантажені ще до активації SW, у кеш не потрапили — передаємо їх списком
          const urls = performance
            .getEntriesByType('resource')
            .map((e) => e.name)
            .filter((u) => u.startsWith(location.origin + '/_next/static/'))
          reg.active?.postMessage({ type: 'CACHE_URLS', urls })
        })
        .catch(() => {
          /* без офлайн-режиму все одно працює */
        })
    }
  }, [])

  return <App />
}
