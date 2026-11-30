/** Одна картка-причина. Тексти приходять з /api/cards і не лежать у бандлі. */
export type Card = { id: number; emoji: string; title: string; text: string }

/** Відповідь /api/cards після правильного коду. */
export type CardsPayload = {
  cards: Card[]
  letter: string
  /** Компліменти після кожних 5 карток. Необов'язкові — у старому кеші їх може не бути. */
  compliments?: string[]
}

export type Dir = 'left' | 'right'
