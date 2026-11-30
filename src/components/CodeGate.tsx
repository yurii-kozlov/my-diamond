import { motion, useAnimationControls } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { fetchCards, WrongCodeError } from '../lib/api'
import type { CardsPayload } from '../types'

type Props = { onUnlock: (code: string, payload: CardsPayload) => void }

/**
 * Перший екран: вхід за кодом. Код перевіряє сервер (/api/cards),
 * тож без правильного коду тексти карток у браузер не потрапляють.
 */
export function CodeGate({ onUnlock }: Props) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const shake = useAnimationControls()

  async function submit(e: FormEvent) {
    e.preventDefault()
    const value = code.trim()
    if (value.length < 4 || loading) return
    setLoading(true)
    setError(null)
    try {
      const payload = await fetchCards(value)
      onUnlock(value, payload)
    } catch (err) {
      setError(
        err instanceof WrongCodeError
          ? 'Хм, не те 😏 Підказка: наша перша кава ☕'
          : 'Немає зв’язку 🙈 Перевір інтернет і спробуй ще раз',
      )
      // Ніжний «трус» поля
      shake.start({ x: [0, -10, 10, -7, 7, -3, 0], transition: { duration: 0.45 } })
      setLoading(false)
    }
  }

  return (
    <div className="flex h-full flex-col items-center justify-center px-8 text-center">
      <div className="mb-6 text-6xl" aria-hidden>
        🔐
      </div>
      <h1 className="mb-2 font-display text-2xl font-bold text-wine">Тут дещо особисте</h1>
      <p className="mb-8 text-base text-ink/70">Введи наш секретний код 💌</p>

      <form onSubmit={submit} className="flex w-full max-w-xs flex-col items-center gap-4">
        <motion.input
          animate={shake}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={8}
          value={code}
          onChange={(e) => {
            setCode(e.target.value.replace(/\s/g, ''))
            setError(null)
          }}
          placeholder="••••"
          aria-label="Код"
          aria-invalid={!!error}
          className={`h-16 w-full rounded-[20px] border-2 bg-white text-center font-display text-3xl tracking-[0.4em] text-wine shadow-card outline-none placeholder:text-blush focus:border-rose ${
            error ? 'border-rose' : 'border-powder'
          }`}
        />

        <p className="min-h-12 text-[15px] leading-snug font-semibold text-rose" role="alert">
          {error}
        </p>

        <motion.button
          type="submit"
          whileTap={{ scale: 0.96 }}
          disabled={code.trim().length < 4 || loading}
          className="h-14 w-full rounded-full bg-wine font-display text-lg font-bold text-cream shadow-card transition-opacity disabled:opacity-40"
        >
          {loading ? 'Перевіряю…' : 'Відкрити ❤️'}
        </motion.button>
      </form>
    </div>
  )
}
