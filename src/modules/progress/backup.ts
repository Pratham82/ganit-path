import { findTopic } from '@/modules/curriculum';
import { emptyProgress, type Progress, type TopicProgress } from './types';

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0);
const isDay = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** Turns anything read from storage or a file into valid progress. Unknown topics are dropped. */
export function cleanProgress(raw: unknown): Progress {
  const r = obj(raw), out = emptyProgress(), set = obj(r.settings);
  if (Object.keys(r).length && r.version !== 2) throw new Error('This isn’t a Ganit Path backup.');
  for (const [id, v] of Object.entries(obj(r.topics))) {
    if (!findTopic(id)) continue;
    const t = obj(v), passed = !!t.passed && isDay(t.due), c = obj(t.card);
    out.topics[id] = { score: Math.min(4, num(t.score)), passed, due: passed ? (t.due as string) : '', card: passed && c.due ? (c as unknown as TopicProgress['card']) : null, answered: num(t.answered), right: num(t.right), misses: num(t.misses), seen: !!t.seen, updated: num(t.updated) };
  }
  for (const [k, v] of Object.entries(obj(r.days))) if (isDay(k)) { const d = obj(v); out.days[k] = { answered: num(d.answered), right: num(d.right), done: !!d.done, marks: String(d.marks ?? '').replace(/[^yn]/g, '').slice(0, 60) }; }
  out.mistakes = arr(r.mistakes).map(obj).filter((m) => findTopic(String(m.topic))).map((m) => ({ topic: String(m.topic), gen: num(m.gen), seed: num(m.seed), at: num(m.at) })).slice(0, 100);
  out.quizzes = arr(r.quizzes).map(obj).map((q) => ({ at: num(q.at), right: num(q.right), total: num(q.total) }));
  out.sinceQuiz = num(r.sinceQuiz);
  out.resetAt = num(r.resetAt);
  out.placed = !!r.placed;
  out.settings = {
    goal: [5, 10, 20].includes(Number(set.goal)) ? Number(set.goal) : 10,
    focus: set.focus === 'core' || set.focus === 'ml' ? set.focus : 'both',
    target: typeof set.target === 'string' && findTopic(set.target) ? set.target : null,
  };
  return out;
}
