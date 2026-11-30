/** Грайливі тости при свайпі вліво — показуються по черзі. */
const PHRASES = [
  'Не погоджуєшся? Все одно правда 😏',
  'Можеш свайпати куди хочеш, а я все одно тебе кохаю ❤️',
  'Ліво теж рахується 😄',
]

let counter = 0

export function nextToast(): string {
  const text = PHRASES[counter % PHRASES.length]
  counter += 1
  return text
}
