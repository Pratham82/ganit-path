/* Turning numbers into TeX. */
export const R = String.raw;
export const D2 = ' Round to 2 decimals.';
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const tidy = (v: number, p: number) => { const r = Math.round(v * p) / p; return String(r === 0 ? 0 : r); };
export const n2 = (v: number) => tidy(v, 100);
export const n3 = (v: number) => tidy(v, 1000);
/** Brackets around negatives: (-3). */
export const pn = (v: number) => (v < 0 ? `(${n3(v)})` : n3(v));
/** Signed term: "+ 3" or "- 3". */
export const sg = (v: number) => (v < 0 ? `- ${n3(-v)}` : `+ ${n3(v)}`);
/** Reduced fraction. */
export const fr = (a: number, b: number) => {
  const g = gcd(a, b) || 1;
  a /= g; b /= g;
  if (b < 0) { a = -a; b = -b; }
  return b === 1 ? String(a) : `${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{${b}}`;
};
/** Coefficients, highest power first, to "3x^2 - x + 4". Reads as TeX and as a typed answer. */
export const poly = (c: number[], v = 'x') => {
  let s = '';
  c.forEach((k, i) => {
    if (!k) return;
    const p = c.length - 1 - i, m = Math.abs(k);
    const body = p ? (m === 1 ? '' : m) + v + (p > 1 ? '^' + p : '') : String(m);
    s += s ? (k < 0 ? ' - ' : ' + ') + body : (k < 0 ? '-' : '') + body;
  });
  return s || '0';
};
export const mat = (m: number[][]) => `\\begin{bmatrix}${m.map((r) => r.map(n3).join(' & ')).join(' \\\\ ')}\\end{bmatrix}`;
export const vec = (v: number[]) => mat(v.map((x) => [x]));
