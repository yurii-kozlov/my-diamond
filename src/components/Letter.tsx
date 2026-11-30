import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { canPromptInstall, isIOS, isStandalone, promptInstall } from '../lib/install'

type Stage = 'closed' | 'open' | 'letter'

type Props = { text: string; onReplay: () => void }

/**
 * Фінальний лист: спершу конверт, клапан відкривається (flip),
 * потім лист «розгортається» (scale + легкий поворот).
 */
export function Letter({ text, onReplay }: Props) {
  const reduced = useReducedMotion() ?? false
  const [stage, setStage] = useState<Stage>(reduced ? 'letter' : 'closed')
  const [sheetOpen, setSheetOpen] = useState(false)
  const [standalone] = useState(isStandalone)

  // Автоматична послідовність: закритий → відкритий → лист
  useEffect(() => {
    if (stage === 'closed') {
      const t = setTimeout(() => setStage('open'), 900)
      return () => clearTimeout(t)
    }
    if (stage === 'open') {
      const t = setTimeout(() => setStage('letter'), 900)
      return () => clearTimeout(t)
    }
  }, [stage])

  async function handleSave() {
    // Android Chrome: системний діалог встановлення, якщо доступний
    if (canPromptInstall()) {
      await promptInstall()
      return
    }
    setSheetOpen(true)
  }

  return (
    <div className="flex h-full flex-col items-center justify-center px-5">
      <AnimatePresence mode="wait">
        {stage !== 'letter' ? (
          <motion.button
            key="envelope"
            type="button"
            aria-label="Відкрити лист"
            onClick={() => setStage(stage === 'closed' ? 'open' : 'letter')}
            className="relative aspect-[1.45] w-[80%] max-w-[340px]"
            style={{ perspective: 900 }}
            initial={{ opacity: 0, scale: 0.6, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, y: 60, scale: 0.9, transition: { duration: 0.35 } }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
          >
            {/* задня стінка */}
            <div className="absolute inset-0 z-0 rounded-[22px] bg-[#e9a3b5] shadow-card" />
            {/* краєчок листа всередині */}
            <motion.div
              className="absolute inset-x-[8%] top-[10%] bottom-[12%] z-[1] rounded-xl bg-[#fffdfb]"
              animate={{ y: stage === 'open' ? '-28%' : '0%' }}
              transition={{ delay: 0.35, type: 'spring', stiffness: 160, damping: 20 }}
            />
            {/* передня «кишеня» конверта */}
            <div
              className="absolute inset-0 z-[2] rounded-[22px] bg-[#f3bfcb]"
              style={{ clipPath: 'polygon(0 0, 50% 58%, 100% 0, 100% 100%, 0 100%)' }}
            />
            {/* клапан, що відкривається */}
            {/* Після половини оберту клапан ховається за лист (zIndex), щоб лист «виїжджав» поверх нього */}
            <motion.div
              className="absolute inset-x-0 top-0 h-[62%] origin-top rounded-t-[22px] bg-[#d98aa0]"
              style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
              initial={{ rotateX: 0, zIndex: 3 }}
              animate={stage === 'open' ? { rotateX: 180, zIndex: 0 } : { rotateX: 0, zIndex: 3 }}
              transition={{
                rotateX: { duration: 0.6, ease: [0.4, 0, 0.2, 1] },
                zIndex: { delay: 0.3, duration: 0 },
              }}
            />
            {/* печатка-сердечко */}
            <motion.div
              className="absolute top-[48%] left-1/2 z-[4] -translate-x-1/2 -translate-y-1/2 text-4xl"
              animate={{ opacity: stage === 'open' ? 0 : 1, scale: stage === 'open' ? 0.5 : 1 }}
              aria-hidden
            >
              💌
            </motion.div>
          </motion.button>
        ) : (
          <motion.div
            key="letter"
            className="flex w-full max-w-[390px] flex-col items-center gap-5"
            style={{ perspective: 1000 }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7, rotateX: 60, y: 40 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
            transition={reduced ? { duration: 0.4 } : { type: 'spring', stiffness: 140, damping: 18 }}
          >
            <article className="max-h-[62dvh] w-full overflow-y-auto overscroll-contain rounded-[28px] bg-[#fffdfb] px-7 py-8 shadow-card" style={{ touchAction: 'pan-y' }}>
              <div className="mb-4 text-center text-4xl" aria-hidden>
                💌
              </div>
              <p className="text-[18px] leading-relaxed whitespace-pre-line text-ink">{text}</p>
            </article>

            <div className="flex w-full flex-col gap-3 px-2">
              {!standalone && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSave}
                  className="h-14 rounded-full bg-wine font-display text-base font-bold text-cream shadow-card"
                >
                  Зберегти на головний екран 📲
                </motion.button>
              )}
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={onReplay}
                className="h-14 rounded-full border-2 border-wine/30 bg-white/70 font-display text-base font-bold text-wine"
              >
                Переглянути ще раз ↩️
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <InstallSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </div>
  )
}

/** Коротка інструкція «Додати на головний екран». */
function InstallSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ios = isIOS()
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[90] bg-ink/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-label="Як додати на головний екран"
            className="fixed inset-x-0 bottom-0 z-[95] mx-auto max-w-[430px] rounded-t-[28px] bg-cream px-7 pt-6 shadow-card"
            style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 20px)' }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          >
            <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-blush" />
            <h3 className="mb-4 text-center font-display text-xl font-bold text-wine">Збережи собі ❤️</h3>
            <ol className="mb-6 space-y-3 text-[17px] text-ink">
              {ios ? (
                <>
                  <li>
                    1. Натисни <b>«Поділитися»</b> <span aria-hidden>⬆️</span> внизу Safari
                  </li>
                  <li>
                    2. Обери <b>«На початковий екран»</b> <span aria-hidden>➕</span>
                  </li>
                  <li>
                    3. Натисни <b>«Додати»</b>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    1. Відкрий меню браузера <b>⋮</b>
                  </li>
                  <li>
                    2. Обери <b>«Додати на головний екран»</b>
                  </li>
                  <li>
                    3. Підтверди <b>«Додати»</b>
                  </li>
                </>
              )}
            </ol>
            <button
              type="button"
              onClick={onClose}
              className="mb-2 h-14 w-full rounded-full bg-wine font-display text-base font-bold text-cream"
            >
              Зрозуміло
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
