import type { CourseModule, Generator, ModuleMeta, Topic } from './types';

export type AddTopic = (
  id: string, name: string, pre: string[], idea: string, watch: string, use: string, fig: (() => string) | null, gens: Generator[],
) => void;

/** Collects topics into a course module. */
export function defineModule(meta: ModuleMeta, build: (add: AddTopic) => void): CourseModule {
  const topics: Topic[] = [];
  build((id, name, pre, idea, watch, use, fig, gens) => {
    topics.push({ id, name, pre, idea, watch, use, fig, gens, module: meta.id, track: meta.track });
  });
  return { ...meta, topics };
}
