import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Card, Dir } from '../types'
import { vibrate } from '../lib/haptics'
import { nextToast } from '../lib/toasts'
import { SwipeCard, type CardCustom } from './SwipeCard'
import { HeartsBurst, type Burst } from './HeartsBurst'
import { Toast, type ToastMsg } from './Toast'
import { FinalCardFace, RunawayButton, fireLoveConfetti } from './FinalCard'
import { Milestone, type MilestoneMsg } from './Milestone'

/** Святкування з компліментом — після кожних N карток. */
const MILESTONE_EVERY = 5

/** М'які градієнти карток — по колу. */
const GRADIENTS = [
  'bg-gradient-to-br from-[#fff1ec] to-[#fbd6d6]',
  'bg-gradient-to-br from-[#fdf0f5] to-[#f3cde0]',
  'bg-gradient-to-br from-[#fff6e9] to-[#f9d9c4]',
  'bg-gradient-to-br from-[#f7f0fb] to-[#e2d1f0]',
  'bg-gradient-to-br from-[#fef3f0] to-[#f6c6c0]',
  'bg-gradient-to-br from-[#f4f5ec] to-[#e6d8c7]',
]

type Item = { kind: 'card'; card: Card } | { kind: 'final' }

type Props = {
  cards: Card[]
  /** Компліменти для святкувань (після 5-ї, 10-ї, … картки). */
  compliments: string[]
  index: number
  onNext: () => void
  onBack: () => void
  /** Свайп вправо на фінальній картці. */
  onFinish: () => void
}

