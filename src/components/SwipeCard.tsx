import type { ReactNode } from 'react'
import { animate, motion, useMotionValue, useTransform, type PanInfo, type Variants } from 'framer-motion'
import type { Dir } from '../types'

/** Пороги свайпу зі специфікації. */
const SWIPE_OFFSET = 120
const SWIPE_VELOCITY = 500

/**
 * Дані для варіантів анімації.
 * - Для картки, що з'являється, — береться з її власного `custom`.
 * - Для картки, що зникає, — з `custom` у <AnimatePresence> (бо пропси
 *   видаленого елемента вже не оновлюються).
 */
export type CardCustom = {
  /** Що сталося останнім: свайп уперед чи «назад». */
  action: 'swipe' | 'undo'
  /** Напрямок останнього свайпу (або напрямок, з якого повертається картка). */
  dir: Dir
  reduced: boolean
  /** Чи це верхня картка (важливо лише для появи). */
  isTop?: boolean
}

const offscreen = () => Math.max(window.innerWidth, 480) + 160

export const cardVariants: Variants = {
  // Поява картки
  enter: ({ action, dir, reduced, isTop }: CardCustom) => {
    if (reduced) return { opacity: 0 }
    // «Назад» — картка прилітає з того боку, куди її свайпнули
    if (action === 'undo' && isTop) return { x: dir === 'right' ? offscreen() : -offscreen(), opacity: 1 }
    // Нова картка знизу стосу — м'яко проявляється
    return { opacity: 0, scale: 0.8, y: 60 }
  },
  // Зникнення картки
  exit: ({ action, dir, reduced }: CardCustom) => {
    if (reduced) return { opacity: 0, transition: { duration: 0.25 } }
    if (action === 'undo') {
      // при «назад» зникає нижня картка стосу
      return { opacity: 0, scale: 0.8, y: 60, transition: { duration: 0.2 } }
    }
    // свайп: картка відлітає за межі екрана
    return {
      x: dir === 'right' ? offscreen() : -offscreen(),
      zIndex: 50,
      pointerEvents: 'none',
      transition: { type: 'tween', duration: 0.42, ease: [0.25, 0.8, 0.4, 1] },
    }
  },
}

type Props = {
  /** 0 — верхня картка, 1 і 2 — під нею. */
  depth: number
  custom: CardCustom
  /** На фінальній картці свайп уліво заборонений. */
  allowLeft?: boolean
  onSwipe: (dir: Dir, point: { x: number; y: number }) => void
  className?: string
  children: ReactNode
}

/**
 * Картка з drag по осі X. Поворот залежить від зсуву, під час drag
 * проявляються мітки «❤️ ТАК» / «😏 ВСЕ ОДНО ПРАВДА».
 * Недостатній свайп — пружне повернення на місце.
 */
export function SwipeCard({ depth, custom, allowLeft = true, onSwipe, className = '', children }: Props) {
  const isTop = depth === 0
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-240, 240], [-14, 14])
  const yesOpacity = useTransform(x, [20, SWIPE_OFFSET], [0, 1])
  const noOpacity = useTransform(x, [-SWIPE_OFFSET, -20], [1, 0])

  function handleDragEnd(_: unknown, info: PanInfo) {
    const { offset, velocity, point } = info
    const fast = Math.abs(velocity.x) > SWIPE_VELOCITY
    const far = Math.abs(offset.x) > SWIPE_OFFSET
    // Напрямок: при швидкому кидку — за швидкістю, інакше — за зсувом
    const dx = fast ? velocity.x : offset.x
    const dir: Dir = dx > 0 ? 'right' : 'left'

    if ((fast || far) && (dir === 'right' || allowLeft)) {
      onSwipe(dir, point)
      return
    }
    // Пружно повертаємось на місце
    animate(x, 0, { type: 'spring', stiffness: 420, damping: 28 })
  }

  return (
    <motion.div
      className={`no-select relative col-start-1 row-start-1 flex h-[60dvh] max-h-[560px] min-h-[340px] w-[85%] flex-col overflow-hidden rounded-[28px] shadow-card ${className}`}
      style={{
        x,
        rotate,
        zIndex: 10 - depth,
        touchAction: 'none',
        willChange: isTop ? 'transform' : undefined,
      }}
      custom={{ ...custom, isTop }}
      variants={cardVariants}
      initial="enter"
      exit="exit"
      animate={{
        x: 0,
        opacity: depth > 2 ? 0 : 1,
        scale: 1 - depth * 0.05,
        y: depth * 22,
        transition: { type: 'spring', stiffness: 300, damping: 30 },
      }}
      drag={isTop ? 'x' : false}
      dragMomentum={false}
      // Вліво на фінальній картці — сильний опір, щоб було зрозуміло: туди не можна.
      // Звичайні картки без обмежень: повернення/виліт керуємо самі в handleDragEnd.
      dragConstraints={allowLeft ? undefined : { left: 0 }}
      dragElastic={allowLeft ? undefined : { left: 0.15 }}
      onDragEnd={handleDragEnd}
      aria-hidden={!isTop}
    >
      {children}

      {/* Мітки під час drag */}
      {isTop && (
        <>
          <motion.div
            className="pointer-events-none absolute top-6 left-5 -rotate-12 rounded-2xl border-[3px] border-wine bg-white/70 px-3 py-1 font-display text-lg font-bold text-wine"
            style={{ opacity: yesOpacity }}
          >
            ❤️ ТАК
          </motion.div>
          {allowLeft && (
            <motion.div
              className="pointer-events-none absolute top-6 right-5 max-w-[60%] rotate-12 rounded-2xl border-[3px] border-ink/70 bg-white/70 px-3 py-1 text-center font-display text-base leading-tight font-bold text-ink"
              style={{ opacity: noOpacity }}
            >
              😏 ВСЕ ОДНО ПРАВДА
            </motion.div>
          )}
        </>
      )}
    </motion.div>
  )
}
