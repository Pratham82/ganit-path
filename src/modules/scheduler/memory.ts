import { createEmptyCard, fsrs, Rating, type CardInput } from 'ts-fsrs';

/* FSRS estimates how long a memory lasts and picks the gap at which you'd still have a 90% chance of recall. */
const engine = fsrs({ request_retention: 0.9, enable_short_term: false, enable_fuzz: false, maximum_interval: 365 });
export type Recall = 'forgot' | 'hard' | 'good' | 'easy';
const GRADE = { forgot: Rating.Again, hard: Rating.Hard, good: Rating.Good, easy: Rating.Easy } as const;

export function remember(card: CardInput | null, recall: Recall, now: Date): { card: CardInput; days: number } {
  const next = engine.next(card ?? createEmptyCard(now), now, GRADE[recall]).card;
  return { card: JSON.parse(JSON.stringify(next)) as CardInput, days: Math.max(1, Math.round(next.scheduled_days)) };
}
