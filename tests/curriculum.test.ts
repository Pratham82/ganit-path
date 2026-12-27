import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { buildQuestion, credits, depth, MODULES, TOPICS, topic, type Question } from '@/modules/curriculum';
import { allEdges, overrides } from '@/modules/curriculum/encompassing';
import { mark, type Answer } from '@/modules/grading';

const RUNS = 250;
const round = (v: number) => String(Math.round(v * 100) / 100);
/** The answer a learner would type. */
const typed = (q: Question): Answer =>
  q.k === 'n' ? q.show ?? round(q.a) : q.k === 'm' ? q.a.map((r) => r.map(round)) : q.k === 's' ? q.a.join(', ') : q.a;

const seen = new Set<string>();
/** Returns what's wrong with a piece of text, if anything. */
function textProblem(s: string): string | null {
  const parts = s.split(/@@([\s\S]+?)@@|\$([\s\S]+?)\$/);
  for (let i = 0; i < parts.length; i += 3) {
    if (/[$@]|\\[a-z]|undefined|NaN/.test(parts[i])) return `stray maths: ${parts[i]}`;
    for (const t of [parts[i + 1], parts[i + 2]]) {
      if (t === undefined || seen.has(t)) continue;
      seen.add(t);
      if (/undefined|NaN|Infinity|\+ -|- -|\+ \+/.test(t)) return `untidy: ${t}`;
      try { katex.renderToString(t, { throwOnError: true, strict: false }); } catch (e) { return `${t}: ${(e as Error).message}`; }
    }
  }
  return null;
}

describe('course graph', () => {
  it('has unique ids and real prerequisites', () => {
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
    TOPICS.forEach((t) => t.pre.forEach((p) => expect(() => topic(p)).not.toThrow()));
    MODULES.forEach((m) => m.anchors.forEach((a) => expect(m.topics.map((t) => t.id)).toContain(a)));
  });
  it('has no loops', () => {
    const state = new Map<string, number>();
    const visit = (id: string) => {
      if (state.get(id) === 1) throw new Error(`loop at ${id}`);
      if (state.get(id) === 2) return;
      state.set(id, 1); topic(id).pre.forEach(visit); state.set(id, 2);
    };
    TOPICS.forEach((t) => visit(t.id));
    expect(depth('attn')).toBeGreaterThan(5);
  });
  it('puts prerequisites before the topics that need them', () => {
    const order = new Map(TOPICS.map((t, i) => [t.id, i]));
    TOPICS.forEach((t) => t.pre.forEach((p) => expect(order.get(p)!, `${t.id} needs ${p}, which comes later`).toBeLessThan(order.get(t.id)!)));
  });
  it('only overrides weights on real edges, and credit fades', () => {
    const edges = new Set(allEdges().map((e) => e.join('>')));
    overrides().forEach((e) => expect(edges, e.join('>')).toContain(e.join('>')));
    TOPICS.forEach((t) => credits(t.id).forEach((w) => { expect(w).toBeGreaterThan(0); expect(w).toBeLessThanOrEqual(1); }));
  });
});

describe.each(TOPICS.map((t) => [t.id, t] as const))('topic %s', (_, t) => {
  it('has a clean lesson', () => {
    [t.idea, t.watch, t.use].forEach((s) => expect(textProblem(s)).toBeNull());
    if (t.fig) expect(t.fig()).not.toMatch(/NaN|undefined/);
  });
  it('makes good questions that accept their own answers', () => {
    t.gens.forEach((_g, gen) => {
      for (let i = 0; i < RUNS; i++) {
        const q = buildQuestion(t.id, gen, i * 7919 + gen), at = `${t.id}#${gen} seed ${i * 7919 + gen}: ${q.q}`;
        [q.q, ...q.s, ...(q.k === 'c' ? q.c : []), ...(q.k === 'm' ? (q.rows ?? []).map((r) => `$${r}$`) : [])].forEach((s) => expect(textProblem(s), at).toBeNull());
        if (q.fig) expect(q.fig, at).not.toMatch(/NaN/);
        if (q.k === 'c') expect(q.c.length, at).toBeGreaterThan(1);
        expect(mark(q, typed(q)), at).toEqual({ ok: true });
      }
    });
  });
});
