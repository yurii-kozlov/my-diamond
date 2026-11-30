'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { CardsPayload } from './types'
import { fetchCards, isPayload, WrongCodeError } from './lib/api'
import { KEYS, read, remove, write } from './lib/storage'
import { useProgress } from './hooks/useProgress'
import { FloatingHearts } from './components/FloatingHearts'
import { CodeGate } from './components/CodeGate'
import { Welcome } from './components/Welcome'
import { Deck } from './components/Deck'
import { Letter } from './components/Letter'

/**
 * Верхній рівень: доступ за кодом.
 * Код і отримані картки кешуються в localStorage — вдруге вводити код не треба,
 * і після встановлення на головний екран усе працює навіть офлайн.
 */
export default function App() {
  const [code, setCode] = useState<string | null>(() => read<string | null>(KEYS.code, null))
  const [payload, setPayload] = useState<CardsPayload | null>(() => {
    const cached = read<unknown>(KEYS.payload, null)
    return isPayload(cached) ? cached : null
  })
  // Є код, але немає кешу карток — чекаємо на сервер
  const [booting, setBooting] = useState(() => !!code && !payload)

  // Один раз при запуску тихо оновлюємо картки з сервера (раптом тексти змінилися)
  const initialCode = useRef(code)
  useEffect(() => {
    const c = initialCode.current
    if (!c) return
    fetchCards(c)
      .then((p) => {
        write(KEYS.payload, p)
        setPayload(p)
      })
      .catch((err) => {
        if (err instanceof WrongCodeError) {
          // Код на сервері змінили — просимо ввести новий
          remove(KEYS.code)
          remove(KEYS.payload)
          setCode(null)
          setPayload(null)
        }
        // Немає мережі — працюємо з кешем
      })
      .finally(() => setBooting(false))
  }, [])

  function unlock(newCode: string, p: CardsPayload) {
    write(KEYS.code, newCode)
    write(KEYS.payload, p)
    setCode(newCode)
    setPayload(p)
  }

  const unlocked = !!code && !!payload

  return (
    <div className="relative h-full">
      <FloatingHearts />
      <main className="safe-area relative z-10 mx-auto h-full max-w-[430px]">
        {booting ? (
          <Screen key="boot">
            <div className="flex h-full items-center justify-center">
              <div className="heartbeat text-6xl" aria-label="Завантаження">
                ❤️
              </div>
            </div>
          </Screen>
        ) : unlocked ? (
          <Experience key={payload.cards.length} payload={payload} />
        ) : (
          <AnimatePresence mode="wait">
            <Screen key="gate">
              <CodeGate onUnlock={unlock} />
            </Screen>
          </AnimatePresence>
        )}
      </main>
    </div>
  )
}

type Step = 'welcome' | 'deck' | 'letter'

/** Основний флоу після входу: привітання → колода → лист. */
function Experience({ payload }: { payload: CardsPayload }) {
  const { cards, letter, compliments } = payload
  const progress = useProgress(cards.length + 1) // +1 — фінальна картка
  const [step, setStep] = useState<Step>(() =>
    progress.finished ? 'letter' : progress.index > 0 ? 'deck' : 'welcome',
  )
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function handleFinish() {
    progress.finish()
    // Даємо конфеті відіграти, потім плавно переходимо до листа
    timer.current = window.setTimeout(() => setStep('letter'), 1600)
  }

  function handleReplay() {
    progress.reset()
    setStep('welcome')
  }

  return (
    <AnimatePresence mode="wait">
      {step === 'welcome' && (
        <Screen key="welcome">
          <Welcome onStart={() => setStep('deck')} />
        </Screen>
      )}
      {step === 'deck' && (
        <Screen key="deck">
          <Deck
            cards={cards}
            compliments={compliments ?? []}
            index={progress.index}
            onNext={progress.next}
            onBack={progress.back}
            onFinish={handleFinish}
          />
        </Screen>
      )}
      {step === 'letter' && (
        <Screen key="letter">
          <Letter text={letter} onReplay={handleReplay} />
        </Screen>
      )}
    </AnimatePresence>
  )
}

/** Обгортка екрана з м'яким переходом. */
function Screen({ children }: { children: ReactNode }) {
  return (
    <motion.section
      className="h-full"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      {children}
    </motion.section>
  )
}
