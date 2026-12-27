import type { ChoiceQuestion, ExpressionQuestion, MatrixQuestion, NumberQuestion, QuestionOptions, SetQuestion } from '../types';
import { shuffle } from './random';

/** Number answer. */
export const N = (q: string, a: number, s: string[], o?: QuestionOptions): NumberQuestion => ({ k: 'n', q, a, s, ...o });
/** Typed expression. */
export const X = (q: string, a: string, s: string[], o?: QuestionOptions): ExpressionQuestion => ({ k: 'x', q, a, s, ...o });
/** Matrix or vector of boxes. */
export const M = (q: string, a: number[][], s: string[], o?: QuestionOptions): MatrixQuestion => ({ k: 'm', q, a, s, ...o });
/** Several values in any order. */
export const S = (q: string, a: number[], s: string[], o?: QuestionOptions): SetQuestion => ({ k: 's', q, a, s, ...o });
/** Multiple choice; the first option is the right one. */
export const C = (q: string, opts: string[], s: string[], o?: QuestionOptions): ChoiceQuestion => ({ k: 'c', q, a: opts[0], c: shuffle([...new Set(opts)]), s, ...o });
