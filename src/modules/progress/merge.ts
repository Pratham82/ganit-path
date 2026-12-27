import { same } from '@/modules/cloud/sync';
import { emptyTopic, type DayLog, type Progress, type TopicProgress } from './types';

type Counts = { answered: number; right: number };
/* Work done on each device since they last agreed is added together. */
const add = (b: Counts, x: Counts, y: Counts): Counts => ({ answered: Math.max(0, x.answered + y.answered - b.answered), right: Math.max(0, x.right + y.right - b.right) });
/** Takes the side that changed. Returns undefined when both did. */
const oneSided = <T>(b: T, x: T, y: T): T | undefined => (same(x, y) || same(y, b) ? x : same(x, b) ? y : undefined);

function mergeTopic(b: TopicProgress, x: TopicProgress, y: TopicProgress): TopicProgress {
  return oneSided(b, x, y) ?? { ...(x.updated >= y.updated ? x : y), ...add(b, x, y), seen: x.seen || y.seen };
}
const noDay: DayLog = { answered: 0, right: 0, done: false, marks: '' };
function mergeDay(b: DayLog, x: DayLog, y: DayLog): DayLog {
  const extra = y.marks.startsWith(b.marks) ? y.marks.slice(b.marks.length) : y.marks;
  return oneSided(b, x, y) ?? { ...add(b, x, y), done: x.done || y.done, marks: (x.marks + extra).slice(0, 60) };
}
function mergeKeys<T>(b: Record<string, T>, x: Record<string, T>, y: Record<string, T>, empty: T, f: (b: T, x: T, y: T) => T) {
  return Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map((k) => [k, f(b[k] ?? empty, x[k] ?? empty, y[k] ?? empty)]));
}
/** Keeps what either side added and drops what either side removed. */
function mergeList<T extends { at: number }>(b: T[], x: T[], y: T[], id: (v: T) => string): T[] {
  const ids = (l: T[]) => new Set(l.map(id)), B = ids(b), X = ids(x), Y = ids(y), all = new Map([...y, ...x].map((v) => [id(v), v]));
  return [...all.values()].filter((v) => { const k = id(v); return (X.has(k) && Y.has(k)) || !B.has(k); });
}
const lastTouched = (p: Progress) => Math.max(0, ...Object.values(p.topics).map((t) => t.updated));

/** Combines two copies that both grew from `base`. A reset or restored backup replaces everything older. */
export function mergeProgress(base: Progress, mine: Progress, theirs: Progress): Progress {
  if (mine.resetAt !== theirs.resetAt) return mine.resetAt > theirs.resetAt ? mine : theirs;
  const b = base.resetAt === mine.resetAt ? base : { ...base, topics: {}, days: {}, mistakes: [], quizzes: [] };
  const newer = lastTouched(mine) >= lastTouched(theirs) ? mine : theirs;
  return {
    version: 2,
    resetAt: mine.resetAt,
    topics: mergeKeys(b.topics, mine.topics, theirs.topics, emptyTopic(), mergeTopic),
    days: mergeKeys(b.days, mine.days, theirs.days, noDay, mergeDay),
    mistakes: mergeList(b.mistakes, mine.mistakes, theirs.mistakes, (m) => `${m.topic} ${m.gen} ${m.seed}`).sort((p, q) => q.at - p.at).slice(0, 100),
    quizzes: mergeList(b.quizzes, mine.quizzes, theirs.quizzes, (q) => String(q.at)).sort((p, q) => p.at - q.at).slice(-200),
    sinceQuiz: newer.sinceQuiz,
    placed: mine.placed || theirs.placed,
    settings: oneSided(b.settings, mine.settings, theirs.settings) ?? mine.settings,
  };
}
