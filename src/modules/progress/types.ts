import type { CardInput } from 'ts-fsrs';

export interface TopicProgress {
  /** Right answers towards passing, 0 to PASS. */
  score: number;
  passed: boolean;
  /** Next review, YYYY-MM-DD, or '' before the topic is passed. */
  due: string;
  /** FSRS memory state, with dates as ISO strings. */
  card: CardInput | null;
  answered: number;
  right: number;
  /** Missed reviews in a row. */
  misses: number;
  seen: boolean;
  updated: number;
}
export interface DayLog { answered: number; right: number; done: boolean; marks: string }
export interface Mistake { topic: string; gen: number; seed: number; at: number }
export interface QuizResult { at: number; right: number; total: number }
export interface Settings { goal: number; focus: 'both' | 'core' | 'ml'; target: string | null }
export interface Progress {
  version: 2;
  /** When progress was last erased or restored from a backup. Newer beats older when devices sync. */
  resetAt: number;
  topics: Record<string, TopicProgress>;
  days: Record<string, DayLog>;
  mistakes: Mistake[];
  quizzes: QuizResult[];
  /** Answers given since the last quiz. */
  sinceQuiz: number;
  placed: boolean;
  settings: Settings;
}
export const emptyTopic = (): TopicProgress => ({ score: 0, passed: false, due: '', card: null, answered: 0, right: 0, misses: 0, seen: false, updated: 0 });
export const emptyProgress = (): Progress => ({ version: 2, resetAt: 0, topics: {}, days: {}, mistakes: [], quizzes: [], sinceQuiz: 0, placed: false, settings: { goal: 10, focus: 'both', target: null } });
