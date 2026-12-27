import type { Question } from '@/modules/curriculum';
import { norm, parse, type Expr, type Vars } from './parse';

const SAMPLES: Vars[] = [{ x: 1.37, y: 2.11 }, { x: 2.83, y: .71 }, { x: .59, y: 3.3 }, { x: 4.21, y: 1.9 }];
export const toNum = (s: string): number | null => { try { const v = parse(String(s).replace(/^\s*[a-z]\s*=/i, ''))({}); return Number.isFinite(v) ? v : null; } catch { return null; } };
const near = (u: number, a: number, tol?: number) => Math.abs(u - a) <= (tol ?? (Number.isInteger(a) ? 1e-6 : Math.abs(a) < .2 ? .0051 : .011)) + 1e-9;
/* + or - signs that sit outside every bracket, ignoring a leading one */
const outer = (s: string) => { let d = 0, n = 0; s = s.replace(/\s/g, ''); for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '(') d++; else if (c === ')') d--; else if (!d && i && (c === '+' || c === '-') && !/[*/^(]/.test(s[i - 1])) n++; } return n; };

/* -> {ok:true|false} or {retry:'message'} when the answer can't be judged yet */
export type Answer = string | string[][];
export type Verdict = { ok: boolean; retry?: undefined } | { ok?: undefined; retry: string };
export function mark(q: Question, given: Answer): Verdict {
  const u = typeof given === 'string' ? given : '';
  if (q.k === 'c') return { ok: u === q.a };
  if (q.k === 'n') { if (!String(u).trim()) return { retry: 'Type an answer first.' }; const v = toNum(u); return v === null ? { retry: 'I couldn’t read that as a number. Try something like -4, 0.75 or 3/4.' } : { ok: near(v, q.a, q.tol) }; }
  if (q.k === 'm') { const v = (Array.isArray(given) ? given : []).map(r => r.map(toNum)); return !v.length || v.flat().some(x => x === null) ? { retry: 'Fill every box with a number.' } : { ok: v.every((r, i) => r.every((x, j) => near(x as number, q.a[i][j], q.tol))) }; }
  if (q.k === 's') {
    const v = norm(u).replace(/[a-zλ]\s*=/g, '').split(/,|;|\bor\b|\band\b/).map(s => s.trim()).filter(Boolean).map(toNum);
    if (!v.length || v.some(x => x === null)) return { retry: 'Separate the answers with a comma, like 2, -5.' };
    const A = [...new Set(q.a)], V = [...new Set(v as number[])];
    if (V.length < A.length && V.every(x => A.some(a => near(x, a)))) return { retry: 'Right so far, but there is one more.' };
    return { ok: V.length === A.length && A.every(a => V.some(x => near(x, a))) };
  }
  const s = norm(u).replace(/^y\s*=/, '').replace(/\+\s*c$/, '');
  let f: Expr;
  if (!s) return { retry: 'Type an answer first.' };
  try { f = parse(s); SAMPLES.forEach(f); } catch { return { retry: 'I couldn’t read that. Write powers with ^ and keep brackets closed, like 3x^2 - 4x + 1.' }; }
  const g = parse(q.a), ok = SAMPLES.every(v => { const a = f(v), b = g(v); return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)); });
  if (ok && q.r === 'exp' && (s.includes('(') || outer(s) > outer(norm(q.a)))) return { retry: 'That’s equal, but it isn’t finished. Expand and collect all like terms.' };
  if (ok && q.r === 'fac') {
    if (!s.includes('(') && !/\^/.test(s) || outer(s)) return { retry: 'That’s equal, but the question wants a product of factors.' };
    if (q.lead && !s.replace(/[\s*]/g, '').startsWith(q.lead) && !s.replace(/[\s*]/g, '').startsWith('-' + q.lead)) return { retry: 'That’s equal, but a larger common factor is still inside.' };
    if (!q.lead && !s.includes('(')) return { retry: 'That’s equal, but the question wants a product of factors.' };
  }
  return { ok };
}
