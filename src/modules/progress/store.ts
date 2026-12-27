'use client';
import { create } from 'zustand';
import { placeTopics, record, type AnswerEvent, type Outcome } from '@/modules/scheduler';
import { cleanProgress } from './backup';
import { emptyProgress, emptyTopic, type Progress, type Settings } from './types';

/** Swap this object to keep progress somewhere else, such as an API route. */
const KEY = 'ganit-path-v2';
const storage = {
  load(): Progress { try { return cleanProgress(JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { return emptyProgress(); } },
  save(p: Progress) { try { localStorage.setItem(KEY, JSON.stringify(p)); return true; } catch { return false; } },
};

interface Store {
  progress: Progress;
  ready: boolean;
  /** False when the browser refused to save. */
  saved: boolean;
  load: () => void;
  answer: (e: AnswerEvent) => Outcome;
  see: (id: string) => void;
  place: (known: string[]) => number;
  finishQuiz: (right: number, total: number) => void;
  set: (s: Partial<Settings>) => void;
  replace: (p: Progress) => void;
}
export const useProgress = create<Store>((set, get) => {
  const commit = (progress: Progress) => set({ progress, saved: storage.save(progress) });
  return {
    progress: emptyProgress(), ready: false, saved: true,
    load: () => set({ progress: storage.load(), ready: true }),
    answer: (e) => { const r = record(get().progress, e, new Date()); commit(r.progress); return r.outcome; },
    see: (id) => { const p = get().progress; commit({ ...p, topics: { ...p.topics, [id]: { ...(p.topics[id] ?? emptyTopic()), seen: true, updated: Date.now() } } }); },
    place: (known) => { const r = placeTopics(get().progress, known, new Date()); commit(r.progress); return r.added; },
    finishQuiz: (right, total) => { const p = get().progress; commit({ ...p, sinceQuiz: 0, quizzes: [...p.quizzes, { at: Date.now(), right, total }].slice(-200) }); },
    set: (s) => { const p = get().progress; commit({ ...p, settings: { ...p.settings, ...s } }); },
    replace: commit,
  };
});
