import { newSeed, topic } from '@/modules/curriculum';
import type { Progress } from '@/modules/progress';
import type { Dealt } from './QuestionCard';

/** Learning climbs from easy to hard; reviews mix every kind. */
export function deal(p: Progress, id: string): Dealt {
  const n = topic(id).gens.length, t = p.topics[id];
  return { topic: id, seed: newSeed(), gen: t?.passed ? Math.floor(Math.random() * n) : Math.min(n - 1, t?.score ?? 0) };
}
/** The hardest kind, for placement. */
export const dealHard = (id: string): Dealt => ({ topic: id, seed: newSeed(), gen: topic(id).gens.length - 1 });
