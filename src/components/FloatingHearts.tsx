import type { CSSProperties } from 'react'

/**
 * Фонові сердечка, що повільно пливуть угору. Чистий CSS (transform/opacity),
 * лише 10 елементів — батарею не садить. При prefers-reduced-motion — вимкнено.
 */
const HEARTS = [
  { left: 6, size: 18, duration: 26, delay: -3, drift: 30, opacity: 0.14 },
  { left: 18, size: 12, duration: 32, delay: -18, drift: -20, opacity: 0.1 },
  { left: 29, size: 22, duration: 29, delay: -9, drift: 25, opacity: 0.12 },
  { left: 41, size: 14, duration: 35, delay: -25, drift: -30, opacity: 0.1 },
  { left: 52, size: 20, duration: 27, delay: -14, drift: 20, opacity: 0.13 },
  { left: 63, size: 11, duration: 33, delay: -4, drift: -15, opacity: 0.1 },
  { left: 72, size: 24, duration: 30, delay: -21, drift: 35, opacity: 0.12 },
  { left: 83, size: 15, duration: 28, delay: -11, drift: -25, opacity: 0.11 },
  { left: 92, size: 19, duration: 34, delay: -28, drift: 15, opacity: 0.13 },
  { left: 12, size: 16, duration: 31, delay: -16, drift: -10, opacity: 0.1 },
]

export function FloatingHearts() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {HEARTS.map((h, i) => (
        <span
          key={i}
          className="floating-heart text-rose"
          style={
            {
              left: `${h.left}%`,
              fontSize: h.size,
              animationDuration: `${h.duration}s`,
              animationDelay: `${h.delay}s`,
              '--heart-drift': `${h.drift}px`,
              '--heart-opacity': h.opacity,
            } as CSSProperties
          }
        >
          ♥
        </span>
      ))}
    </div>
  )
}
