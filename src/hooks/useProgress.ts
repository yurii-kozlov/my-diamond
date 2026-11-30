import { useCallback, useState } from 'react'
import { KEYS, read, write } from '../lib/storage'

/**
 * Прогрес у localStorage: індекс поточної картки і чи пройдено фінал.
 * Якщо вона закриє вкладку і повернеться — продовжить з того самого місця.
 *
 * `total` — кількість позицій у колоді, включно з фінальною карткою
 * (тобто cards.length + 1). Індекс cards.length — це фінальна картка.
 */
export function useProgress(total: number) {
  const [index, setIndexState] = useState(() => clamp(read<number>(KEYS.index, 0), 0, total - 1))
  const [finished, setFinishedState] = useState(() => read<boolean>(KEYS.finished, false))

  const setIndex = useCallback(
    (updater: (i: number) => number) => {
      setIndexState((prev) => {
        const next = clamp(updater(prev), 0, total - 1)
        write(KEYS.index, next)
        return next
      })
    },
    [total],
  )

  const next = useCallback(() => setIndex((i) => i + 1), [setIndex])
  const back = useCallback(() => setIndex((i) => i - 1), [setIndex])

  const finish = useCallback(() => {
    write(KEYS.finished, true)
    setFinishedState(true)
  }, [])

  /** «Переглянути ще раз»: на початок, фінал не пройдено. Код лишається. */
  const reset = useCallback(() => {
    write(KEYS.index, 0)
    write(KEYS.finished, false)
    setIndexState(0)
    setFinishedState(false)
  }, [])

  return { index, finished, next, back, finish, reset }
}

function clamp(n: number, min: number, max: number) {
  if (!Number.isFinite(n)) return min
  return Math.min(Math.max(Math.round(n), min), Math.max(min, max))
}
