/* Reads typed maths and marks answers. */
const norm = s => String(s).toLowerCase().replace(/[−–—]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4').replace(/√/g, 'sqrt').replace(/\*\*/g, '^').replace(/[₹%°]/g, '').replace(/[{[]/g, '(').replace(/[}\]]/g, ')').replace(/\s+/g, ' ').trim();

/* expression -> function of {x, y, ...}; throws if unreadable */
function parse(src) {
  const t = norm(src).match(/\d+\.?\d*|\.\d+|sqrt|exp|ln|log|pi|[a-z]|[-+*/^()]|\S/g) || [];
  let i = 0;
  const FN = { sqrt: Math.sqrt, exp: Math.exp, ln: Math.log, log: Math.log };
  const sum = () => { let a = prod(); while (t[i] === '+' || t[i] === '-') { const o = t[i++], l = a, r = prod(); a = o === '+' ? v => l(v) + r(v) : v => l(v) - r(v); } return a; };
  const starts = k => k !== undefined && /^(\d|\.|[a-z]|\()/.test(k);
  const prod = () => { let a = un(); for (;;) { const l = a; if (t[i] === '*') { i++; const r = un(); a = v => l(v) * r(v); } else if (t[i] === '/') { i++; const r = un(); a = v => l(v) / r(v); } else if (starts(t[i])) { const r = pow(); a = v => l(v) * r(v); } else return a; } };
  const un = () => { if (t[i] === '-') { i++; const a = un(); return v => -a(v); } if (t[i] === '+') { i++; return un(); } return pow(); };
  const pow = () => { const a = atom(); if (t[i] === '^') { i++; const b = un1(); return v => Math.pow(a(v), b(v)); } return a; };
  const un1 = () => { if (t[i] === '-') { i++; const a = un1(); return v => -a(v); } return pow(); };
  const atom = () => {
    const k = t[i++];
    if (k === undefined) throw Error('unfinished');
    if (k === '(') { const a = sum(); if (t[i++] !== ')') throw Error('bracket'); return a; }
    if (FN[k]) { const f = FN[k]; const a = t[i] === '(' ? (i++, (() => { const z = sum(); if (t[i++] !== ')') throw Error('bracket'); return z; })()) : pow(); return v => f(a(v)); }
    if (k === 'pi') return () => Math.PI;
    if (k === 'e') return () => Math.E;
    if (/^[\d.]/.test(k)) { const n = +k; return () => n; }
    if (/^[a-z]$/.test(k)) return v => { if (!(k in v)) throw Error('letter'); return v[k]; };
    throw Error('symbol');
  };
  const f = sum();
  if (i < t.length) throw Error('extra');
  return f;
}
const VAR = [{ x: 1.37, y: 2.11 }, { x: 2.83, y: .71 }, { x: .59, y: 3.3 }, { x: 4.21, y: 1.9 }];
const toNum = s => { try { const v = parse(String(s).replace(/^\s*[a-z]\s*=/i, ''))({}); return Number.isFinite(v) ? v : null; } catch { return null; } };
const near = (u, a, tol) => Math.abs(u - a) <= (tol ?? (Number.isInteger(a) ? 1e-6 : Math.abs(a) < .2 ? .0051 : .011)) + 1e-9;
/* + or - signs that sit outside every bracket, ignoring a leading one */
const outer = s => { let d = 0, n = 0; s = s.replace(/\s/g, ''); for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '(') d++; else if (c === ')') d--; else if (!d && i && (c === '+' || c === '-') && !/[*/^(]/.test(s[i - 1])) n++; } return n; };

/* -> {ok:true|false} or {retry:'message'} when the answer can't be judged yet */
function mark(q, u) {
  if (q.k === 'c') return { ok: u === q.a };
  if (q.k === 'n') { if (!String(u).trim()) return { retry: 'Type an answer first.' }; const v = toNum(u); return v === null ? { retry: 'I couldn’t read that as a number. Try something like -4, 0.75 or 3/4.' } : { ok: near(v, q.a, q.tol) }; }
  if (q.k === 'm') { const v = u.map(r => r.map(toNum)); return v.flat().some(x => x === null) ? { retry: 'Fill every box with a number.' } : { ok: v.every((r, i) => r.every((x, j) => near(x, q.a[i][j], q.tol))) }; }
  if (q.k === 's') {
    const v = norm(u).replace(/[a-zλ]\s*=/g, '').split(/,|;|\bor\b|\band\b/).map(s => s.trim()).filter(Boolean).map(toNum);
    if (!v.length || v.includes(null)) return { retry: 'Separate the answers with a comma, like 2, -5.' };
    const A = [...new Set(q.a)], V = [...new Set(v)];
    if (V.length < A.length && V.every(x => A.some(a => near(x, a)))) return { retry: 'Right so far, but there is one more.' };
    return { ok: V.length === A.length && A.every(a => V.some(x => near(x, a))) };
  }
  let s = norm(u).replace(/^y\s*=/, '').replace(/\+\s*c$/, ''), f;
  if (!s) return { retry: 'Type an answer first.' };
  try { f = parse(s); VAR.forEach(f); } catch { return { retry: 'I couldn’t read that. Write powers with ^ and keep brackets closed, like 3x^2 - 4x + 1.' }; }
  const g = parse(q.a), ok = VAR.every(v => { const a = f(v), b = g(v); return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)); });
  if (ok && q.r === 'exp' && (s.includes('(') || outer(s) > outer(norm(q.a)))) return { retry: 'That’s equal, but it isn’t finished. Expand and collect all like terms.' };
  if (ok && q.r === 'fac') {
    if (!s.includes('(') && !/\^/.test(s) || outer(s)) return { retry: 'That’s equal, but the question wants a product of factors.' };
    if (q.lead && !s.replace(/[\s*]/g, '').startsWith(q.lead) && !s.replace(/[\s*]/g, '').startsWith('-' + q.lead)) return { retry: 'That’s equal, but a larger common factor is still inside.' };
    if (!q.lead && !s.includes('(')) return { retry: 'That’s equal, but the question wants a product of factors.' };
  }
  return { ok };
}
if (typeof module !== 'undefined') module.exports = { mark, parse, toNum, norm };
