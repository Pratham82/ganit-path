import { credits, leadsTo, topic, type Topic } from '@/modules/curriculum';
import { emptyTopic, type Progress, type TopicProgress } from '@/modules/progress/types';
import { addDays, dayKey, daysUntil } from './days';
import { remember } from './memory';

/** Right answers needed to pass a topic. */
export const PASS = 4;
export const QUIZ_EVERY = 40;

export interface AnswerEvent { topic: string; gen: number; seed: number; ok: boolean; hinted?: boolean; quiz?: boolean }
export interface Outcome { passed?: boolean; opens?: Topic[]; nextInDays?: number; relearn?: boolean; goalReached?: boolean; helped?: number }

const shaky = (t: TopicProgress) => t.answered >= 5 && t.right / t.answered < 0.7;

/** Applies one answer and returns the new progress. Never changes the old one. */
export function record(p: Progress, e: AnswerEvent, now: Date): { progress: Progress; outcome: Outcome } {
  const today = dayKey(now), stamp = now.getTime(), out: Outcome = {};
  const topics = { ...p.topics };
  const edit = (id: string) => (topics[id] = { ...(topics[id] ?? emptyTopic()), updated: stamp });
  const t = edit(e.topic);
  t.answered++; t.seen = true;
  if (e.ok) t.right++;

  const day = { ...(p.days[today] ?? { answered: 0, right: 0, done: false, marks: '' }) };
  day.answered++;
  if (e.ok) day.right++;
  day.marks = (day.marks + (e.ok ? 'y' : 'n')).slice(0, 60);
  if (!day.done && day.answered >= p.settings.goal) { day.done = true; out.goalReached = true; }

  if (!t.passed) {
    /* A right answer after a hint neither helps nor hurts. */
    if (!e.ok) t.score = Math.max(0, t.score - 1);
    else if (!e.hinted) t.score++;
    if (t.score >= PASS) {
      const m = remember(null, 'good', now);
      Object.assign(t, { passed: true, misses: 0, card: m.card, due: addDays(now, m.days) });
      out.passed = true; out.nextInDays = m.days;
      out.opens = leadsTo(e.topic).filter((n) => !topics[n.id]?.passed && n.pre.every((x) => topics[x]?.passed));
      out.helped = spread(e.topic, m.days);
    }
  } else if (e.ok) {
    if (t.due <= today || e.quiz) {
      const m = remember(t.card, e.hinted ? 'hard' : 'good', now);
      Object.assign(t, { misses: 0, card: m.card, due: addDays(now, m.days) });
      out.nextInDays = m.days;
      out.helped = spread(e.topic, m.days);
    }
  } else {
    const m = remember(t.card, 'forgot', now);
    Object.assign(t, { card: m.card, due: addDays(now, 1), misses: t.misses + 1 });
    out.nextInDays = 1;
    if (t.misses >= 2) { Object.assign(t, { passed: false, score: PASS - 2, misses: 0, due: '', card: null }); delete out.nextInDays; out.relearn = true; }
    /* What rests on a forgotten skill gets checked sooner. */
    for (const n of leadsTo(e.topic)) {
      const x = topics[n.id];
      if (!x?.passed || !((credits(n.id).get(e.topic) ?? 0) >= 0.5)) continue;
      const left = daysUntil(x.due, now);
      if (left > 2) edit(n.id).due = addDays(now, Math.ceil(left / 2));
    }
  }

  /** Practising a skill refreshes the simpler ones inside it, in proportion to how much it uses them. */
  function spread(id: string, days: number): number {
    let n = 0;
    credits(id).forEach((w, sub) => {
      const x = topics[sub];
      if (!x?.passed || shaky(x)) return;
      const due = addDays(now, Math.max(1, Math.round(w * days)));
      if (due > x.due) { if (x.due <= today) n++; edit(sub).due = due; }
    });
    return n;
  }

  let mistakes = p.mistakes.filter((m) => !(m.topic === e.topic && m.gen === e.gen && m.seed === e.seed));
  if (!e.ok) mistakes = [{ topic: e.topic, gen: e.gen, seed: e.seed, at: stamp }, ...mistakes].slice(0, 100);

  return { progress: { ...p, topics, days: { ...p.days, [today]: day }, mistakes, sinceQuiz: e.quiz ? p.sinceQuiz : p.sinceQuiz + 1 }, outcome: out };
}

/** Marks topics as already known, with first reviews spread over two weeks. */
export function placeTopics(p: Progress, known: string[], now: Date): { progress: Progress; added: number } {
  const topics = { ...p.topics };
  let added = 0;
  for (const id of known) {
    if (topics[id]?.passed) continue;
    topic(id);
    const m = remember(null, 'easy', now);
    topics[id] = { ...(topics[id] ?? emptyTopic()), passed: true, score: PASS, seen: true, card: m.card, due: addDays(now, 2 + (added++ % 13)), updated: now.getTime() };
  }
  return { progress: { ...p, topics, placed: true }, added };
}
