/** Вібрація, якщо пристрій її підтримує (Android Chrome; iOS Safari — ні). */
export function vibrate(pattern: number | number[]): void {
  try {
    navigator.vibrate?.(pattern)
  } catch {
    /* ignore */
  }
}
