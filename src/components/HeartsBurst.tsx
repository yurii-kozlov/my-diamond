import { motion } from 'framer-motion'
import { useEffect, useMemo } from 'react'

export type Burst = { id: number; x: number; y: number }

/**
 * Кілька маленьких сердечок, що розлітаються з точки свайпу.
 * Анімуються лише transform/opacity — дешево для GPU.
 */
export function HeartsBurst({ burst, onDone }: { burst: Burst; onDone: (id: number) => void }) {
  const hearts = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 9 + Math.random() * 0.5
        const dist = 60 + Math.random() * 70
        return {
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 40, // трохи вгору
          scale: 0.7 + Math.random() * 0.7,
          rotate: (Math.random() - 0.5) * 60,
          emoji: i % 3 === 0 ? '💕' : '❤️',
        }
      }),
    [],
  )

  useEffect(() => {
    const t = setTimeout(() => onDone(burst.id), 900)
    return () => clearTimeout(t)
  }, [burst.id, onDone])

  return (
    <div className="pointer-events-none fixed z-[60]" style={{ left: burst.x, top: burst.y }} aria-hidden>
      {hearts.map((h, i) => (
        <motion.span
          key={i}
          className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl"
          initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotate: 0 }}
          animate={{ x: h.dx, y: h.dy, scale: h.scale, opacity: 0, rotate: h.rotate }}
          transition={{ duration: 0.85, ease: [0.2, 0.7, 0.3, 1] }}
        >
          {h.emoji}
        </motion.span>
      ))}
    </div>
  )
}
