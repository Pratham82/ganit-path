/* Reads typed maths: numbers, letters, powers, brackets and common functions. */
export const norm = (s: string) => String(s).toLowerCase().replace(/[−–—]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4').replace(/√/g, 'sqrt').replace(/\*\*/g, '^').replace(/[₹%°]/g, '').replace(/[{[]/g, '(').replace(/[}\]]/g, ')').replace(/\s+/g, ' ').trim();

/* expression -> function of {x, y, ...}; throws if unreadable */
export type Vars = Record<string, number>;
export type Expr = (v: Vars) => number;
export function parse(src: string): Expr {
  const t = norm(src).match(/\d+\.?\d*|\.\d+|sqrt|exp|sin|cos|tan|ln|log|pi|[a-z]|[-+*/^()]|\S/g) || [];
  let i = 0;
  const FN: Record<string, (x: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, exp: Math.exp, ln: Math.log, log: Math.log };
  const sum = (): Expr => { let a = prod(); while (t[i] === '+' || t[i] === '-') { const o = t[i++], l = a, r = prod(); a = o === '+' ? (v: Vars) => l(v) + r(v) : (v: Vars) => l(v) - r(v); } return a; };
  const starts = (k: string | undefined) => k !== undefined && /^(\d|\.|[a-z]|\()/.test(k);
  const prod = (): Expr => { let a = un(); for (;;) { const l = a; if (t[i] === '*') { i++; const r = un(); a = (v: Vars) => l(v) * r(v); } else if (t[i] === '/') { i++; const r = un(); a = (v: Vars) => l(v) / r(v); } else if (starts(t[i])) { const r = pow(); a = (v: Vars) => l(v) * r(v); } else return a; } };
  const un = (): Expr => { if (t[i] === '-') { i++; const a = un(); return (v: Vars) => -a(v); } if (t[i] === '+') { i++; return un(); } return pow(); };
  const pow = (): Expr => { const a = atom(); if (t[i] === '^') { i++; const b = un1(); return (v: Vars) => Math.pow(a(v), b(v)); } return a; };
  const un1 = (): Expr => { if (t[i] === '-') { i++; const a = un1(); return (v: Vars) => -a(v); } return pow(); };
  const atom = (): Expr => {
    const k = t[i++];
    if (k === undefined) throw Error('unfinished');
    if (k === '(') { const a = sum(); if (t[i++] !== ')') throw Error('bracket'); return a; }
    if (FN[k]) { const f = FN[k]; const a = t[i] === '(' ? (i++, (() => { const z = sum(); if (t[i++] !== ')') throw Error('bracket'); return z; })()) : pow(); return (v: Vars) => f(a(v)); }
    if (k === 'pi') return () => Math.PI;
    if (k === 'e') return () => Math.E;
    if (/^[\d.]/.test(k)) { const n = +k; return () => n; }
    if (/^[a-z]$/.test(k)) return (v: Vars) => { if (!(k in v)) throw Error('letter'); return v[k]; };
    throw Error('symbol');
  };
  const f = sum();
  if (i < t.length) throw Error('extra');
  return f;
}
