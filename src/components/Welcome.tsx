import { motion } from 'framer-motion'

/** Вітальний екран після введення коду. */
export function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-8 text-center">
      <div className="heartbeat mb-8 text-[96px] leading-none" aria-hidden>
        ❤️
      </div>
      <h1 className="mb-4 font-display text-[28px] leading-snug font-bold text-wine">Привіт, моя хороша ❤️</h1>
      <p className="mb-10 text-lg leading-relaxed text-ink/80">
        Тут кілька причин, чому я тебе кохаю. Свайпай вправо або вліво, щоб гортати 💌
      </p>
      <motion.button
        type="button"
        onClick={onStart}
        whileTap={{ scale: 0.96 }}
        className="h-14 w-full max-w-xs rounded-full bg-wine font-display text-lg font-bold text-cream shadow-card"
      >
        Почати
      </motion.button>
    </div>
  )
}
