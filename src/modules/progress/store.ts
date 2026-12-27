'use client';
import { create } from 'zustand';
import { placeTopics, record, type AnswerEvent, type Outcome } from '@/modules/scheduler';
import { cleanProgress } from './backup';
import { mergeProgress } from './merge';
import { emptyProgress, emptyTopic, type Progress, type Settings } from './types';

/*
 * Each person who signs in on this browser gets their own slot; progress made while signed out has its own.
 * `base` is what the cloud held at the last sync, so later changes can be told apart.
 */
const KEY = 'ganit-path-v2';
const guest = null;
type Owner = string | null;
const slot = (o: Owner) => (o === guest ? KEY : `${KEY}:${o}`);
/* Remembered so a reload opens the right progress straight away, before the session is checked. */
const OWNER = `${KEY}-owner`;
const lastOwner = (): Owner => { try { return localStorage.getItem(OWNER); } catch { return guest; } };
const rememberOwner = (o: Owner) => { try { if (o === guest) localStorage.removeItem(OWNER); else localStorage.setItem(OWNER, o); } catch { /* storage is blocked */ } };
const parse = (raw: unknown) => { try { return cleanProgress(raw ?? {}); } catch { return emptyProgress(); } };
function read(o: Owner): { progress: Progress; base: Progress } {
  let raw: unknown = null;
  try { raw = JSON.parse(localStorage.getItem(slot(o)) ?? 'null'); } catch { /* unreadable, so start empty */ }
  if (o === guest) return { progress: parse(raw), base: emptyProgress() };
  const r = (raw ?? {}) as { progress?: unknown; base?: unknown };
  return { progress: parse(r.progress), base: parse(r.base) };
}
function write(o: Owner, progress: Progress, base: Progress): boolean {
  try { localStorage.setItem(slot(o), JSON.stringify(o === guest ? progress : { progress, base })); return true; } catch { return false; }
}

interface Store {
  progress: Progress;
  /** What the cloud held at the last sync. */
  base: Progress;
  owner: Owner;
  ready: boolean;
  /** False when the browser refused to save. */
  saved: boolean;
  /** Counts changes made here, so sync knows when to run. */
  edits: number;
  load: () => void;
  /** Switches to someone's progress, bringing along anything done while signed out. */
  openFor: (user: string) => void;
  /** Back to a signed-out browser. `keep` leaves the current progress on the device. */
  close: (keep: boolean) => void;
  synced: (progress: Progress, base: Progress) => void;
  answer: (e: AnswerEvent) => Outcome;
  see: (id: string) => void;
  place: (known: string[]) => number;
  finishQuiz: (right: number, total: number) => void;
  set: (s: Partial<Settings>) => void;
  /** Overwrites everything, here and on synced devices. */
  replace: (p: Progress) => void;
}
export const useProgress = create<Store>((set, get) => {
  const commit = (progress: Progress) => set((s) => ({ progress, edits: s.edits + 1, saved: write(s.owner, progress, s.base) }));
  return {
    progress: emptyProgress(), base: emptyProgress(), owner: guest, ready: false, saved: true, edits: 0,
    load: () => { const owner = get().owner ?? lastOwner(); set({ ...read(owner), owner, ready: true }); },
    openFor: (user) => {
      if (get().owner === user) return;
      const theirs = read(user), local = read(guest).progress;
      const progress = mergeProgress(emptyProgress(), theirs.progress, { ...local, resetAt: theirs.progress.resetAt });
      const saved = write(user, progress, theirs.base);
      if (saved) try { localStorage.removeItem(slot(guest)); } catch { /* storage is blocked */ }
      rememberOwner(user);
      set((s) => ({ progress, base: theirs.base, owner: user, ready: true, saved, edits: s.edits + 1 }));
    },
    close: (keep) => {
      const s = get(), progress = keep ? s.progress : emptyProgress();
      if (keep && s.owner !== guest) try { localStorage.removeItem(slot(s.owner)); } catch { /* storage is blocked */ }
      rememberOwner(guest);
      set({ progress, base: emptyProgress(), owner: guest, saved: write(guest, progress, emptyProgress()) });
    },
    synced: (progress, base) => set((s) => ({ progress, base, saved: write(s.owner, progress, base) })),
    answer: (e) => { const r = record(get().progress, e, new Date()); commit(r.progress); return r.outcome; },
    see: (id) => { const p = get().progress; commit({ ...p, topics: { ...p.topics, [id]: { ...(p.topics[id] ?? emptyTopic()), seen: true, updated: Date.now() } } }); },
    place: (known) => { const r = placeTopics(get().progress, known, new Date()); commit(r.progress); return r.added; },
    finishQuiz: (right, total) => { const p = get().progress; commit({ ...p, sinceQuiz: 0, quizzes: [...p.quizzes, { at: Date.now(), right, total }].slice(-200) }); },
    set: (s) => { const p = get().progress; commit({ ...p, settings: { ...p.settings, ...s } }); },
    replace: (p) => commit({ ...p, resetAt: Date.now() }),
  };
});
