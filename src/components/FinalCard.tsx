import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { useRef, useState } from 'react'

/**
 * Фінальна картка «Свайпни вправо, якщо ти моя».
 * Сама картка рендериться через <SwipeCard allowLeft={false}> у Deck —
 * тут лише її «обличчя», кнопка 😏, що тікає, і конфеті.
 */
export function FinalCardFace() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 bg-gradient-to-br from-[#fbe3e8] via-[#f6c9d3] to-[#e9a3b5] px-8 text-center">
      <div className="heartbeat text-8xl leading-none drop-shadow-sm" aria-hidden>
        ❤️
      </div>
      <h2 className="font-display text-[26px] leading-snug font-bold text-wine">Свайпни вправо, якщо ти моя</h2>
      <p className="text-base font-semibold text-ink/70">Тільки вправо 😉</p>
    </div>
  )
}

const MAX_ATTEMPTS = 3

/**
 * Кнопка 😏, яка «тікає», коли до неї тягнуться пальцем
 * (pointerdown / pointerenter). Після 3 спроб зникає з написом «Варіантів немає 😄».
 */
export function RunawayButton() {
  const ref = useRef<HTMLButtonElement>(null)
  const origin = useRef<{ x: number; y: number } | null>(null)
  const lastJump = useRef(0)
  const [attempts, setAttempts] = useState(0)
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  function flee() {
    // pointerenter і pointerdown приходять майже одночасно при дотику — рахуємо як одну спробу
    const now = performance.now()
    if (now - lastJump.current < 300) return
    lastJump.current = now

    const el = ref.current
    if (!el) return
    if (!origin.current) {
      const r = el.getBoundingClientRect()
      origin.current = { x: r.left, y: r.top }
    }

    const size = 64
    const pad = 24
    const vw = window.innerWidth
    const vh = window.innerHeight
    // Нова випадкова позиція в межах екрана, подалі від поточної
    let tx = 0
    let ty = 0
    for (let i = 0; i < 10; i++) {
      tx = pad + Math.random() * (vw - size - pad * 2)
      ty = pad + 40 + Math.random() * (vh - size - pad * 2 - 80)
      const cur = { x: origin.current.x + offset.x, y: origin.current.y + offset.y }
      if (Math.hypot(tx - cur.x, ty - cur.y) > 160) break
    }
    setOffset({ x: tx - origin.current.x, y: ty - origin.current.y })
    setAttempts((a) => a + 1)
  }

  const gone = attempts >= MAX_ATTEMPTS

  return (
    <div className="relative flex h-16 w-16 items-center justify-center">
      <AnimatePresence mode="popLayout">
        {gone ? (
          <motion.span
            key="none"
            className="absolute w-24 text-center text-sm leading-tight font-bold text-wine"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            Варіантів немає 😄
          </motion.span>
        ) : (
          <motion.button
            key="btn"
            ref={ref}
            type="button"
            aria-label="Ні"
            className="z-[80] flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl shadow-card"
            style={{ touchAction: 'none' }}
            animate={{ x: offset.x, y: offset.y }}
            exit={{ opacity: 0, scale: 0.3, transition: { duration: 0.25 } }}
            transition={{ type: 'spring', stiffness: 500, damping: 26 }}
            onPointerEnter={flee}
            onPointerDown={(e) => {
              e.preventDefault()
              flee()
            }}
            onClick={(e) => e.preventDefault()}
          >
            😏
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Повноекранний вибух сердечок і конфеті. */
export function fireLoveConfetti() {
  const heart = confetti.shapeFromText({ text: '❤️', scalar: 2 })
  const pink = confetti.shapeFromText({ text: '💕', scalar: 2 })
  const colors = ['#7A1F3D', '#C2405F', '#F2B8C2', '#F8D9DD', '#FFFFFF']
  const common = { disableForReducedMotion: true, zIndex: 100 }

  // Центральний вибух сердечок
  confetti({ ...common, particleCount: 40, spread: 100, startVelocity: 45, origin: { y: 0.55 }, shapes: [heart, pink], scalar: 2 })
  // Звичайне конфеті
  confetti({ ...common, particleCount: 90, spread: 120, startVelocity: 38, origin: { y: 0.6 }, colors })

  // Ще кілька залпів з боків протягом секунди
  const end = Date.now() + 1000
  const frame = () => {
    confetti({ ...common, particleCount: 4, angle: 60, spread: 55, origin: { x: 0, y: 0.7 }, colors, shapes: ['circle'] })
    confetti({ ...common, particleCount: 4, angle: 120, spread: 55, origin: { x: 1, y: 0.7 }, colors, shapes: ['circle'] })
    confetti({ ...common, particleCount: 1, angle: 90, spread: 160, startVelocity: 30, origin: { x: Math.random(), y: 0.3 }, shapes: [heart], scalar: 2 })
    if (Date.now() < end) requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
