import { credits, MODULES, TOPICS, topic, upstream, type Topic } from '@/modules/curriculum';
import type { Progress } from '@/modules/progress/types';
import { dayKey } from './days';
import { QUIZ_EVERY } from './record';

export const isPassed = (p: Progress, id: string) => !!p.topics[id]?.passed;
export const isOpen = (p: Progress, t: Topic) => t.pre.every((x) => isPassed(p, x));
export const isDue = (p: Progress, id: string, now: Date) => isPassed(p, id) && p.topics[id].due <= dayKey(now);

export function dueReviews(p: Progress, now: Date): Topic[] {
  return TOPICS.filter((t) => isDue(p, t.id, now)).sort((a, b) => (p.topics[a.id].due < p.topics[b.id].due ? -1 : 1));
}
/**
 * The review that clears the most other due reviews along with itself, oldest first on a tie.
 * Avoids the module you just practised when there is a choice.
 */
export function bestReview(p: Progress, now: Date, avoidModule?: string): Topic | undefined {
  const due = dueReviews(p, now), ids = new Set(due.map((t) => t.id));
  const pool = due.some((t) => t.module !== avoidModule) ? due.filter((t) => t.module !== avoidModule) : due;
  let best: Topic | undefined, top = -1;
  for (const t of pool) {
    let v = 0;
    credits(t.id).forEach((w, id) => { if (ids.has(id)) v += w; });
    if (v > top) { top = v; best = t; }
  }
  return best;
}

const mlNeeds = new Set(TOPICS.filter((t) => t.track === 'ml').flatMap((t) => [t.id, ...upstream(t.id)]));
/** Topics the learner has asked to work towards. */
export function inScope(p: Progress, t: Topic): boolean {
  const { target, focus } = p.settings;
  if (target && !isPassed(p, target)) return t.id === target || upstream(target).has(t.id);
  return focus === 'both' || (focus === 'core' ? t.track === 'core' : mlNeeds.has(t.id));
}
/** The topic to learn now: finish what's started, else take the track that is further behind. */
export function currentTopic(p: Progress): Topic | undefined {
  const ready = TOPICS.filter((t) => !isPassed(p, t.id) && isOpen(p, t) && inScope(p, t));
  const started = ready.filter((t) => p.topics[t.id]?.seen).sort((a, b) => p.topics[b.id].updated - p.topics[a.id].updated);
  if (started[0]) return started[0];
  if (p.settings.focus === 'core' || p.settings.target) return ready[0];
  const share = (k: string) => { const a = TOPICS.filter((t) => t.track === k); return a.filter((t) => isPassed(p, t.id)).length / a.length; };
  const want = p.settings.focus === 'ml' || share('ml') < share('core') ? 'ml' : 'core';
  return ready.find((t) => t.track === want) ?? ready[0];
}
export type Task = { kind: 'review' | 'learn' | 'extra'; topic: Topic };
/** Alternates reviews with the current topic. */
export function nextTask(p: Progress, now: Date, last?: string): Task | null {
  const rev = bestReview(p, now, last ? topic(last).module : undefined), cur = currentTopic(p);
  const n = p.days[dayKey(now)]?.answered ?? 0;
  if (rev && (!cur || n % 2 === 0)) return { kind: 'review', topic: rev };
  if (cur) return { kind: 'learn', topic: cur };
  const known = TOPICS.filter((t) => isPassed(p, t.id));
  return known.length ? { kind: 'extra', topic: known[Math.floor(Math.random() * known.length)] } : null;
}

export const QUIZ_SIZE = 8;
export const quizReady = (p: Progress) => p.sinceQuiz >= QUIZ_EVERY && TOPICS.filter((t) => isPassed(p, t.id)).length >= QUIZ_SIZE;
/** Mixed questions, weakest memories first, taking turns between modules. */
export function quizTopics(p: Progress): Topic[] {
  const groups = MODULES.map((m) => m.topics.filter((t) => isPassed(p, t.id)).sort((a, b) => Number(p.topics[a.id].card?.stability ?? 0) - Number(p.topics[b.id].card?.stability ?? 0))).filter((g) => g.length);
  const out: Topic[] = [];
  for (let i = 0; out.length < QUIZ_SIZE && groups.some((g) => g[i]); i++) for (const g of groups) if (g[i] && out.length < QUIZ_SIZE) out.push(g[i]);
  return out;
}
export const streak = (p: Progress, now: Date) => {
  const at = (i: number) => p.days[dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i))]?.done;
  let n = 0, i = at(0) ? 0 : -1;
  while (at(i)) { n++; i--; }
  return n;
};