export function Deck({ cards, compliments, index, onNext, onBack, onFinish }: Props) {
  const reduced = useReducedMotion() ?? false
  const areaRef = useRef<HTMLDivElement>(null)
  const dirHistory = useRef<Dir[]>([])
  const toastTimer = useRef<number | undefined>(undefined)
  const idSeq = useRef(0)
  const milestoneTimer = useRef<number | undefined>(undefined)
  // Які святкування вже показані в цій сесії (щоб «назад» → «вперед» їх не повторював)
  const shownMilestones = useRef(new Set<number>())

  const [last, setLast] = useState<Pick<CardCustom, 'action' | 'dir'>>({ action: 'swipe', dir: 'right' })
  const [bursts, setBursts] = useState<Burst[]>([])
  const [toast, setToast] = useState<ToastMsg | null>(null)
  const [finalAccepted, setFinalAccepted] = useState(false)
  const [milestone, setMilestone] = useState<MilestoneMsg | null>(null)

  // Колода: 30 карток + фінальна
  const items = useMemo<Item[]>(() => [...cards.map((card) => ({ kind: 'card' as const, card })), { kind: 'final' }], [cards])
  const isFinal = index >= cards.length
  // Видно верхню картку і дві під нею. Після «так» на фіналі колода порожніє — картка відлітає.
  const visible = finalAccepted ? [] : items.slice(index, index + 3)
  const custom: CardCustom = { ...last, reduced }

  useEffect(
    () => () => {
      window.clearTimeout(toastTimer.current)
      window.clearTimeout(milestoneTimer.current)
    },
    [],
  )

  const centerPoint = useCallback(() => {
    const r = areaRef.current?.getBoundingClientRect()
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 }
  }, [])

  const showToast = useCallback((text: string) => {
    window.clearTimeout(toastTimer.current)
    setToast({ id: ++idSeq.current, text })
    toastTimer.current = window.setTimeout(() => setToast(null), 1500)
  }, [])

  const removeBurst = useCallback((id: number) => setBursts((b) => b.filter((x) => x.id !== id)), [])
  const closeMilestone = useCallback(() => setMilestone(null), [])

  /** Чи щойно пройдена картка — «ювілейна» (5, 10, … але не остання: після неї фінал). */
  function milestoneFor(reached: number): MilestoneMsg | null {
    if (!compliments.length || reached % MILESTONE_EVERY !== 0 || reached >= cards.length) return null
    if (shownMilestones.current.has(reached)) return null
    const text = compliments[(reached / MILESTONE_EVERY - 1) % compliments.length]
    return { id: ++idSeq.current, count: reached, text }
  }

  /** Свайп звичайної картки (жестом або кнопкою). */
  function handleSwipe(dir: Dir, point = centerPoint()) {
    const next = milestoneFor(index + 1)

    if (dir === 'right') {
      if (!reduced) setBursts((b) => [...b, { id: ++idSeq.current, ...point }])
      vibrate(15)
    } else if (!next) {
      showToast(nextToast()) // тост не показуємо, якщо зараз буде святкування
    }

    if (next) {
      shownMilestones.current.add(next.count)
      // Невелика пауза, щоб картка встигла відлетіти
      window.clearTimeout(milestoneTimer.current)
      milestoneTimer.current = window.setTimeout(() => {
        setMilestone(next)
        vibrate([20, 60, 20, 60, 40])
      }, 380)
    }

    dirHistory.current.push(dir)
    setLast({ action: 'swipe', dir })
    onNext()
  }

  /** «Так» на фінальній картці. */
  function handleFinalYes() {
    if (finalAccepted) return
    setLast({ action: 'swipe', dir: 'right' })
    setFinalAccepted(true)
    vibrate([30, 50, 30])
    fireLoveConfetti()
    onFinish()
  }

  function handleBack() {
    if (index === 0 || finalAccepted) return
    setLast({ action: 'undo', dir: dirHistory.current.pop() ?? 'left' })
    onBack()
  }

  const shown = Math.min(index + 1, cards.length)
  const progress = shown / cards.length

  return (
    <div className="relative flex h-full flex-col">
      <Toast toast={toast} />

      {/* Прогрес */}
      <header className="relative z-20 px-7 pt-2">
        <div className="mb-2 flex items-center justify-between font-display text-sm font-bold text-wine/80">
          <span>{isFinal ? '❤️' : 'Причина'}</span>
          <span aria-live="polite">
            {shown} / {cards.length}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-powder">
          <motion.div
            className="h-full origin-left rounded-full bg-wine"
            initial={false}
            animate={{ scaleX: progress }}
            transition={{ type: 'spring', stiffness: 200, damping: 30 }}
          />
        </div>
      </header>

      {/* Колода */}
      <div ref={areaRef} className="relative grid flex-1 place-items-center pb-6" style={{ touchAction: 'none' }}>
        <AnimatePresence initial={false} custom={custom}>
          {visible
            .map((item, depth) => {
              if (item.kind === 'final') {
                return (
                  <SwipeCard key="final" depth={depth} custom={custom} allowLeft={false} onSwipe={handleFinalYes}>
                    <FinalCardFace />
                  </SwipeCard>
                )
              }
              const { card } = item
              return (
                <SwipeCard
                  key={card.id}
                  depth={depth}
                  custom={custom}
                  onSwipe={handleSwipe}
                  className={GRADIENTS[(card.id - 1) % GRADIENTS.length]}
                >
                  <CardFace card={card} />
                </SwipeCard>
              )
            })
            // Нижні картки рендеримо першими, верхню — останньою
            .reverse()}
        </AnimatePresence>
      </div>

      {/* Кнопки */}
      <footer className="relative z-[80] flex flex-col items-center gap-3 pb-2">
        <div className="flex items-center justify-center gap-10">
          {isFinal ? (
            <RunawayButton />
          ) : (
            <RoundButton label="Все одно правда" onClick={() => handleSwipe('left')}>
              😏
            </RoundButton>
          )}
          <RoundButton
            label="Так"
            accent
            onClick={() => (isFinal ? handleFinalYes() : handleSwipe('right'))}
          >
            ❤️
          </RoundButton>
        </div>
        <button
          type="button"
          onClick={handleBack}
          disabled={index === 0 || finalAccepted}
          className="min-h-11 rounded-full px-5 text-sm font-semibold text-wine/80 transition-opacity active:bg-powder/60 disabled:opacity-30"
        >
          ↩️ назад
        </button>
      </footer>

      <Milestone milestone={milestone} total={cards.length} onClose={closeMilestone} />

      {bursts.map((b) => (
        <HeartsBurst key={b.id} burst={b} onDone={removeBurst} />
      ))}
    </div>
  )
}

/** Вміст звичайної картки: велике емодзі, заголовок, текст. */
function CardFace({ card }: { card: Card }) {
  return (
    <div className="flex h-full flex-col items-center px-7 pt-[12%] pb-8 text-center">
      <div className="mb-6 text-[88px] leading-none drop-shadow-sm" aria-hidden>
        {card.emoji}
      </div>
      <h2 className="mb-4 font-display text-[26px] leading-tight font-bold text-wine">{card.title}</h2>
      <p className="text-[18px] leading-relaxed text-ink/90">{card.text}</p>
    </div>
  )
}

/** Велика кругла кнопка (64×64 — більше мінімальних 56). */
function RoundButton({
  children,
  label,
  accent = false,
  onClick,
}: {
  children: ReactNode
  label: string
  accent?: boolean
  onClick: () => void
}) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      onClick={onClick}
      whileTap={{ scale: 0.88 }}
      className={`flex h-16 w-16 items-center justify-center rounded-full text-3xl shadow-card ${
        accent ? 'bg-wine' : 'bg-white'
      }`}
    >
      {children}
    </motion.button>
  )
}
