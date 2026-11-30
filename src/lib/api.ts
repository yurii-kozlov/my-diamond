import type { CardsPayload } from '../types'

/** Кидається, коли сервер відповів 401 — код неправильний. */
export class WrongCodeError extends Error {
  constructor() {
    super('Wrong code')
    this.name = 'WrongCodeError'
  }
}

/** Перевіряє, що дані мають очікувану форму (і кеш, і відповідь сервера). */
export function isPayload(x: unknown): x is CardsPayload {
  if (!x || typeof x !== 'object') return false
  const p = x as Partial<CardsPayload>
  return (
    typeof p.letter === 'string' &&
    (p.compliments === undefined ||
      (Array.isArray(p.compliments) && p.compliments.every((c) => typeof c === 'string'))) &&
    Array.isArray(p.cards) &&
    p.cards.length > 0 &&
    p.cards.every(
      (c) =>
        c &&
        typeof c.id === 'number' &&
        typeof c.emoji === 'string' &&
        typeof c.title === 'string' &&
        typeof c.text === 'string',
    )
  )
}

/** Надсилає код на сервер і повертає картки + лист. */
export async function fetchCards(code: string): Promise<CardsPayload> {
  const res = await fetch('/api/cards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
    cache: 'no-store',
  })
  if (res.status === 401) throw new WrongCodeError()
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data: unknown = await res.json()
  if (!isPayload(data)) throw new Error('Unexpected response')
  return data
}
