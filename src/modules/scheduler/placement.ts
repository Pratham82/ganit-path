import { MODULES, upstream } from '@/modules/curriculum';

export interface Placement { module: number; asked: number; right: number; weak: number; total: number; known: string[]; over: boolean }
export const startPlacement = (): Placement => ({ module: 0, asked: 0, right: 0, weak: 0, total: 0, known: [], over: false });
export const placementTopic = (s: Placement) => MODULES[s.module].anchors[s.asked];

/** Three probes per module. Stops after two modules that didn't go well. */
export function answerPlacement(s: Placement, ok: boolean): Placement {
  const n = { ...s, total: s.total + 1, asked: s.asked + 1, right: s.right + (ok ? 1 : 0), known: ok ? [...s.known, placementTopic(s)] : s.known };
  if (n.asked >= MODULES[s.module].anchors.length || (n.asked === 2 && !n.right)) {
    if (n.right < 2) n.weak++;
    n.module++; n.asked = 0; n.right = 0;
  }
  n.over = n.weak >= 2 || n.module >= MODULES.length;
  return n;
}
/** Getting a topic right shows you know everything under it. */
export const knownFrom = (s: Placement) => [...new Set(s.known.flatMap((id) => [...upstream(id), id]))];
