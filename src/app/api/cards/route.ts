/**
 * POST /api/cards — віддає картки й лист лише за правильним кодом.
 *
 *   POST { "code": "1234" }  → 200 { cards, letter, compliments }
 *   неправильний код          → 401
 *   ACCESS_CODE не задано     → 500
 *   (інші методи Next.js сам відхиляє з 405; POST-обробники ніколи не кешуються)
 */
import { timingSafeEqual } from 'node:crypto'
import { CARDS, COMPLIMENTS, LETTER } from '@/server/cards'

const noStore = { 'Cache-Control': 'no-store' }

/** Порівняння за сталий час, щоб не можна було вгадувати код по таймінгу. */
function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a)
  const bb = Buffer.from(b)
  if (ab.length !== bb.length) {
    timingSafeEqual(bb, bb) // вирівнюємо час виконання
    return false
  }
  return timingSafeEqual(ab, bb)
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function POST(req: Request) {
  const expected = process.env.ACCESS_CODE?.trim()
  if (!expected) {
    return Response.json({ error: 'ACCESS_CODE is not configured' }, { status: 500, headers: noStore })
  }

  let code = ''
  try {
    const body = (await req.json()) as { code?: unknown }
    code = String(body?.code ?? '').trim()
  } catch {
    /* порожнє або не-JSON тіло — вважаємо неправильним кодом */
  }

  if (!code || !safeEqual(code, expected)) {
    await sleep(400) // невелика затримка ускладнює перебір
    return Response.json({ error: 'Wrong code' }, { status: 401, headers: noStore })
  }

  return Response.json({ cards: CARDS, letter: LETTER, compliments: COMPLIMENTS }, { headers: noStore })
}
