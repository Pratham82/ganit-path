import { expect, it } from 'vitest';
import type { Question } from '@/modules/curriculum';
import { mark } from '@/modules/grading';

const x = (a: string, r?: 'exp' | 'fac', lead?: string): Question => ({ k: 'x', q: '', s: [], a, r, lead });
const n = (a: number): Question => ({ k: 'n', q: '', s: [], a });
const s = (a: number[]): Question => ({ k: 's', q: '', s: [], a });
const cases: [string, Question, string, 'right' | 'wrong' | 'retry'][] = [
  ['terms in any order', x('3x + 5', 'exp'), '5+3x', 'right'],
  ['uncollected terms', x('3x + 5', 'exp'), '3x+2+3', 'retry'],
  ['partly factorised', x('4(3x+4)', 'fac', '4'), '2(6x+8)', 'retry'],
  ['a square as a factorisation', x('(x+3)(x+3)', 'fac'), '(x+3)^2', 'right'],
  ['a power with a bracket', x('6e^(3x)'), '6e^(3x)', 'right'],
  ['minus before a power', x('-x^2'), '-x^2', 'right'],
  ['functions without brackets', x('4ln(x) + 4'), '4 ln x + 4', 'right'],
  ['trig', x('3*cos(3x)'), '3cos(3x)', 'right'],
  ['a wrong power', x('3x^2'), '3x', 'wrong'],
  ['a fraction', n(0.75), '3/4', 'right'],
  ['a rounded decimal', n(2 / 3), '0.67', 'right'],
  ['a typographic minus', n(-4), '−4', 'right'],
  ['words', n(3), 'three!', 'retry'],
  ['two roots', s([2, 3]), 'x=3 or x=2', 'right'],
  ['one of two roots', s([2, 3]), '2', 'retry'],
  ['one right and one wrong root', s([2, 3]), '2, 5', 'wrong'],
];
it.each(cases)('marks %s', (_, q, given, want) => {
  const v = mark(q, given);
  expect(v.retry ? 'retry' : v.ok ? 'right' : 'wrong').toBe(want);
});
