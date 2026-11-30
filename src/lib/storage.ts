/** Безпечна робота з localStorage (приватний режим Safari може кидати винятки). */
export const KEYS = {
  code: 'swipe:code',
  payload: 'swipe:payload',
  index: 'swipe:index',
  finished: 'swipe:finished',
} as const

export function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* сховище недоступне — просто не зберігаємо */
  }
}

export function remove(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}
