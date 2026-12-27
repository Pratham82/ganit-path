export type Track = 'core' | 'ml';

interface Base {
  /** Prompt text. `$...$` is inline maths, `@@...@@` is display maths. */
  q: string;
  /** Solution steps, in order. All but the last double as hints. */
  s: string[];
  /** Optional SVG figure. */
  fig?: string;
  tol?: number;
  /** Exact form of the answer, when the decimal hides it. */
  show?: string;
}
export type ExpressionRule = 'exp' | 'fac';
export interface NumberQuestion extends Base { k: 'n'; a: number }
export interface ExpressionQuestion extends Base { k: 'x'; a: string; r?: ExpressionRule; lead?: string }
export interface MatrixQuestion extends Base { k: 'm'; a: number[][]; rows?: string[] }
export interface SetQuestion extends Base { k: 's'; a: number[] }
export interface ChoiceQuestion extends Base { k: 'c'; a: string; c: string[] }
export type Question = NumberQuestion | ExpressionQuestion | MatrixQuestion | SetQuestion | ChoiceQuestion;
/** Everything a question builder accepts beyond prompt, answer and steps. */
export interface QuestionOptions { fig?: string; tol?: number; show?: string; r?: ExpressionRule; lead?: string; rows?: string[] }

export type Generator = () => Question;

export interface Topic {
  id: string;
  name: string;
  /** Topic ids that should be passed first. */
  pre: string[];
  idea: string;
  watch: string;
  use: string;
  fig: (() => string) | null;
  /** Easy to hard. */
  gens: Generator[];
  module: string;
  track: Track;
}
export interface ModuleMeta {
  id: string;
  slug: string;
  track: Track;
  name: string;
  level: string;
  about: string;
  /** Topics asked in the placement check, in order. */
  anchors: string[];
}
export interface CourseModule extends ModuleMeta { topics: Topic[] }
