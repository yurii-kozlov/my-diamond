import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo } from 'react'

export type MilestoneMsg = { id: number; count: number; text: string }

/** Скільки показуємо святкування, якщо вона не торкнулась екрана. */
const AUTO_CLOSE_MS = 3400

type Props = {
  milestone: MilestoneMsg | null
  total: number
  onClose: () => void
}

/**
 * Маленьке святкування після кожних 5 карток: серце-бейдж, що вистрибує,
 * комплімент, сердечка, що спливають угору. Закривається само або по дотику.
 * Анімуються лише transform/opacity.
 */
export function Milestone({ milestone, total, onClose }: Props) {
  const reduced = useReducedMotion() ?? false

  useEffect(() => {
    if (!milestone) return
    const t = window.setTimeout(onClose, AUTO_CLOSE_MS)
    return () => window.clearTimeout(t)
  }, [milestone, onClose])

  return (
    <AnimatePresence>
      {milestone && (
        <motion.div
          key={milestone.id}
          role="dialog"
          aria-live="polite"
          aria-label={milestone.text}
          className="fixed inset-0 z-[85] flex items-center justify-center overflow-hidden bg-cream/85 px-8"
          style={{ touchAction: 'none' }}
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: 'none', transition: { duration: 0.3 } }}
        >
          {!reduced && <RisingHearts />}

          <motion.div
            className="relative w-full max-w-[340px] rounded-[28px] bg-white px-7 pt-16 pb-8 text-center shadow-card"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 40, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
            exit={
              reduced
                ? { opacity: 0, transition: { duration: 0.2 } }
                : { opacity: 0, scale: 0.92, y: -24, transition: { duration: 0.25, ease: 'easeIn' } }
            }
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          >
            {/* Бейдж, що вистрибує над карткою */}
            <motion.div
              className="absolute -top-12 left-1/2 flex h-24 w-24 -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-br from-powder to-blush shadow-card"
              initial={reduced ? false : { scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 420, damping: 11 }}
            >
              <span className="heartbeat text-5xl leading-none" aria-hidden>
                🥰
              </span>
              {!reduced && <BadgeSparkles />}
            </motion.div>

            <motion.p
              className="font-display text-sm font-bold tracking-wide text-rose"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
            >
              Вже {milestone.count} з {total} 💫
            </motion.p>
            <motion.p
              className="mt-3 font-display text-[23px] leading-snug font-bold text-wine"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.35, type: 'spring', stiffness: 220, damping: 20 }}
            >
              {milestone.text}
            </motion.p>
            <motion.p
              className="mt-5 text-sm text-ink/45"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.3 }}
            >
              Торкнись, щоб гортати далі
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Сердечка, що спливають знизу екрана за карткою. */
function RisingHearts() {
  const hearts = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        left: 4 + Math.random() * 92,
        size: 16 + Math.random() * 18,
        delay: Math.random() * 1.2,
        duration: 2.4 + Math.random() * 1.4,
        drift: (Math.random() - 0.5) * 60,
        emoji: ['❤️', '💕', '💖', '🩷'][i % 4],
      })),
    [],
  )
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {hearts.map((h, i) => (
        <motion.span
          key={i}
          className="absolute bottom-0"
          style={{ left: `${h.left}%`, fontSize: h.size }}
          initial={{ y: 40, x: 0, opacity: 0, scale: 0.6 }}
          animate={{ y: '-105dvh', x: h.drift, opacity: [0, 0.9, 0.9, 0], scale: 1 }}
          transition={{ delay: h.delay, duration: h.duration, ease: 'easeOut' }}
        >
          {h.emoji}
        </motion.span>
      ))}
    </div>
  )
}

/** Іскорки, що розлітаються від бейджа, коли він з'являється. */
function BadgeSparkles() {
  const sparks = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 8
        return { dx: Math.cos(angle) * 72, dy: Math.sin(angle) * 72, emoji: i % 2 ? '✨' : '💗' }
      }),
    [],
  )
  return (
    <>
      {sparks.map((s, i) => (
        <motion.span
          key={i}
          className="pointer-events-none absolute text-lg"
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.3 }}
          animate={{ x: s.dx, y: s.dy, opacity: [0, 1, 0], scale: 1 }}
          transition={{ delay: 0.3, duration: 0.9, ease: 'easeOut' }}
          aria-hidden
        >
          {s.emoji}
        </motion.span>
      ))}
    </>
  )
}
