import { ALL_MODULES } from './topics';
import type { CourseModule, Question, Topic } from './types';
import { setSeed } from './lib';

export const MODULES: CourseModule[] = ALL_MODULES;
export const TOPICS: Topic[] = MODULES.flatMap((m) => m.topics);
const byId = new Map(TOPICS.map((t) => [t.id, t]));
const modById = new Map(MODULES.map((m) => [m.id, m]));

export const findTopic = (id: string) => byId.get(id);
export const topic = (id: string): Topic => {
  const t = byId.get(id);
  if (!t) throw new Error(`Unknown topic: ${id}`);
  return t;
};
export const moduleOf = (t: Topic): CourseModule => modById.get(t.module)!;
export const moduleBySlug = (slug: string) => MODULES.find((m) => m.slug === slug);

const nexts = new Map<string, Topic[]>(TOPICS.map((t) => [t.id, []]));
TOPICS.forEach((t) => t.pre.forEach((p) => nexts.get(p)?.push(t)));
/** Topics that list this one as a prerequisite. */
export const leadsTo = (id: string) => nexts.get(id) ?? [];

const upCache = new Map<string, Set<string>>();
/** Every topic underneath this one, however far down. */
export function upstream(id: string): Set<string> {
  const hit = upCache.get(id);
  if (hit) return hit;
  const out = new Set<string>();
  for (const p of topic(id).pre) { out.add(p); upstream(p).forEach((x) => out.add(x)); }
  upCache.set(id, out);
  return out;
}
const depthCache = new Map<string, number>();
/** Length of the longest prerequisite chain below a topic. */
export function depth(id: string): number {
  let d = depthCache.get(id);
  if (d === undefined) { d = topic(id).pre.reduce((m, p) => Math.max(m, depth(p) + 1), 0); depthCache.set(id, d); }
  return d;
}
/** Rebuilds a question exactly from its seed. */
export function buildQuestion(topicId: string, gen: number, seed: number): Question {
  setSeed(seed);
  const g = topic(topicId).gens;
  return g[Math.min(gen, g.length - 1)]();
}
