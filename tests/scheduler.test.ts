import { describe, expect, it } from 'vitest';
import { TOPICS, topic, upstream } from '@/modules/curriculum';
import { cleanProgress, emptyProgress, type Progress } from '@/modules/progress';
import { addDays, answerPlacement, bestReview, currentTopic, dayKey, isPassed, knownFrom, nextTask, PASS, placementTopic, placeTopics, quizReady, quizTopics, record, startPlacement, streak } from '@/modules/scheduler';

const day = (n: number) => new Date(2027, 0, 1 + n, 9);
const say = (p: Progress, id: string, ok: boolean, now = day(0), more = {}) => record(p, { topic: id, gen: 0, seed: 1, ok, ...more }, now);
const pass = (p: Progress, id: string, now = day(0)) => { for (let i = 0; i < PASS; i++) p = say(p, id, true, now).progress; return p; };

describe('answers', () => {
  it('passes a topic after four right answers and opens the next', () => {
    let p = emptyProgress();
    for (let i = 0; i < 3; i++) p = say(p, 'neg', true).progress;
    const r = say(p, 'neg', true);
    expect(r.outcome.passed).toBe(true);
    expect(r.outcome.opens!.map((t) => t.id)).toContain('terms');
    expect(r.progress.topics.neg.due > dayKey(day(0))).toBe(true);
  });
  it('takes a step back on a miss, and ignores hinted answers', () => {
    let p = say(say(emptyProgress(), 'neg', true).progress, 'neg', true).progress;
    p = say(p, 'neg', true, day(0), { hinted: true }).progress;
    expect(p.topics.neg.score).toBe(2);
    expect(say(p, 'neg', false).progress.topics.neg.score).toBe(1);
  });
  it('never changes the progress it was given', () => {
    const p = pass(emptyProgress(), 'neg'), copy = JSON.stringify(p);
    say(p, 'neg', false); say(p, 'terms', true);
    expect(JSON.stringify(p)).toBe(copy);
  });
  it('spaces reviews further apart each time', () => {
    let p = pass(emptyProgress(), 'neg'), now = 0;
    const gaps: number[] = [];
    for (let i = 0; i < 4; i++) {
      while (dayKey(day(now)) < p.topics.neg.due) now++;
      const r = say(p, 'neg', true, day(now)); p = r.progress; gaps.push(r.outcome.nextInDays!);
    }
    expect(gaps).toEqual([...gaps].sort((a, b) => a - b));
    expect(gaps[3]).toBeGreaterThan(gaps[0] * 3);
  });
  it('returns a topic to learning after two missed reviews in a row', () => {
    const p = say(pass(emptyProgress(), 'neg'), 'neg', false, day(5)).progress;
    const r = say(p, 'neg', false, day(6));
    expect(r.outcome.relearn).toBe(true);
    expect(r.progress.topics.neg.passed).toBe(false);
  });
  it('remembers a mistake until the same question is answered right', () => {
    const p = say(emptyProgress(), 'neg', false).progress;
    expect(p.mistakes).toHaveLength(1);
    expect(say(p, 'neg', true).progress.mistakes).toHaveLength(0);
  });
});

describe('credit between topics', () => {
  const both = pass(pass(emptyProgress(), 'lin1'), 'lin2');
  it('refreshes simpler skills used by a review', () => {
    const p = { ...both, topics: { ...both.topics, lin1: { ...both.topics.lin1, due: addDays(day(20), 0) }, lin2: { ...both.topics.lin2, due: addDays(day(20), 0) } } };
    const r = say(p, 'lin2', true, day(20));
    expect(r.outcome.helped).toBeGreaterThan(0);
    expect(r.progress.topics.lin1.due > dayKey(day(20))).toBe(true);
    expect(bestReview(p, day(20))!.id).toBe('lin2');
  });
  it('checks harder topics sooner when a skill under them slips', () => {
    const p = { ...both, topics: { ...both.topics, lin2: { ...both.topics.lin2, due: addDays(day(0), 40) } } };
    expect(say(p, 'lin1', false).progress.topics.lin2.due).toBe(addDays(day(0), 20));
  });
});

describe('planning', () => {
  it('starts with a topic that needs nothing', () => expect(nextTask(emptyProgress(), day(0))!.topic.pre).toEqual([]));
  it('can finish the whole course', () => {
    let p = emptyProgress(), n = 0;
    while (TOPICS.some((t) => !isPassed(p, t.id)) && n++ < 3000) { const t = nextTask(p, day(Math.floor(n / 20)))!; p = say(p, t.topic.id, true, day(Math.floor(n / 20))).progress; }
    expect(TOPICS.filter((t) => !isPassed(p, t.id))).toEqual([]);
  });
  it('stays on the way to a chosen goal', () => {
    let p = emptyProgress(); p.settings.target = 'attn';
    const need = new Set([...upstream('attn'), 'attn']);
    while (!isPassed(p, 'attn')) { const t = currentTopic(p)!; expect(need).toContain(t.id); p = pass(p, t.id); }
    expect(TOPICS.filter((t) => isPassed(p, t.id))).toHaveLength(need.size);
  });
  it('offers a mixed quiz after enough answers', () => {
    const p = placeTopics(emptyProgress(), TOPICS.slice(0, 30).map((t) => t.id), day(0)).progress;
    expect(quizReady(p)).toBe(false);
    const q = quizTopics(p);
    expect(quizReady({ ...p, sinceQuiz: 40 })).toBe(true);
    expect(new Set(q.map((t) => t.id)).size).toBe(8);
    expect(new Set(q.map((t) => t.module)).size).toBeGreaterThan(2);
  });
  it('counts a streak that today hasn’t broken yet', () => {
    const p = emptyProgress(); [0, 1, 2].forEach((i) => { p.days[dayKey(day(i))] = { answered: 10, right: 9, done: true, marks: '' }; });
    expect(streak(p, day(3))).toBe(3); expect(streak(p, day(4))).toBe(0);
  });
});

describe('placement', () => {
  it('knows everything under a right answer and stops when it gets hard', () => {
    let s = startPlacement(), n = 0;
    while (!s.over) { s = answerPlacement(s, topic(placementTopic(s)).module === 'alg'); n++; }
    expect(n).toBeLessThan(10);
    expect(knownFrom(s)).toEqual(expect.arrayContaining(['neg', 'lin2', 'facq', 'expand']));
  });
  it('gets to the end when everything is right', () => {
    let s = startPlacement(); while (!s.over) s = answerPlacement(s, true);
    expect(s.weak).toBe(0);
  });
});

describe('backups', () => {
  it('survives a round trip', () => { const p = pass(emptyProgress(), 'neg'); expect(cleanProgress(JSON.parse(JSON.stringify(p)))).toEqual(p); });
  it('drops junk and refuses other files', () => {
    expect(cleanProgress({ version: 2, topics: { nope: {}, neg: { score: 'x', passed: 1, due: 'soon' } }, days: { x: 1 } }).topics).toEqual({ neg: expect.objectContaining({ score: 0, passed: false }) });
    expect(() => cleanProgress({ hello: 1 })).toThrow();
  });
});
