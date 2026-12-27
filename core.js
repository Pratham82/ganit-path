/* Helpers + the Core math track.
   Every topic: T(id, name, prerequisites, idea, watch-out, where ML uses it, figure, [question generators, easy to hard])
   Text uses $...$ for inline maths and @@...@@ for display maths. */
const R = String.raw;
let seed = 1;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const setSeed = s => { seed = s | 0; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const nz = (a, b) => { let v; do v = ri(a, b); while (!v); return v; };
const pick = a => a[ri(0, a.length - 1)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const n2 = v => { const r = Math.round(v * 100) / 100; return String(r === 0 ? 0 : r); };
const n3 = v => { const r = Math.round(v * 1000) / 1000; return String(r === 0 ? 0 : r); };
const pn = v => v < 0 ? `(${n3(v)})` : n3(v);
const sg = v => v < 0 ? `- ${n3(-v)}` : `+ ${n3(v)}`;
const fr = (a, b) => { const g = gcd(a, b) || 1; a /= g; b /= g; if (b < 0) { a = -a; b = -b; } return b === 1 ? String(a) : `${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{${b}}`; };
/* coefficients (highest power first) -> "3x^2 - x + 4"; readable as TeX and as a typed answer */
const poly = (c, v = 'x') => { let s = ''; c.forEach((k, i) => { if (!k) return; const p = c.length - 1 - i, m = Math.abs(k), b = p ? (m === 1 ? '' : m) + v + (p > 1 ? '^' + p : '') : m; s += s ? (k < 0 ? ' - ' : ' + ') + b : (k < 0 ? '-' : '') + b; }); return s || '0'; };
const mat = m => `\\begin{bmatrix}${m.map(r => r.map(n3).join(' & ')).join(' \\\\ ')}\\end{bmatrix}`;
const vec = v => mat(v.map(x => [x]));
/* question builders */
const N = (q, a, s, o) => ({ k: 'n', q, a, s, ...o });
const X = (q, a, s, o) => ({ k: 'x', q, a, s, ...o });
const M = (q, a, s, o) => ({ k: 'm', q, a, s, ...o });
const S = (q, a, s, o) => ({ k: 's', q, a, s, ...o });
const C = (q, opts, s, o) => ({ k: 'c', q, a: opts[0], c: shuffle([...new Set(opts)]), s, ...o });
const D2 = ' Round to 2 decimals.';

/* small graph on squared paper */
function plot(o) {
  const [a, b] = o.x, [c, d] = o.y, W = 340, H = o.eq ? Math.round(W * (d - c) / (b - a)) : 220;
  const X_ = x => (x - a) / (b - a) * W, Y_ = y => H - (y - c) / (d - c) * H, f1 = v => v.toFixed(1);
  let s = '';
  const sx = (b - a) > 14 ? 2 : 1, sy = (d - c) > 14 ? 2 : (d - c) < 3 ? .5 : 1;
  for (let x = Math.ceil(a / sx) * sx; x <= b; x += sx) s += `<line class="g" x1="${f1(X_(x))}" x2="${f1(X_(x))}" y1="0" y2="${H}"/>`;
  for (let y = Math.ceil(c / sy) * sy; y <= d; y += sy) s += `<line class="g" y1="${f1(Y_(y))}" y2="${f1(Y_(y))}" x1="0" x2="${W}"/>`;
  if (o.fill) { const [f, p, q] = o.fill; let t = `M${f1(X_(p))} ${f1(Y_(0))}`; for (let i = 0; i <= 60; i++) { const x = p + (q - p) * i / 60; t += `L${f1(X_(x))} ${f1(Y_(f(x)))}`; } s += `<path class="area" d="${t}L${f1(X_(q))} ${f1(Y_(0))}Z"/>`; }
  s += `<line class="ax" x1="0" x2="${W}" y1="${f1(Y_(0))}" y2="${f1(Y_(0))}"/><line class="ax" y1="0" y2="${H}" x1="${f1(X_(0))}" x2="${f1(X_(0))}"/>`;
  (o.f || []).forEach(([f, k = 'k1']) => { let t = '', on = 0; for (let i = 0; i <= 200; i++) { const x = a + (b - a) * i / 200, y = f(x); if (!isFinite(y) || y < c - (d - c) || y > d + (d - c)) { on = 0; continue; } t += `${on ? 'L' : 'M'}${f1(X_(x))} ${f1(Y_(y))}`; on = 1; } s += `<path class="${k}" d="${t}"/>`; });
  if (o.circle) s += `<circle class="k1" cx="${f1(X_(0))}" cy="${f1(Y_(0))}" r="${f1(X_(o.circle) - X_(0))}"/>`;
  (o.poly || []).forEach(p => s += `<polygon class="area" points="${p.map(([x, y]) => f1(X_(x)) + ',' + f1(Y_(y))).join(' ')}"/>`);
  (o.v || []).forEach(([x0, y0, x1, y1, k = 'k1', l]) => { const p = X_(x1), q = Y_(y1), t = Math.atan2(q - Y_(y0), p - X_(x0)), h = z => `${f1(p - 11 * Math.cos(t + z))},${f1(q - 11 * Math.sin(t + z))}`; s += `<line class="${k}" x1="${f1(X_(x0))}" y1="${f1(Y_(y0))}" x2="${f1(p)}" y2="${f1(q)}"/><polygon class="${k} head" points="${f1(p)},${f1(q)} ${h(.42)} ${h(-.42)}"/>`; if (l) s += `<text x="${f1(Math.min(W - 40, p + 8))}" y="${f1(Math.max(16, q - 6))}">${l}</text>`; });
  (o.p || []).forEach(([x, y, l]) => { s += `<circle class="dot" cx="${f1(X_(x))}" cy="${f1(Y_(y))}" r="5"/>`; if (l) s += `<text x="${f1(Math.min(W - 60, X_(x) + 9))}" y="${f1(Math.max(16, Y_(y) - 9))}">${l}</text>`; });
  (o.t || []).forEach(([x, y, l]) => s += `<text x="${f1(X_(x))}" y="${f1(Y_(y))}">${l}</text>`);
  return `<svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.alt || 'Graph'}">${s}</svg>`;
}

const SECTIONS = [], TOPICS = [], TOPIC = {};
let curSec;
const SEC = (track, id, name, level, anchors) => { curSec = { track, id, name, level, anchors, topics: [] }; SECTIONS.push(curSec); };
const T = (id, name, pre, idea, watch, use, fig, gens) => { const t = { id, name, pre, idea, watch, use, fig, gens, sec: curSec.id, track: curSec.track, i: TOPICS.length }; curSec.topics.push(t); TOPICS.push(t); TOPIC[id] = t; };

/* ============ 1. ALGEBRA ============ */
SEC('core', 'alg', 'Algebra from the ground up', 'Std 8', ['lin2', 'dbl', 'facq']);

T('neg', 'Negative numbers', [],
  R`Think of a number line. Adding moves right, subtracting moves left. Subtracting a negative means removing a debt, so you move right: $5 - (-3) = 8$.<br>For multiplying and dividing, count the minus signs. An even count gives a plus, an odd count gives a minus: $(-4)(-2) = 8$, but $(-4)(2) = -8$.`,
  R`$-3^2$ is $-9$, because the power acts first and the minus stays outside. $(-3)^2$ is $9$.`,
  R`Weights and gradients in a model are negative about half the time.`, null, [
  () => { const a = ri(-9, 9), b = ri(-9, -1); return N(R`Work out $${a} - (${b})$`, a - b, [R`Subtracting a negative is the same as adding: $${a} + ${-b}$`, R`$= ${a - b}$`]); },
  () => { const a = nz(-9, 9), b = ri(-9, -2), c = nz(-9, 9); return N(R`Work out $${pn(a)} \times (${b}) ${sg(c)}$`, a * b + c, [R`Multiply first: $${pn(a)} \times (${b}) = ${a * b}$`, R`Then $${a * b} ${sg(c)} = ${a * b + c}$`]); },
  () => { const a = ri(2, 6), b = ri(2, 9); return N(R`Work out $(-${a})^2 - ${a}^2 \times (-${b})$`, a * a + a * a * b, [R`Powers first: $(-${a})^2 = ${a * a}$ and $${a}^2 = ${a * a}$`, R`Then multiply: $${a * a} \times (-${b}) = ${-a * a * b}$`, R`$${a * a} - (${-a * a * b}) = ${a * a + a * a * b}$`]); }]);

T('terms', 'Letters and like terms', ['neg'],
  R`A letter is a box holding a number you don't know yet. $3x$ means three of those boxes. You can only add boxes of the same kind: $3x + 2x = 5x$, exactly as 3 pens and 2 pens make 5 pens.<br>$3x + 2$ stays as it is, because boxes and loose numbers are different kinds. $x$ and $x^2$ are different kinds too.`,
  R`$x$ means $1x$, so $4x - x = 3x$, not $4$.`,
  R`Model formulas are long sums of terms. Collecting them is how you simplify a loss function.`, null, [
  () => { const a = ri(2, 9), b = nz(-6, 9), c = nz(-9, 9); const k = a + b || 1, b2 = k - a; return X(R`Simplify $${poly([a, 0])} ${sg(c)} ${b2 < 0 ? '-' : '+'} ${poly([Math.abs(b2), 0])}$`, poly([k, c]), [R`Group the $x$ terms: $${a} ${sg(b2)} = ${k}$ of them`, R`The plain number stays: $${poly([k, c])}$`], { r: 'exp' }); },
  () => { const a = nz(-6, 9), b = nz(-6, 9), c = nz(-9, 9), d = nz(-9, 9); return X(R`Simplify $(${poly([a, c])}) + (${poly([b, d])})$`, poly([a + b, c + d]), [R`$x$ terms: $${a} ${sg(b)} = ${a + b}$`, R`Numbers: $${c} ${sg(d)} = ${c + d}$`, R`$${poly([a + b, c + d])}$`], { r: 'exp' }); },
  () => { const a = ri(2, 7), x = nz(-5, 6), b = nz(-9, 9); return N(R`If $x = ${x}$, what is $${poly([a, b])}$?`, a * x + b, [R`Put ${x} in place of $x$: $${a} \times ${pn(x)} ${sg(b)}$`, R`$= ${a * x} ${sg(b)} = ${a * x + b}$`]); }]);

T('expand', 'Expanding brackets', ['terms'],
  R`$3(x + 4)$ means three lots of "$x$ and 4". Three lots of $x$ is $3x$ and three lots of 4 is 12, so @@3(x+4) = 3x + 12@@ The number outside multiplies <b>everything</b> inside.`,
  R`A minus outside flips every sign inside: $-2(x - 5) = -2x + 10$.`,
  R`A layer in a network computes $w(x + \dots)$ again and again. Expanding shows what each weight does.`, null, [
  () => { const a = ri(2, 9), b = nz(-9, 9); return X(R`Expand $${a}(${poly([1, b])})$`, poly([a, a * b]), [R`$${a} \times x = ${a}x$`, R`$${a} \times ${pn(b)} = ${a * b}$`, R`$${poly([a, a * b])}$`], { r: 'exp' }); },
  () => { const a = ri(-7, -2), b = ri(2, 5), c = nz(-8, 8); return X(R`Expand $${a}(${poly([b, c])})$`, poly([a * b, a * c]), [R`$${a} \times ${b}x = ${a * b}x$`, R`$${a} \times ${pn(c)} = ${a * c}$`, R`$${poly([a * b, a * c])}$`], { r: 'exp' }); },
  () => { const a = ri(2, 5), b = nz(-6, 6), c = ri(2, 5), d = nz(-6, 6); return X(R`Expand and simplify $${a}(${poly([1, b])}) + ${c}(${poly([1, d])})$`, poly([a + c, a * b + c * d]), [R`First bracket: $${poly([a, a * b])}$`, R`Second bracket: $${poly([c, c * d])}$`, R`Collect like terms: $${poly([a + c, a * b + c * d])}$`], { r: 'exp' }); }]);

T('exp', 'Laws of exponents', ['neg'],
  R`$2^5$ is shorthand for $2\cdot2\cdot2\cdot2\cdot2$. Every law comes from counting the 2s.<br>Multiply: $2^3 \cdot 2^2 = 2^{5}$, add the powers. Divide: $2^5 / 2^2 = 2^3$, subtract. Power of a power: $(2^3)^2 = 2^6$, multiply.<br>Keep dividing and you pass $2^0 = 1$ and reach $2^{-1} = \frac12$. A negative power means "one over".`,
  R`$2^{-3}$ is $\frac18$, not $-8$. A negative power never makes the answer negative.`,
  R`Softmax and learning-rate schedules are built from powers.`, null, [
  () => { const a = ri(2, 9), b = ri(2, 9); return N(R`$x^{${a}} \cdot x^{${b}} = x^{\,?}$ &nbsp;What is the missing power?`, a + b, [R`Multiplying the same base adds the powers`, R`$${a} + ${b} = ${a + b}$`]); },
  () => { const a = ri(2, 6), b = ri(2, 5), c = ri(2, 9); return N(R`$\dfrac{(x^{${a}})^{${b}}}{x^{${c}}} = x^{\,?}$ &nbsp;What is the missing power?`, a * b - c, [R`Power of a power multiplies: $${a} \times ${b} = ${a * b}$`, R`Dividing subtracts: $${a * b} - ${c} = ${a * b - c}$`]); },
  () => { const b = ri(2, 5), p = b === 2 ? ri(2, 5) : b === 5 ? 2 : ri(2, 3); return N(R`Write $${b}^{-${p}}$ as a fraction.`, 1 / b ** p, [R`A negative power means one over: $\frac{1}{${b}^{${p}}}$`, R`$= \frac{1}{${b ** p}}$`], { show: `1/${b ** p}`, tol: 1e-5 }); }]);

T('lin1', 'Equations with one unknown', ['terms'],
  R`An equation is a balance scale. Whatever you do to one side, do to the other, and it stays level. The aim is to get $x$ alone.<br>For $3x + 5 = 20$, undo things in reverse order. Take 5 off both sides to get $3x = 15$, then divide both by 3 to get $x = 5$. Put 5 back in to check.`,
  R`Undo the adding first and the multiplying second. Dividing first is legal, but you must then divide every term.`,
  R`Finding the best weight in the simplest model comes down to one equation like this.`, null, [
  () => { const x = nz(-9, 9), b = nz(-9, 9); return N(R`Solve $x ${sg(b)} = ${x + b}$`, x, [R`${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)} on both sides`, R`$x = ${x}$`]); },
  () => { const a = ri(2, 9), x = nz(-9, 9), b = nz(-12, 12); return N(R`Solve $${poly([a, b])} = ${a * x + b}$`, x, [R`${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)} on both sides: $${a}x = ${a * x}$`, R`Divide both sides by ${a}: $x = ${x}$`]); },
  () => { const a = ri(2, 6), x = nz(-7, 7), b = nz(-6, 6), c = nz(-9, 9); return N(R`Solve $${a}(${poly([1, b])}) ${sg(c)} = ${a * (x + b) + c}$`, x, [R`${c > 0 ? 'Subtract' : 'Add'} ${Math.abs(c)}: $${a}(${poly([1, b])}) = ${a * (x + b)}$`, R`Divide by ${a}: $${poly([1, b])} = ${x + b}$`, R`$x = ${x}$`]); }]);

T('lin2', 'Unknown on both sides', ['lin1', 'expand'],
  R`When $x$ sits on both sides, remove the smaller amount of $x$ from both. In $5x + 2 = 3x + 10$, take $3x$ off each side: $2x + 2 = 10$. Now it is an equation you already know how to solve.`,
  R`Move $x$ terms by adding or subtracting the whole term. $5x = 3x + 8$ becomes $2x = 8$, not $x = 8$.`,
  R`Setting two predictions equal, to find where one model overtakes another, gives exactly this shape.`, null, [
  () => { const c = ri(2, 5), d = ri(2, 5), a = c + d, x = nz(-8, 8), b = nz(-9, 9); return N(R`Solve $${poly([a, b])} = ${poly([c, d * x + b])}$`, x, [R`Subtract $${c}x$ from both sides: $${poly([d, b])} = ${d * x + b}$`, R`${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)}: $${d}x = ${d * x}$`, R`$x = ${x}$`]); },
  () => { const a = ri(3, 7), b = nz(-5, 5), c = ri(1, a - 1), x = nz(-6, 6), e = a * (x + b) - c * x; return N(R`Solve $${a}(${poly([1, b])}) = ${poly([c, e])}$`, x, [R`Expand: $${poly([a, a * b])} = ${poly([c, e])}$`, R`Subtract $${poly([c, 0])}$: $${poly([a - c, a * b])} = ${e}$`, R`$${poly([a - c, 0])} = ${e - a * b}$, so $x = ${x}$`]); },
  () => { const d = ri(2, 6), x = nz(-6, 6) * d, c = nz(-8, 8); return N(R`Solve $\dfrac{x}{${d}} ${sg(c)} = ${x / d + c}$`, x, [R`${c > 0 ? 'Subtract' : 'Add'} ${Math.abs(c)}: $\frac{x}{${d}} = ${x / d}$`, R`Multiply both sides by ${d}: $x = ${x}$`]); }]);

T('facc', 'Taking out a common factor', ['expand'],
  R`Factorising is expanding in reverse. Ask what divides every term. In $6x + 15$ both parts divide by 3, so write 3 outside and what is left inside: @@6x + 15 = 3(2x + 5)@@ Expand it again in your head to check.`,
  R`Take out the <b>largest</b> common factor. $2(6x + 8)$ is true for $12x + 16$, but it isn't finished: $4(3x+4)$ is.`,
  R`Factoring out shared terms is how gradient formulas get short enough to code.`, null, [
  () => { const g = ri(2, 8), a = pick([1, 2, 3, 5]), b = pick([-7, -5, -4, -1, 1, 4, 7]).valueOf(); const [p, q] = gcd(a, b) > 1 ? [1, b] : [a, b]; return X(R`Factorise fully $${poly([g * p, g * q])}$`, `${g}(${poly([p, q])})`, [R`The largest number dividing both terms is ${g}`, R`$${g * p}x \div ${g} = ${poly([p, 0])}$ and $${g * q} \div ${g} = ${q}$`, R`$${g}(${poly([p, q])})$`], { r: 'fac', lead: String(g) }); },
  () => { const g = ri(2, 6), [p, q] = pick([[2, 3], [3, -2], [1, 4], [5, 2], [2, -5], [3, 4], [1, -3]]); return X(R`Factorise fully $${poly([g * p, g * q, 0])}$`, `${g}x(${poly([p, q])})`, [R`Both terms contain ${g} and an $x$, so $${g}x$ comes out`, R`Left inside: $${poly([p, q])}$`, R`$${g}x(${poly([p, q])})$`], { r: 'fac', lead: g + 'x' }); }]);

T('dbl', 'Multiplying two brackets', ['expand', 'exp'],
  R`In $(x+2)(x+3)$ every term of the first bracket meets every term of the second. Picture a rectangle $x+2$ wide and $x+3$ tall, cut into four pieces: $x^2$, $3x$, $2x$ and $6$. Add the pieces: @@(x+2)(x+3) = x^2 + 5x + 6@@ Notice $5 = 2+3$ and $6 = 2\times3$. That pattern unlocks factorising.`,
  R`$(x+3)^2$ is $x^2 + 6x + 9$, not $x^2 + 9$. The two middle pieces count.`,
  R`Squared-error loss is $(wx + b - y)^2$. Expanding it shows why its graph is a parabola.`, null, [
  () => { const a = ri(1, 7), b = ri(1, 7); return X(R`Expand $(x + ${a})(x + ${b})$`, poly([1, a + b, a * b]), [R`Four products: $x^2 + ${poly([b, 0])} + ${poly([a, 0])} + ${a * b}$`, R`Middle terms: $${a} + ${b} = ${a + b}$`, R`$${poly([1, a + b, a * b])}$`], { r: 'exp' }); },
  () => { const a = nz(-7, 7), b = nz(-7, 7); return X(R`Expand $(${poly([1, a])})(${poly([1, b])})$`, poly([1, a + b, a * b]), [R`Middle: $${a} ${sg(b)} = ${a + b}$`, R`Last: $${a} \times ${pn(b)} = ${a * b}$`, R`$${poly([1, a + b, a * b])}$`], { r: 'exp' }); },
  () => { const a = ri(2, 4), b = nz(-6, 6); return X(R`Expand $(${poly([a, b])})^2$`, poly([a * a, 2 * a * b, b * b]), [R`Square the first: $${a * a}x^2$`, R`Twice the product: $2 \cdot ${a}x \cdot ${pn(b)} = ${2 * a * b}x$`, R`Square the last: ${b * b}`, R`$${poly([a * a, 2 * a * b, b * b])}$`], { r: 'exp' }); }]);

T('facq', 'Factorising quadratics', ['dbl', 'facc'],
  R`To undo $(x+p)(x+q) = x^2 + (p+q)x + pq$, hunt for two numbers that <b>multiply</b> to the last number and <b>add</b> to the middle one.<br>For $x^2 + 7x + 12$, the pairs making 12 are 1·12, 2·6 and 3·4. Only 3 and 4 add to 7, so it is $(x+3)(x+4)$.`,
  R`If the last number is negative, the two numbers have opposite signs. If it's positive, they share the sign of the middle term.`,
  R`Finding eigenvalues of a small matrix means factorising a quadratic.`, null, [
  () => { const a = ri(1, 7), b = ri(1, 7); return X(R`Factorise $${poly([1, a + b, a * b])}$`, `(x+${a})(x+${b})`, [R`Two numbers that multiply to ${a * b} and add to ${a + b}`, R`They are ${a} and ${b}`, R`$(x + ${a})(x + ${b})$`], { r: 'fac' }); },
  () => { const a = ri(1, 8), b = -ri(1, 8); const p = a === -b ? a + 1 : a; return X(R`Factorise $${poly([1, p + b, p * b])}$`, `(x+${p})(x-${-b})`, [R`Multiply to ${p * b}, add to ${p + b}`, R`They are ${p} and ${b}`, R`$(x + ${p})(x - ${-b})$`], { r: 'fac' }); },
  () => { const a = ri(2, 11); return X(R`Factorise $x^2 - ${a * a}$`, `(x+${a})(x-${a})`, [R`A square minus a square: $x^2 - a^2 = (x+a)(x-a)$`, R`$${a * a} = ${a}^2$, so $(x + ${a})(x - ${a})$`], { r: 'fac' }); }]);

/* ============ 2. EQUATIONS ============ */
SEC('core', 'eqn', 'Equations and inequalities', 'Std 9–10', ['ineq', 'sim', 'qform']);

T('surd', 'Square roots', ['exp'],
  R`$\sqrt{a}$ is the positive number whose square is $a$. A root splits over multiplication: $\sqrt{50} = \sqrt{25}\cdot\sqrt{2} = 5\sqrt2$. So find the biggest perfect square hiding inside.<br>A root is also a power: $\sqrt{x} = x^{1/2}$, since $x^{1/2}\cdot x^{1/2} = x$.`,
  R`Roots do not split over addition. $\sqrt{9+16} = 5$, not $3 + 4$.`,
  R`The length of a vector, and the $\sqrt{d}$ in transformer attention, are square roots.`, null, [
  () => { const a = ri(2, 9), b = pick([2, 3, 5, 6, 7]); return N(R`$\sqrt{${a * a * b}} = k\sqrt{${b}}$. What is $k$?`, a, [R`$${a * a * b} = ${a * a} \times ${b}$ and ${a * a} is a perfect square`, R`$\sqrt{${a * a}} = ${a}$, so $k = ${a}$`]); },
  () => { const a = pick([4, 9, 16, 25, 36, 49]), p = pick([1, 3]); const r = Math.sqrt(a); return N(R`Work out $${a}^{${p}/2}$`, r ** p, [R`The half means square root: $\sqrt{${a}} = ${r}$`, p === 3 ? R`Then cube it: $${r}^3 = ${r ** 3}$` : R`$${a}^{1/2} = ${r}$`]); },
  () => { const a = ri(2, 6), c = ri(2, 6), b = pick([2, 3, 5]); return N(R`$\sqrt{${a * a * b}} + \sqrt{${c * c * b}} = k\sqrt{${b}}$. What is $k$?`, a + c, [R`$\sqrt{${a * a * b}} = ${a}\sqrt{${b}}$`, R`$\sqrt{${c * c * b}} = ${c}\sqrt{${b}}$`, R`Like terms: $${a} + ${c} = ${a + c}$`]); }]);

T('rearr', 'Rearranging formulas', ['lin2'],
  R`Solve for a letter exactly as you solve for $x$, treating the other letters as ordinary numbers. From $y = mx + c$, subtract $c$, then divide by $m$: @@x = \frac{y - c}{m}@@ You did the same moves as with numbers. You just can't tidy up as much.`,
  R`When you divide by $m$, divide the whole side. It is $\frac{y-c}{m}$, not $y - \frac{c}{m}$.`,
  R`Reading papers means rearranging formulas full of letters. This is the skill underneath.`, null, [
  () => { const a = ri(2, 9), b = nz(-9, 9); return C(R`$y = ${poly([a, b])}$. Make $x$ the subject.`, [R`$x = \frac{y ${sg(-b)}}{${a}}$`, R`$x = \frac{y ${sg(b)}}{${a}}$`, R`$x = \frac{y}{${a}} ${sg(-b)}$`, R`$x = ${a}(y ${sg(-b)})$`], [R`${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)}: $y ${sg(-b)} = ${a}x$`, R`Divide the whole side by ${a}: $x = \frac{y ${sg(-b)}}{${a}}$`]); },
  () => { const [q, o, s] = pick([[R`$A = \frac12 b h$, solve for $h$`, [R`$h = \frac{2A}{b}$`, R`$h = \frac{A}{2b}$`, R`$h = 2Ab$`, R`$h = \frac{b}{2A}$`], [R`Multiply by 2: $2A = bh$`, R`Divide by $b$: $h = \frac{2A}{b}$`]], [R`$z = \frac{x - \mu}{\sigma}$, solve for $x$`, [R`$x = \mu + z\sigma$`, R`$x = \frac{z + \mu}{\sigma}$`, R`$x = z\sigma - \mu$`, R`$x = \sigma(z + \mu)$`], [R`Multiply by $\sigma$: $z\sigma = x - \mu$`, R`Add $\mu$: $x = \mu + z\sigma$`]], [R`$P = 2(l + w)$, solve for $w$`, [R`$w = \frac{P}{2} - l$`, R`$w = \frac{P - l}{2}$`, R`$w = P - 2l$`, R`$w = 2P - l$`], [R`Divide by 2: $\frac{P}{2} = l + w$`, R`Subtract $l$: $w = \frac{P}{2} - l$`]], [R`$E = mc^2$, solve for $c$ (positive)`, [R`$c = \sqrt{\frac{E}{m}}$`, R`$c = \frac{\sqrt{E}}{m}$`, R`$c = \frac{E}{2m}$`, R`$c = \sqrt{Em}$`], [R`Divide by $m$: $\frac{E}{m} = c^2$`, R`Take the square root: $c = \sqrt{\frac{E}{m}}$`]]]); return C(q, o, s); }]);

T('ineq', 'Inequalities', ['lin2'],
  R`$x > 3$ describes a whole stretch of the number line instead of one point. Solve it like an equation, with one extra rule: when you multiply or divide by a <b>negative</b>, the sign flips.<br>Why? $2 < 5$ is true, but multiply both by $-1$ and $-2$ sits to the right of $-5$. So $-2 > -5$.`,
  R`Only multiplying or dividing by a negative flips the sign. Subtracting never does.`,
  R`Classifiers decide with inequalities: predict "yes" if $wx + b > 0$.`, null, [
  () => { const a = ri(2, 7), x = nz(-6, 6), b = nz(-9, 9), s = pick(['<', '>']); const f = s === '<' ? '>' : '<'; return C(R`Solve $${poly([a, b])} ${s} ${a * x + b}$`, [R`$x ${s} ${x}$`, R`$x ${f} ${x}$`, R`$x ${s} ${x + 1 || 2}$`, R`$x ${f} ${-x}$`], [R`${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)}: $${a}x ${s} ${a * x}$`, R`Divide by ${a} (positive, no flip): $x ${s} ${x}$`]); },
  () => { const a = ri(2, 7), x = nz(-6, 6), b = nz(-9, 9), s = pick(['<', '>']); const f = s === '<' ? '>' : '<'; return C(R`Solve $${b} - ${a}x ${s} ${b - a * x}$`, [R`$x ${f} ${x}$`, R`$x ${s} ${x}$`, R`$x ${s} ${-x}$`, R`$x ${f} ${-x}$`], [R`${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)}: $-${a}x ${s} ${-a * x}$`, R`Divide by $-${a}$ and flip the sign: $x ${f} ${x}$`]); }]);

T('sim', 'Two equations, two unknowns', ['lin2'],
  R`One equation in $x$ and $y$ has endless answers; they form a line. A second equation is a second line. The pair that satisfies both is where the lines cross.<br><b>Elimination:</b> add or subtract the equations so one letter vanishes. With $x + y = 7$ and $x - y = 1$, adding gives $2x = 8$, so $x = 4$ and then $y = 3$.`,
  R`When you multiply an equation to match coefficients, multiply its right side as well.`,
  R`This is linear algebra in its smallest form. A matrix is a tidy way to store equations like these.`,
  () => plot({ x: [-1, 8], y: [-2, 7], f: [[x => 7 - x], [x => x - 1, 'k2']], p: [[4, 3, '(4, 3)']], alt: 'Two lines crossing at (4, 3)' }), [
  () => { const x = nz(-6, 8), y = nz(-6, 8); return M(R`Solve &nbsp;$x + y = ${x + y}$, &nbsp;$x - y = ${x - y}$`, [[x], [y]], [R`Add them: $2x = ${2 * x}$, so $x = ${x}$`, R`Then $y = ${x + y} - ${pn(x)} = ${y}$`], { rows: ['x', 'y'] }); },
  () => { const x = nz(-5, 5), y = nz(-5, 5), a = ri(2, 5), b = ri(1, 4), c = ri(a + 1, 8); return M(R`Solve &nbsp;$${a}x + ${b === 1 ? '' : b}y = ${a * x + b * y}$, &nbsp;$${c}x + ${b === 1 ? '' : b}y = ${c * x + b * y}$`, [[x], [y]], [R`The $y$ parts match, so subtract the first from the second: $${c - a === 1 ? '' : c - a}x = ${(c - a) * x}$`, R`$x = ${x}$`, R`Put it back: $${b === 1 ? '' : b}y = ${a * x + b * y} - ${pn(a * x)} = ${b * y}$, so $y = ${y}$`], { rows: ['x', 'y'] }); },
  () => { const x = nz(-5, 5), y = nz(-5, 5), a = ri(2, 4), b = ri(2, 5); return M(R`Solve &nbsp;$x + ${a}y = ${x + a * y}$, &nbsp;$${b}x - y = ${b * x - y}$`, [[x], [y]], [R`Multiply the second by ${a}: $${a * b}x - ${a}y = ${a * (b * x - y)}$`, R`Add the first: $${a * b + 1}x = ${(a * b + 1) * x}$, so $x = ${x}$`, R`Then $y = ${b} \times ${pn(x)} - ${pn(b * x - y)} = ${y}$`], { rows: ['x', 'y'] }); }]);

T('quadf', 'Quadratic equations by factorising', ['facq', 'lin1'],
  R`If two numbers multiply to 0, one of them must be 0. That fact solves quadratics. Factorise $x^2 - 5x + 6 = 0$ into $(x-2)(x-3) = 0$. Either $x - 2 = 0$ or $x - 3 = 0$, so $x = 2$ or $x = 3$.<br>On a graph, these are the places where the curve crosses the $x$-axis.`,
  R`Get 0 on one side first. $(x-2)(x-3) = 5$ tells you nothing useful.`,
  R`Finding where a derivative is zero often gives you a quadratic to solve.`,
  () => plot({ x: [-1, 6], y: [-1.5, 6], f: [[x => (x - 2) * (x - 3)]], p: [[2, 0, '2'], [3, 0, '3']], alt: 'Parabola crossing the axis at 2 and 3' }), [
  () => { const a = nz(-7, 7), b = nz(-7, 7); return S(R`Solve $${poly([1, -a - b, a * b])} = 0$`, [a, b], [R`Factorise: $(${poly([1, -a])})(${poly([1, -b])}) = 0$`, a === b ? R`Both brackets give $x = ${a}$` : R`$x = ${a}$ or $x = ${b}$`]); },
  () => { const a = nz(-6, 6), b = nz(-6, 6), k = ri(1, 9), c = a * b; return S(R`Solve $${poly([1, -a - b, c + k])} = ${k}$`, [a, b], [R`Subtract ${k} to get 0 on the right: $${poly([1, -a - b, c])} = 0$`, R`$(${poly([1, -a])})(${poly([1, -b])}) = 0$`, a === b ? R`$x = ${a}$` : R`$x = ${a}$ or $x = ${b}$`]); }]);

T('qform', 'The quadratic formula', ['quadf', 'surd'],
  R`Some quadratics don't factorise nicely. For any $ax^2 + bx + c = 0$: @@x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}@@ The part under the root, $b^2 - 4ac$, is the <b>discriminant</b>. Positive means two solutions, zero means one, and negative means no real solution, because the curve never touches the axis.`,
  R`Include the sign of $b$. If $b = -3$, then $-b = 3$ and $b^2 = 9$.`,
  R`You will use this to get eigenvalues of any $2\times2$ matrix.`, null, [
  () => { const a = ri(1, 4), b = nz(-7, 7), c = nz(-5, 5); return N(R`Find the discriminant of $${poly([a, b, c])} = 0$`, b * b - 4 * a * c, [R`$b^2 - 4ac = ${pn(b)}^2 - 4 \cdot ${a} \cdot ${pn(c)}$`, R`$= ${b * b} ${sg(-4 * a * c)} = ${b * b - 4 * a * c}$`]); },
  () => { let a, b, c; do { a = ri(1, 3); b = nz(-6, 6); c = nz(-5, 5); } while (rnd() < .6 && b * b >= 4 * a * c); if (rnd() < .25) { const k = ri(1, 4); a = 1; b = 2 * k; c = k * k; } const d = b * b - 4 * a * c; const o = ['Two', 'One', 'None']; const r = d > 0 ? 'Two' : d === 0 ? 'One' : 'None'; return C(R`How many real solutions does $${poly([a, b, c])} = 0$ have?`, [r, ...o.filter(x => x !== r)], [R`$b^2 - 4ac = ${b * b} ${sg(-4 * a * c)} = ${d}$`, R`${d > 0 ? 'Positive, so two' : d === 0 ? 'Zero, so one' : 'Negative, so none'}`]); },
  () => { let a, b, c, d; do { a = ri(1, 3); b = nz(-7, 7); c = nz(-6, 4); d = b * b - 4 * a * c; } while (d <= 0 || Number.isInteger(Math.sqrt(d))); const r = (-b + Math.sqrt(d)) / (2 * a); return N(R`Find the <b>larger</b> solution of $${poly([a, b, c])} = 0$.` + D2, r, [R`$b^2 - 4ac = ${d}$`, R`$x = \frac{${-b} + \sqrt{${d}}}{${2 * a}}$`, R`$x \approx ${n2(r)}$`]); }]);

T('ap', 'Arithmetic sequences', ['lin1'],
  R`In 4, 7, 10, 13, … each step adds the same amount, $d = 3$. To reach the $n$th term you take $n-1$ steps from the start: @@a_n = a_1 + (n-1)d@@ To add up many terms, pair the first with the last. Every pair has the same total, so @@S_n = \frac{n}{2}(a_1 + a_n)@@`,
  R`The 10th term is 9 steps from the 1st, not 10.`,
  R`Counting the operations in nested loops, such as attention over all earlier tokens, uses this sum.`, null, [
  () => { const a = nz(-9, 12), d = nz(-6, 9), n = ri(8, 25); return N(R`The sequence starts $${a}, ${a + d}, ${a + 2 * d}, \dots$ What is term number ${n}?`, a + (n - 1) * d, [R`Each step is $${d}$`, R`$a_{${n}} = ${a} + ${n - 1} \times ${pn(d)}$`, R`$= ${a + (n - 1) * d}$`]); },
  () => { const a = ri(1, 9), d = ri(2, 6), n = ri(8, 20), l = a + (n - 1) * d; return N(R`Add the first ${n} terms of $${a}, ${a + d}, ${a + 2 * d}, \dots$`, n * (a + l) / 2, [R`Last term: $${a} + ${n - 1}\times${d} = ${l}$`, R`$S = \frac{${n}}{2}(${a} + ${l}) = ${n * (a + l) / 2}$`]); }]);

/* ============ 3. FUNCTIONS ============ */
SEC('core', 'fun', 'Functions and graphs', 'Std 10–11', ['line', 'comp', 'loglaw']);

T('slope', 'Slope of a line', ['neg', 'lin1'],
  R`Slope says how steep a line is: how far it goes up for each step to the right. Between two points, @@m = \frac{\text{rise}}{\text{run}} = \frac{y_2 - y_1}{x_2 - x_1}@@ Slope 2 means up 2 for every 1 across. A negative slope goes downhill, and a flat line has slope 0.`,
  R`Keep the same order on top and bottom. If you start with point 2 on top, start with point 2 below.`,
  R`Slope is the single most important idea for ML. Training a model means following slopes downhill.`,
  () => plot({ x: [-1, 7], y: [-1, 6], f: [[x => .75 * x + .5]], v: [[2, 2, 6, 2, 'k2'], [6, 2, 6, 5, 'k2']], p: [[2, 2], [6, 5]], t: [[3.6, 1.4, 'run 4'], [4.5, 3.7, 'rise 3']], alt: 'A line rising 3 over a run of 4' }), [
  () => { const m = nz(-3, 3), b = ri(-2, 2); return N(R`What is the slope of this line?`, m, [R`From $x=0$ to $x=1$ the line goes from ${b} to ${m + b}`, R`Rise is $${m + b} - ${pn(b)} = ${m}$ over a run of 1, so the slope is $${m}$`], { fig: plot({ x: [-4, 4], y: [-5, 5], f: [[x => m * x + b]], p: [[0, b], [1, m + b]] }) }); },
  () => { const x = ri(-5, 3), y = ri(-6, 6), r = ri(1, 5), m = nz(-4, 4); return N(R`Find the slope between $(${x}, ${y})$ and $(${x + r}, ${y + m * r})$`, m, [R`Rise: $${y + m * r} - ${pn(y)} = ${m * r}$`, R`Run: $${x + r} - ${pn(x)} = ${r}$`, R`$m = \frac{${m * r}}{${r}} = ${m}$`]); },
  () => { const x = ri(-5, 3), y = ri(-6, 6), r = ri(2, 6), u = nz(-7, 7); return N(R`Find the slope between $(${x}, ${y})$ and $(${x + r}, ${y + u})$. A fraction is fine.`, u / r, [R`Rise: $${u}$, run: $${r}$`, R`$m = ${fr(u, r)}$`]); }]);

T('line', 'Equation of a line', ['slope'],
  R`Every non-vertical line is @@y = mx + c@@ Start at height $c$ on the $y$-axis, then climb $m$ for each step right.<br>If you know the slope and one point, put the point in and solve for $c$.`,
  R`$c$ is the height at $x = 0$, not the height at whichever point you were given.`,
  R`Linear regression is this equation with new names: $\hat y = wx + b$. The slope is the weight and the intercept is the bias.`,
  () => plot({ x: [-3, 5], y: [-3, 6], f: [[x => 1.5 * x + 1]], p: [[0, 1, 'c = 1'], [2, 4]], alt: 'The line y = 1.5x + 1' }), [
  () => { const m = nz(-6, 6), c = nz(-9, 9), x = nz(-5, 5); return N(R`On the line $y = ${poly([m, c])}$, what is $y$ when $x = ${x}$?`, m * x + c, [R`$y = ${m} \times ${pn(x)} ${sg(c)}$`, R`$= ${m * x + c}$`]); },
  () => { const m = nz(-5, 5), c = nz(-8, 8), x = nz(-5, 5); return N(R`A line has slope ${m} and passes through $(${x}, ${m * x + c})$. Find its intercept $c$.`, c, [R`Put the point in: $${m * x + c} = ${m} \times ${pn(x)} + c$`, R`$c = ${m * x + c} - ${pn(m * x)} = ${c}$`]); },
  () => { const m = nz(-4, 4), c = nz(-7, 7), x = ri(-4, 1), r = ri(1, 4), u = x + r; return X(R`Find the line through $(${x}, ${m * x + c})$ and $(${u}, ${m * u + c})$. Write the right side of $y = \dots$`, poly([m, c]), [R`Slope: $\frac{${m * r}}{${r}} = ${m}$`, R`Intercept: $${m * x + c} - ${pn(m * x)} = ${c}$`, R`$y = ${poly([m, c])}$`]); }]);

T('func', 'Function notation', ['terms'],
  R`A function is a machine: a number goes in, a rule is applied, one number comes out. You're a frontend engineer, so read $f(x) = x^2 + 1$ as<br><code>const f = x =&gt; x**2 + 1</code><br>$f(3)$ calls it with 3, giving 10. $f(a+1)$ passes in $a+1$, which replaces every $x$.`,
  R`$f(x)$ is not $f$ times $x$. It is a call.`,
  R`A neural network is one large function: pixels or tokens go in, predictions come out.`, null, [
  () => { const a = nz(-4, 5), b = nz(-6, 6), c = ri(-6, 6), x = nz(-4, 4); return N(R`$f(x) = ${poly([a, b, c])}$. Find $f(${x})$`, a * x * x + b * x + c, [R`Put ${x} in for $x$: $${a}\cdot${pn(x)}^2 ${sg(b)}\cdot${pn(x)} ${c ? sg(c) : ''}$`, R`$= ${a * x * x} ${sg(b * x)} ${c ? sg(c) : ''} = ${a * x * x + b * x + c}$`]); },
  () => { const a = ri(2, 6), b = nz(-8, 8), x = nz(-7, 7); return N(R`$f(x) = ${poly([a, b])}$. For which $x$ is $f(x) = ${a * x + b}$?`, x, [R`Solve $${poly([a, b])} = ${a * x + b}$`, R`$${a}x = ${a * x}$, so $x = ${x}$`]); },
  () => { const a = ri(2, 6), b = nz(-8, 8), h = nz(-4, 4); return X(R`$f(x) = ${poly([a, b])}$. Write $f(${poly([1, h])})$ in expanded form.`, poly([a, a * h + b]), [R`Replace $x$ by the whole bracket: $${a}(${poly([1, h])}) ${sg(b)}$`, R`$${poly([a, a * h])} ${sg(b)} = ${poly([a, a * h + b])}$`], { r: 'exp' }); }]);

T('comp', 'Functions inside functions', ['func', 'dbl'],
  R`$f(g(x))$ runs $g$ first and feeds the result to $f$, like nested calls <code>f(g(x))</code> in code. Work from the inside out.<br>With $g(x) = x + 1$ and $f(x) = x^2$: $f(g(2)) = f(3) = 9$, while $g(f(2)) = g(4) = 5$. The order matters.`,
  R`$f(g(x))$ is not $f(x)\cdot g(x)$.`,
  R`A deep network is layer inside layer inside layer. The "deep" refers to this nesting.`, null, [
  () => { const a = ri(2, 5), b = nz(-6, 6), c = nz(-4, 4), x = nz(-4, 4), g = x + c; return N(R`$f(x) = ${poly([a, b])}$ and $g(x) = ${poly([1, c])}$. Find $f(g(${x}))$`, a * g + b, [R`Inside first: $g(${x}) = ${g}$`, R`$f(${g}) = ${a}\cdot${pn(g)} ${sg(b)} = ${a * g + b}$`]); },
  () => { const c = nz(-4, 4), a = ri(2, 4), x = nz(-3, 3), g = a * x + c; return N(R`$f(x) = x^2$ and $g(x) = ${poly([a, c])}$. Find $f(g(${x})) - g(f(${x}))$`, g * g - (a * x * x + c), [R`$g(${x}) = ${g}$, so $f(g(${x})) = ${g * g}$`, R`$f(${x}) = ${x * x}$, so $g(f(${x})) = ${a * x * x + c}$`, R`$${g * g} - ${pn(a * x * x + c)} = ${g * g - a * x * x - c}$`]); },
  () => { const a = ri(2, 5), b = nz(-6, 6), c = ri(2, 5), d = nz(-6, 6); return X(R`$f(x) = ${poly([a, b])}$, $g(x) = ${poly([c, d])}$. Simplify $f(g(x))$`, poly([a * c, a * d + b]), [R`$f(g(x)) = ${a}(${poly([c, d])}) ${sg(b)}$`, R`$= ${poly([a * c, a * d + b])}$`], { r: 'exp' }); }]);

T('inv', 'Inverse functions', ['func', 'rearr'],
  R`The inverse $f^{-1}$ runs the machine backwards: if $f(2) = 7$, then $f^{-1}(7) = 2$. To find it, write $y = f(x)$ and solve for $x$.<br>If $f$ doubles then adds 3, the inverse subtracts 3 then halves. The steps undo in reverse order.`,
  R`$f^{-1}(x)$ is not $\frac{1}{f(x)}$. The $-1$ here means "undo".`,
  R`Log undoes exp, and that pair appears in nearly every loss function.`, null, [
  () => { const a = ri(2, 7), b = nz(-9, 9), x = nz(-7, 7); return N(R`$f(x) = ${poly([a, b])}$. Find $f^{-1}(${a * x + b})$`, x, [R`Which input gives ${a * x + b}? Solve $${poly([a, b])} = ${a * x + b}$`, R`$x = ${x}$`]); },
  () => { const a = ri(2, 9), b = nz(-9, 9); return C(R`Which is the inverse of $f(x) = ${poly([a, b])}$?`, [R`$\frac{x ${sg(-b)}}{${a}}$`, R`$\frac{x}{${a}} ${sg(-b)}$`, R`$\frac{1}{${poly([a, b])}}$`, R`$\frac{x ${sg(b)}}{${a}}$`], [R`$f$ multiplies by ${a}, then ${b > 0 ? 'adds' : 'subtracts'} ${Math.abs(b)}`, R`Undo in reverse: ${b > 0 ? 'subtract' : 'add'} ${Math.abs(b)}, then divide by ${a}`, R`$\frac{x ${sg(-b)}}{${a}}$`]); }]);

T('parab', 'Parabolas', ['func', 'dbl'],
  R`The graph of $x^2$ is a bowl with its lowest point at 0. Shift it: $y = (x - h)^2 + k$ has its lowest point, the <b>vertex</b>, at $(h, k)$. A square can't go below 0, so the smallest value happens when the bracket is 0.<br>For $ax^2 + bx + c$, the vertex sits at $x = -\frac{b}{2a}$. If $a$ is negative, the bowl turns upside down.`,
  R`$(x - 3)^2$ shifts the bowl to the <b>right</b>, to $x = +3$.`,
  R`Squared-error loss is a bowl. The bottom of the bowl is the best model.`,
  () => plot({ x: [-1, 7], y: [-1, 7], f: [[x => (x - 3) ** 2 + 1]], p: [[3, 1, 'vertex (3, 1)']], alt: 'Parabola with vertex at (3, 1)' }), [
  () => { const h = nz(-7, 7), k = nz(-9, 9); return M(R`Find the vertex of $y = (${poly([1, -h])})^2 ${sg(k)}$`, [[h], [k]], [R`The bracket is 0 when $x = ${h}$`, R`There $y = ${k}$, so the vertex is $(${h}, ${k})$`], { rows: ['x', 'y'] }); },
  () => { const a = pick([1, 2, 3, -1, -2]), h = nz(-6, 6), c = nz(-9, 9); return N(R`At which $x$ is the vertex of $y = ${poly([a, -2 * a * h, c])}$?`, h, [R`$x = -\frac{b}{2a} = -\frac{${-2 * a * h}}{${2 * a}}$`, R`$= ${h}$`]); },
  () => { const h = nz(-5, 5), k = nz(-9, 9); return N(R`What is the smallest value of $${poly([1, -2 * h, h * h + k])}$?`, k, [R`The vertex is at $x = -\frac{${-2 * h}}{2} = ${h}$`, R`Put it in: $${h * h} ${sg(-2 * h * h)} ${sg(h * h + k)} = ${k}$`]); }]);

T('expo', 'Exponential growth', ['exp', 'func'],
  R`In $y = a \cdot b^x$, each step <b>multiplies</b> by $b$ instead of adding. If $b > 1$ it grows slowly, then explodes. If $0 < b < 1$ it decays towards 0.<br>5% growth means multiply by 1.05 each time. The special base $e \approx 2.718$ is the one whose slope at every point equals its own height, which is why calculus loves it.`,
  R`20% growth for 2 steps is $1.2^2 = 1.44$, which is 44%, not 40%.`,
  R`Softmax uses $e^x$. Products of many small factors decay exponentially, which is the vanishing gradient problem.`,
  () => plot({ x: [-3, 3], y: [-1, 8], f: [[x => 2 ** x], [x => .5 ** x, 'k2']], t: [[1.1, 6.4, '2ˣ'], [-1.9, 6.4, '0.5ˣ']], alt: 'Growth and decay curves' }), [
  () => { const a = ri(2, 9), b = pick([2, 3]), n = ri(2, 5); return N(R`$y = ${a} \cdot ${b}^x$. Find $y$ when $x = ${n}$`, a * b ** n, [R`$${b}^{${n}} = ${b ** n}$`, R`$${a} \times ${b ** n} = ${a * b ** n}$`]); },
  () => { const p = pick([1000, 2000, 5000]), r = pick([10, 20, 50]), n = ri(2, 3), v = p * (1 + r / 100) ** n; return N(R`₹${p} grows by ${r}% a year. How much is it after ${n} years?`, v, [R`Each year multiplies by $${1 + r / 100}$`, R`$${p} \times ${1 + r / 100}^{${n}} = ${n2(v)}$`]); },
  () => { const p = pick([80, 160, 320, 640]), n = ri(2, 4); return N(R`A learning rate schedule halves a value every epoch. It starts at ${p}. What is it after ${n} epochs?`, p / 2 ** n, [R`Multiply by $\frac12$, ${n} times: $${p} \times (\frac12)^{${n}}$`, R`$= ${p / 2 ** n}$`]); }]);

T('logs', 'Logarithms', ['expo', 'inv'],
  R`A log answers a question: <b>what power do I need?</b> $\log_2 8 = 3$ because $2^3 = 8$. It is the inverse of an exponential.<br>$\ln x$ is the log with base $e$. So $\ln e^5 = 5$ and $\ln 1 = 0$. Between 0 and 1 the log is negative, and you can't take the log of 0 or a negative number.`,
  R`$\log_2 8$ is 3, the power. It is not $8 \div 2$.`,
  R`Cross-entropy loss is $-\ln(p)$: a confident correct answer costs almost nothing and a confident wrong one costs a lot.`,
  () => plot({ x: [-1, 8], y: [-3, 4], f: [[x => x > 0 ? Math.log2(x) : NaN]], p: [[1, 0, '(1, 0)'], [4, 2, '(4, 2)']], alt: 'Graph of log base 2' }), [
  () => { const b = pick([2, 3, 5, 10]), n = ri(1, b === 2 ? 7 : b === 3 ? 4 : 3); return N(R`Find $\log_{${b}} ${b ** n}$`, n, [R`What power of ${b} gives ${b ** n}?`, R`$${b}^{${n}} = ${b ** n}$, so the answer is ${n}`]); },
  () => { const b = pick([2, 3, 5]), n = ri(1, 3); return N(R`Find $\log_{${b}} \frac{1}{${b ** n}}$`, -n, [R`$\frac{1}{${b ** n}} = ${b}^{-${n}}$`, R`So the log is $-${n}$`]); },
  () => { const b = pick([2, 3, 4]), n = ri(2, 4), c = nz(-6, 6); return N(R`Solve $\log_{${b}}(${poly([1, c])}) = ${n}$`, b ** n - c, [R`Undo the log: $${poly([1, c])} = ${b}^{${n}} = ${b ** n}$`, R`$x = ${b ** n - c}$`]); }]);

T('loglaw', 'Laws of logs', ['logs'],
  R`Logs are powers, so they follow the power laws. Multiplying numbers adds their powers: @@\log(ab) = \log a + \log b@@ @@\log\tfrac{a}{b} = \log a - \log b \qquad \log(a^n) = n\log a@@ A log turns multiplication into addition, and powers into multiplication.`,
  R`$\log(a + b)$ has no rule. It is not $\log a + \log b$.`,
  R`Multiplying a thousand small probabilities underflows to 0 in a computer. Adding their logs doesn't, so we train on log-likelihood.`, null, [
  () => { const b = pick([2, 3]), m = ri(1, 4), n = ri(1, 4), k = pick([5, 7]); return N(R`Find $\log_{${b}} ${b ** m * k} - \log_{${b}} ${k}$`, m, [R`Subtracting logs divides: $\log_{${b}} \frac{${b ** m * k}}{${k}} = \log_{${b}} ${b ** m}$`, R`$= ${m}$`]); },
  () => { const p = ri(2, 7), q = ri(2, 7), n = ri(2, 4); return N(R`$\log a = ${p}$ and $\log b = ${q}$. Find $\log(a^{${n}} b)$`, n * p + q, [R`$\log(a^{${n}}b) = ${n}\log a + \log b$`, R`$= ${n} \times ${p} + ${q} = ${n * p + q}$`]); },
  () => { const p = ri(6, 9), q = ri(2, 5); return X(R`Write $\ln(e^{${p}x}) - \ln(e^{${q}x})$ in its simplest form.`, poly([p - q, 0]), [R`$\ln$ undoes $e$: $\ln e^{${p}x} = ${p}x$ and $\ln e^{${q}x} = ${poly([q, 0])}$`, R`$${p}x - ${poly([q, 0])} = ${poly([p - q, 0])}$`], { r: 'exp' }); }]);

/* ============ 4. TRIG ============ */
SEC('core', 'tri', 'Geometry and trigonometry', 'Std 9–11', ['dist', 'soh', 'unit']);

T('dist', 'Pythagoras and distance', ['surd'],
  R`In a right-angled triangle, $a^2 + b^2 = c^2$, where $c$ is the side opposite the right angle.<br>On a graph it gives the distance between two points. The gap across and the gap up are the two short sides: @@d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}@@`,
  R`Square each gap before adding. $\sqrt{3^2 + 4^2} = 5$, not $3 + 4$.`,
  R`Nearest-neighbour search measures distance with this formula, in hundreds of dimensions instead of two.`,
  () => plot({ x: [-1, 7], y: [-1, 6], v: [[1, 1, 5, 4]], poly: [[[1, 1], [5, 1], [5, 4]]], p: [[1, 1], [5, 4]], t: [[2.8, .4, '4'], [5.2, 2.4, '3'], [2.4, 3, '5']], alt: 'Right triangle with sides 3, 4, 5' }), [
  () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]]); return N(R`A right triangle has short sides ${a} and ${b}. How long is the longest side?`, c, [R`$${a}^2 + ${b}^2 = ${a * a + b * b}$`, R`$\sqrt{${c * c}} = ${c}$`]); },
  () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); return N(R`The longest side of a right triangle is ${c} and one short side is ${a}. Find the other.`, b, [R`$${c}^2 - ${a}^2 = ${c * c} - ${a * a} = ${b * b}$`, R`$\sqrt{${b * b}} = ${b}$`]); },
  () => { const x = ri(-5, 5), y = ri(-5, 5), u = nz(-7, 7), v = nz(-7, 7), d = Math.hypot(u, v); return N(R`Find the distance between $(${x}, ${y})$ and $(${x + u}, ${y + v})$.` + D2, d, [R`Gaps: $${u}$ and $${v}$`, R`$\sqrt{${u * u} + ${v * v}} = \sqrt{${u * u + v * v}} \approx ${n2(d)}$`]); }]);

T('simt', 'Similar triangles', ['lin1'],
  R`Two triangles with the same angles are the same shape at different sizes. Every side is scaled by the same number. If one side doubles, all of them do.<br>So set up equal ratios: $\frac{\text{big side}}{\text{small side}}$ is the same for each matching pair.`,
  R`Match sides that face the same angle before you write the ratio.`,
  R`Scaling every length by one factor is what multiplying a vector by a number does.`, null, [
  () => { const a = ri(2, 9), b = ri(2, 9), k = ri(2, 5); return N(R`Two triangles are similar. Sides ${a} and ${b} of the small one match sides ${a * k} and $x$ of the large one. Find $x$.`, b * k, [R`Scale factor: $${a * k} \div ${a} = ${k}$`, R`$x = ${b} \times ${k} = ${b * k}$`]); },
  () => { const h = pick([2, 3, 4]), s = pick([2, 4, 5]), k = ri(3, 8); return N(R`A ${h} m pole casts a ${s} m shadow. At the same moment a building casts a ${s * k} m shadow. How tall is the building, in metres?`, h * k, [R`The shadows scale by $${s * k} \div ${s} = ${k}$`, R`Height: $${h} \times ${k} = ${h * k}$ m`]); }]);

T('soh', 'Sine, cosine, tangent', ['dist', 'simt'],
  R`All right triangles sharing an angle $\theta$ are similar, so their side ratios depend only on $\theta$. Those ratios have names: @@\sin\theta = \frac{\text{opposite}}{\text{hypotenuse}} \quad \cos\theta = \frac{\text{adjacent}}{\text{hypotenuse}} \quad \tan\theta = \frac{\text{opposite}}{\text{adjacent}}@@ Opposite faces the angle. The hypotenuse is always the longest side.`,
  R`"Opposite" and "adjacent" depend on which angle you're using. They swap if you use the other one.`,
  R`Cosine measures how closely two directions agree. Embedding search runs on it.`, null, [
  () => { const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [4, 3, 5], [12, 5, 13]]), w = pick(['sin', 'cos', 'tan']); const [p, q] = { sin: [a, c], cos: [b, c], tan: [a, b] }[w]; return N(R`In a right triangle, the side opposite $\theta$ is ${a}, the adjacent side is ${b} and the hypotenuse is ${c}. Find $\${w}\theta$ as a fraction.`.replace('$\\${w}', '$\\' + w), p / q, [R`${w} is ${{ sin: 'opposite over hypotenuse', cos: 'adjacent over hypotenuse', tan: 'opposite over adjacent' }[w]}`, R`$\frac{${p}}{${q}}$`], { show: `${p}/${q}` }); },
  () => { const h = ri(2, 12) * 2, w = pick([['sin', 30], ['cos', 60]]); return N(`In a right triangle the hypotenuse is ${h} and one angle is $${w[1]}^\\circ$. Find the side ${w[0] === 'sin' ? 'opposite' : 'adjacent to'} it. (Use $\\${w[0]} ${w[1]}^\\circ = \\frac12$.)`, h / 2, [`Side $= ${h} \\times \\${w[0]} ${w[1]}^\\circ$`, R`$= ${h} \times \frac12 = ${h / 2}$`]); },
  () => { const a = ri(3, 20), t = pick([25, 35, 40, 50, 65]), v = a * Math.tan(t * Math.PI / 180); return N(R`You stand ${a} m from a tower and look up at $${t}^\circ$ to its top. How tall is it? Take $\tan ${t}^\circ = ${n3(Math.tan(t * Math.PI / 180))}$.` + D2, a * +n3(Math.tan(t * Math.PI / 180)), [R`$\tan ${t}^\circ = \frac{\text{height}}{${a}}$`, R`Height $= ${a} \times ${n3(Math.tan(t * Math.PI / 180))} \approx ${n2(a * +n3(Math.tan(t * Math.PI / 180)))}$ m`], { tol: .03 }); }]);

T('rad', 'Radians', ['soh'],
  R`Degrees split a circle into 360 for historical reasons. Radians measure an angle by the distance walked along a circle of radius 1. A full circle is $2\pi$, half is $\pi$, a right angle is $\frac{\pi}{2}$.<br>To convert, remember $180^\circ = \pi$. Degrees to radians: multiply by $\frac{\pi}{180}$.`,
  R`<code>Math.sin(90)</code> in JavaScript is not 1. It expects radians.`,
  R`Every maths library, and transformer positional encodings, work in radians.`, null, [
  () => { const [p, q] = pick([[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6], [1, 1], [3, 2], [2, 1], [5, 4]]); return N(R`$${180 * p / q}^\circ = k\pi$ radians. What is $k$? A fraction is fine.`, p / q, [R`$${180 * p / q} \div 180 = ${fr(p, q)}$`, R`So it is $${fr(p, q)}\pi$`], { show: q === 1 ? String(p) : `${p}/${q}` }); },
  () => { const [p, q] = pick([[1, 6], [1, 4], [1, 3], [2, 3], [3, 4], [5, 6], [7, 6], [4, 3], [5, 3], [7, 4]]); return N(R`How many degrees is $${fr(p, q)}\pi$ radians?`, 180 * p / q, [R`Replace $\pi$ by $180^\circ$: $${fr(p, q)} \times 180$`, R`$= ${180 * p / q}^\circ$`]); }]);

T('unit', 'The unit circle', ['rad'],
  R`Take a circle of radius 1. Walk an angle $\theta$ anticlockwise from the right. Your position is @@(\cos\theta, \sin\theta)@@ Cosine is how far across you are, sine is how high. That gives a meaning to any angle, even past $90^\circ$, and explains the signs. On the left half, cosine is negative.`,
  R`Cosine goes with $x$ and sine with $y$. At $90^\circ$ you're at the top, so $\cos = 0$ and $\sin = 1$.`,
  R`Positional encodings place each token on many circles that turn at different speeds.`,
  () => plot({ x: [-1.7, 1.7], y: [-1.3, 1.3], eq: 1, circle: 1, v: [[0, 0, .5, .866, 'k2']], p: [[.5, .866, '60°']], t: [[.1, -.12, 'cos = 0.5'], [.55, .4, 'sin = 0.87']], alt: 'Unit circle with a point at 60 degrees' }), [
  () => { const d = pick([0, 90, 180, 270, 360]), w = pick(['sin', 'cos']), P = { 0: [1, 0], 90: [0, 1], 180: [-1, 0], 270: [0, -1], 360: [1, 0] }[d], a = P[w === 'cos' ? 0 : 1]; return N(`What is $\\${w} ${d}^\\circ$?`, a, [R`At $${d}^\circ$ the point is $(${P})$`, `$\\${w}$ is the ${w === 'cos' ? '$x$' : '$y$'} part: ${a}`]); },
  () => { const d = pick([120, 135, 150, 210, 225, 240, 300, 315, 330]), w = pick(['sin', 'cos']); const v = Math[w](d * Math.PI / 180) > 0; const q = d < 180 ? 'top left' : d < 270 ? 'bottom left' : 'bottom right'; return C(`Is $\\${w} ${d}^\\circ$ positive or negative?`, [v ? 'Positive' : 'Negative', v ? 'Negative' : 'Positive'], [R`$${d}^\circ$ lands in the ${q}`, `There the ${w === 'cos' ? '$x$' : '$y$'} part is ${v ? 'positive' : 'negative'}`]); },
  () => { const d = pick([30, 60, 120, 150, 210, 240, 300, 330]), w = [30, 150, 210, 330].includes(d) ? 'sin' : 'cos', a = Math.round(2 * Math[w](d * Math.PI / 180)) / 2; return N(`Find $\\${w} ${d}^\\circ$ exactly.`, a, [R`The nearest angle to the $x$-axis is $${w === 'sin' ? 30 : 60}^\circ$, where the size is $\frac12$`, R`The sign in that part of the circle is ${a > 0 ? 'positive' : 'negative'}: $${a}$`]); }]);

T('ident', 'The key identity', ['unit'],
  R`The point $(\cos\theta, \sin\theta)$ is always at distance 1 from the centre. Put that into Pythagoras and you get @@\sin^2\theta + \cos^2\theta = 1@@ Know one of them and you can find the size of the other. Also, $\tan\theta = \frac{\sin\theta}{\cos\theta}$, the slope of the line from the centre.`,
  R`$\sin^2\theta$ means $(\sin\theta)^2$. Take the sign of the answer from the position on the circle.`,
  R`Rotation matrices keep lengths unchanged, and this identity is the reason.`, null, [
  () => { const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [4, 3, 5], [12, 5, 13]]); return N(R`$\theta$ is between $0^\circ$ and $90^\circ$ and $\sin\theta = \frac{${a}}{${c}}$. Find $\cos\theta$ as a fraction.`, b / c, [R`$\cos^2\theta = 1 - \frac{${a * a}}{${c * c}} = \frac{${b * b}}{${c * c}}$`, R`$\cos\theta = \frac{${b}}{${c}}$`], { show: `${b}/${c}` }); },
  () => { const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [4, 3, 5]]); return N(R`$\sin\theta = \frac{${a}}{${c}}$ and $\cos\theta = -\frac{${b}}{${c}}$. Find $\tan\theta$ as a fraction.`, -a / b, [R`$\tan\theta = \frac{\sin\theta}{\cos\theta}$`, R`$= -\frac{${a}}{${b}}$`], { show: `-${a}/${b}` }); }]);

/* ============ 5. STATS ============ */
SEC('core', 'sta', 'Statistics and chance', 'Std 9–11', ['std', 'prob', 'comb']);

T('mean', 'Mean and median', ['terms'],
  R`The <b>mean</b> shares the total equally: add everything, divide by how many. The <b>median</b> is the middle value once the list is sorted, or halfway between the two middle ones.<br>One giant value drags the mean but barely moves the median. That's why news reports quote median income.`,
  R`Sort before you look for the median.`,
  R`A model's loss is a mean over a batch of examples.`, null, [
  () => { const n = 5, v = [ri(1, 20), ri(1, 20), ri(1, 20), ri(1, 20)], t = v.reduce((a, b) => a + b), l = (5 - t % 5) % 5 + 5 * ri(0, 3); v.push(l); return N(R`Find the mean of $${v.join(', ')}$`, (t + l) / n, [R`Total: ${t + l}`, R`$${t + l} \div 5 = ${(t + l) / 5}$`]); },
  () => { const n = pick([5, 6]), v = Array.from({ length: n }, () => ri(1, 30)), s = v.slice().sort((a, b) => a - b), m = n % 2 ? s[2] : (s[2] + s[3]) / 2; return N(R`Find the median of $${v.join(', ')}$`, m, [R`Sorted: $${s.join(', ')}$`, n % 2 ? R`The middle value is ${m}` : R`Halfway between ${s[2]} and ${s[3]} is ${m}`]); },
  () => { const n = ri(3, 6), m = ri(5, 15), k = m + nz(-3, 5) * 1, x = k * (n + 1) - m * n; return N(R`${n} numbers have mean ${m}. After adding one more, the mean is ${k}. What number was added?`, x, [R`Old total: $${n} \times ${m} = ${n * m}$`, R`New total: $${n + 1} \times ${k} = ${(n + 1) * k}$`, R`Added: ${x}`]); }]);

T('std', 'Variance and standard deviation', ['mean', 'surd'],
  R`These say how spread out the data is. Take each value's gap from the mean, square it, and average the squares. That's the <b>variance</b>: @@\sigma^2 = \frac{1}{n}\sum (x_i - \mu)^2@@ The <b>standard deviation</b> $\sigma$ is its square root, which brings you back to the original units.`,
  R`Squaring keeps the gaps from cancelling. Without it, the average gap is always 0.`,
  R`Normalising inputs (subtract the mean, divide by $\sigma$) is step one in most ML pipelines. Batch norm and layer norm do it inside the network.`, null, [
  () => { const m = ri(4, 12), d = ri(1, 4), e = ri(1, 4), v = shuffle([m - d, m + d, m - e, m + e]), r = (2 * d * d + 2 * e * e) / 4; return N(R`Find the variance of $${v.join(', ')}$ (divide by $n$)`, r, [R`Mean: ${m}`, R`Squared gaps: $${v.map(x => (x - m) ** 2).join(', ')}$`, R`Average: $${2 * d * d + 2 * e * e} \div 4 = ${r}$`]); },
  () => { const s = ri(2, 9), m = ri(20, 80), k = nz(-3, 3); return N(R`Data has mean ${m} and standard deviation ${s}. How many standard deviations from the mean is ${m + k * s}? Include the sign.`, k, [R`Gap: $${m + k * s} - ${m} = ${k * s}$`, R`$${k * s} \div ${s} = ${k}$`]); },
  () => { const s = ri(2, 6), k = ri(2, 5), c = ri(1, 9); return N(R`A list has standard deviation ${s}. You multiply every value by ${k} and then add ${c}. What is the new standard deviation?`, s * k, [R`Adding ${c} shifts everything together, so the spread doesn't change`, R`Multiplying stretches it: $${s} \times ${k} = ${s * k}$`]); }]);

T('prob', 'Basic probability', ['mean'],
  R`When outcomes are equally likely, @@P = \frac{\text{outcomes you want}}{\text{all outcomes}}@@ It is always between 0 and 1.<br><b>Not</b> happening: $1 - P$. Two independent things <b>both</b> happening: multiply. Either of two things that can't happen together: add.`,
  R`"At least one" is easiest backwards: $1 - P(\text{none})$.`,
  R`A classifier's outputs are probabilities that sum to 1.`, null, [
  () => { const r = ri(2, 7), b = ri(2, 7), g = ri(1, 5), t = r + b + g; return N(R`A bag has ${r} red, ${b} blue and ${g} green balls. What is the probability of drawing a blue one?`, b / t, [R`Total: ${t} balls`, R`$P = ${fr(b, t)}$`]); },
  () => { const a = ri(1, 9) / 10, b = ri(1, 9) / 10; return N(R`Two independent alarms work with probability ${a} and ${b}. What is the probability that both work?`, a * b, [R`Independent, so multiply`, R`$${a} \times ${b} = ${n2(a * b)}$`]); },
  () => { const n = ri(2, 4); return N(R`You flip a fair coin ${n} times. What is the probability of at least one head?`, 1 - 1 / 2 ** n, [R`No heads at all: $(\frac12)^{${n}} = \frac{1}{${2 ** n}}$`, R`$1 - \frac{1}{${2 ** n}} = ${fr(2 ** n - 1, 2 ** n)}$`]); }]);

T('comb', 'Counting choices', ['prob'],
  R`<b>Order matters:</b> arranging 3 people from 5 gives $5\cdot4\cdot3 = 60$ ways.<br><b>Order doesn't matter:</b> each group of 3 was counted $3\cdot2\cdot1 = 6$ times, once per ordering, so divide: $60/6 = 10$. This is "5 choose 3": @@\binom{n}{k} = \frac{n!}{k!\,(n-k)!}@@`,
  R`Ask whether swapping two picks gives a different result. If it does, order matters.`,
  R`It counts how many ways a run can have $k$ successes, which leads to the binomial distribution.`, null, [
  () => { const n = ri(3, 6), f = [1, 1, 2, 6, 24, 120, 720][n]; return N(R`In how many orders can ${n} books stand on a shelf?`, f, [R`${n} choices, then ${n - 1}, and so on`, R`$${n}! = ${f}$`]); },
  () => { const n = ri(5, 9), k = ri(2, 3), c = k === 2 ? n * (n - 1) / 2 : n * (n - 1) * (n - 2) / 6; return N(R`How many teams of ${k} can you choose from ${n} people?`, c, [R`Ordered picks: $${k === 2 ? `${n}\cdot${n - 1}`.replace('cdot', '\\cdot') : `${n}\\cdot${n - 1}\\cdot${n - 2}`} = ${c * (k === 2 ? 2 : 6)}$`, R`Each team was counted ${k === 2 ? 2 : 6} times`, R`$${c * (k === 2 ? 2 : 6)} \div ${k === 2 ? 2 : 6} = ${c}$`]); },
  () => { const n = ri(5, 8), k = ri(2, 3), w = rnd() < .5; const p = k === 2 ? n * (n - 1) : n * (n - 1) * (n - 2), a = w ? p : p / (k === 2 ? 2 : 6); return N(w ? R`${n} runners race. In how many ways can the top ${k} places be filled?` : R`You pick ${k} of ${n} features for a model. How many different sets are there?`, a, [w ? 'First and second are different, so order matters' : 'A set has no order, so divide by the orderings', w ? R`$= ${p}$` : R`$${p} \div ${k === 2 ? 2 : 6} = ${a}$`]); }]);

/* ============ 6. CALCULUS ============ */
SEC('core', 'cal', 'Calculus', 'Std 11–12', ['power', 'chain', 'defi']);

T('sigma', 'Sigma notation', ['ap'],
  R`$\sum$ is a for-loop that adds. @@\sum_{i=1}^{4} i^2 = 1 + 4 + 9 + 16 = 30@@ Below is where $i$ starts, above is where it stops, and beside it is what to add each time. In code:<br><code>for (let i = 1; i &lt;= 4; i++) sum += i**2</code>`,
  R`The top number is included, so $\sum_{i=1}^{4}$ has 4 terms. $\sum_{i=0}^{4}$ has 5.`,
  R`Nearly every ML formula starts with $\frac1n\sum$. Once you read it as a loop, papers get less scary.`, null, [
  () => { const n = ri(3, 5), a = ri(2, 5), b = nz(-3, 5); const v = Array.from({ length: n }, (_, i) => a * (i + 1) + b), t = v.reduce((x, y) => x + y); return N(R`Find $\sum_{i=1}^{${n}} (${poly([a, b], 'i')})$`, t, [R`Terms: $${v.join(',\\ ')}$`, R`Sum: ${t}`]); },
  () => { const s = ri(0, 2), n = s + ri(2, 3), p = pick(['i^2', '2^i']); const v = []; for (let i = s; i <= n; i++) v.push(p === 'i^2' ? i * i : 2 ** i); const t = v.reduce((x, y) => x + y); return N(R`Find $\sum_{i=${s}}^{${n}} ${p}$`, t, [R`Terms: $${v.join(',\\ ')}$`, R`Sum: ${t}`]); },
  () => { const x = [ri(1, 6), ri(1, 6), ri(1, 6)], w = [nz(-3, 3), nz(-3, 3), nz(-3, 3)], t = x.reduce((s, a, i) => s + a * w[i], 0); return N(R`$x = (${x.join(', ')})$ and $w = (${w.join(', ')})$. Find $\sum_i w_i x_i$`, t, [R`Multiply matching entries: $${x.map((a, i) => a * w[i]).join(',\\ ')}$`, R`Add: ${t}`]); }]);

T('limit', 'Limits', ['facq', 'func'],
  R`A limit asks what value $f(x)$ heads towards as $x$ gets close to a point, whether or not it ever arrives.<br>$\frac{x^2-9}{x-3}$ breaks at $x = 3$ because it is $\frac00$. Factorise the top, $\frac{(x-3)(x+3)}{x-3}$, and it equals $x + 3$ everywhere else. So it heads to 6.`,
  R`$\frac00$ doesn't mean the answer is 0 or that there is none. It means simplify first.`,
  R`Limits make the derivative possible: slope over a gap that shrinks to nothing.`, null, [
  () => { const a = nz(-4, 4), b = nz(-6, 6), x = nz(-4, 4); return N(R`Find $\lim_{x \to ${x}} (${poly([1, a, b])})$`, x * x + a * x + b, [R`Nothing breaks here, so put $x = ${x}$ in`, R`$${x * x} ${sg(a * x)} ${sg(b)} = ${x * x + a * x + b}$`]); },
  () => { const p = nz(-6, 6); let q; do q = nz(-6, 6); while (q === p); return N(R`Find $\lim_{x \to ${p}} \dfrac{${poly([1, -p - q, p * q])}}{${poly([1, -p])}}$`, p - q, [R`Factorise the top: $(${poly([1, -p])})(${poly([1, -q])})$`, R`Cancel, leaving $${poly([1, -q])}$`, R`At $x = ${p}$: $${p - q}$`]); },
  () => { const a = ri(2, 9), b = ri(1, 5), c = nz(-9, 9), d = nz(-9, 9); return N(R`Find $\lim_{x \to \infty} \dfrac{${poly([a, c])}}{${poly([b, d])}}$`, a / b, [R`For huge $x$ the constants stop mattering`, R`It behaves like $\frac{${poly([a, 0])}}{${poly([b, 0])}} = ${fr(a, b)}$`]); }]);

T('dslope', 'The derivative is a slope', ['limit', 'slope'],
  R`A curve has no single slope, but zoom in on one point and it looks like a straight line. The slope of that line is the <b>derivative</b>, $f'(x)$.<br>To get it, take a second point a tiny step $h$ away and shrink the step: @@f'(x) = \lim_{h\to0}\frac{f(x+h) - f(x)}{h}@@ For $x^2$ this works out to $2x$. At $x = 3$ the curve climbs at slope 6.`,
  R`$f(3)$ is the height at 3. $f'(3)$ is the steepness at 3. They are different questions.`,
  R`The derivative of the loss tells you which way to nudge a weight, and by how much.`,
  () => plot({ x: [-1.5, 4], y: [-2, 8], f: [[x => x * x], [x => 4 * x - 4, 'k2']], p: [[2, 4, 'slope 4']], alt: 'Tangent line to x squared at x = 2' }), [
  () => { const x = nz(-5, 5), h = .1, a = (x + h) ** 2; return N(R`Estimate the slope of $f(x) = x^2$ at $x = ${x}$, using the step from ${x} to ${n3(x + h)}: $\frac{f(${n3(x + h)}) - f(${x})}{0.1}$`, 2 * x + h, [R`$f(${n3(x + h)}) = ${n3(a)}$ and $f(${x}) = ${x * x}$`, R`$\frac{${n3(a - x * x)}}{0.1} = ${n3(2 * x + h)}$ (the true slope is ${2 * x})`], { tol: .001 }); },
  () => { const x = nz(-6, 6); return N(R`$f(x) = x^2$ has derivative $f'(x) = 2x$. What is the slope of the curve at $x = ${x}$?`, 2 * x, [R`$f'(${x}) = 2 \times ${pn(x)} = ${2 * x}$`]); },
  () => { const v = nz(-6, 6), c = [v > 0 ? 'Increasing' : 'Decreasing', v > 0 ? 'Decreasing' : 'Increasing', 'Flat']; return C(R`$f'(2) = ${v}$. What is $f$ doing at $x = 2$?`, c, [R`The derivative is the slope: ${v}`, v > 0 ? 'A positive slope means going up' : 'A negative slope means going down']); }]);

T('power', 'The power rule', ['dslope'],
  R`You rarely need the limit. For powers there is a shortcut: bring the power down in front, then reduce it by one: @@\frac{d}{dx}x^n = n\,x^{n-1}@@ Constants multiplied in front come along, sums go term by term, and a lone constant has derivative 0 because a flat line has no slope.<br>So $3x^2 + 5x + 7$ becomes $6x + 5$.`,
  R`The derivative of $5x$ is $5$. The derivative of $5$ is $0$.`,
  R`With this alone you can differentiate a squared-error loss.`, null, [
  () => { const a = nz(-6, 9), n = ri(2, 5); const c = Array(n + 1).fill(0); c[0] = a; const d = Array(n).fill(0); d[0] = a * n; return X(R`Differentiate $${poly(c)}$`, poly(d), [R`Bring the ${n} down: $${a} \times ${n} = ${a * n}$`, R`Reduce the power: $${poly(d)}$`]); },
  () => { const c = [nz(-4, 5), nz(-7, 7), nz(-9, 9), nz(-9, 9)], d = [3 * c[0], 2 * c[1], c[2]]; return X(R`Differentiate $${poly(c)}$`, poly(d), [R`Term by term: the constant ${c[3]} vanishes`, R`$${poly(d)}$`]); },
  () => { const c = [nz(-4, 5), nz(-7, 7), nz(-9, 9)], x = nz(-4, 4); return N(R`$f(x) = ${poly(c)}$. Find $f'(${x})$`, 2 * c[0] * x + c[1], [R`$f'(x) = ${poly([2 * c[0], c[1]])}$`, R`$f'(${x}) = ${2 * c[0] * x + c[1]}$`]); }]);

T('dexp', 'Derivatives of eˣ and ln x', ['power', 'logs'],
  R`$e^x$ is its own derivative. Its slope always equals its height, and that is what makes $e$ special: @@\frac{d}{dx}e^x = e^x \qquad \frac{d}{dx}\ln x = \frac1x@@ The log climbs quickly near 0 and then flattens. That matches $\frac1x$, large for small $x$ and tiny for large $x$.`,
  R`The power rule doesn't apply to $e^x$. The $x$ is in the power, so $xe^{x-1}$ is wrong.`,
  R`Softmax with cross-entropy uses exactly these two, and they combine into something very simple.`, null, [
  () => { const a = nz(-7, 9), b = nz(-7, 9); return X(R`Differentiate $${poly([a, 0], 'e^x')} ${b < 0 ? '-' : '+'} ${poly([Math.abs(b), 0])}$`, `${a}e^x + ${b}`.replace('+ -', '- '), [R`$${poly([a, 0], 'e^x')}$ stays as it is`, R`$${poly([b, 0])}$ becomes $${b}$`, R`$${poly([a, 0], 'e^x')} ${sg(b)}$`]); },
  () => { const a = ri(2, 9), x = pick([2, 4, 5, 10]); return N(R`$f(x) = ${a}\ln x$. Find $f'(${x})$`, a / x, [R`$f'(x) = \frac{${a}}{x}$`, R`$f'(${x}) = ${fr(a, x)}$`]); },
  () => { const a = ri(2, 6), b = nz(-5, 5); return X(R`Differentiate $${a}\ln x ${b < 0 ? '-' : '+'} ${poly([Math.abs(b), 0, 0])}$`, `${a}/x + ${2 * b}x`.replace('+ -', '- '), [R`$${a}\ln x \to \frac{${a}}{x}$`, R`$${poly([b, 0, 0])} \to ${2 * b}x$`, R`$\frac{${a}}{x} ${b < 0 ? '-' : '+'} ${2 * Math.abs(b)}x$`]); }]);

T('prod', 'The product rule', ['dexp', 'dbl'],
  R`When two changing things are multiplied, both changes matter: @@(uv)' = u'v + uv'@@ Picture a rectangle with sides $u$ and $v$. Grow both a little and you gain one strip along each side. Those two strips are the two terms.<br>For $x^2e^x$: $2x\cdot e^x + x^2\cdot e^x$.`,
  R`The derivative of a product is not the product of the derivatives.`,
  R`Attention multiplies two quantities that both depend on the weights, so its gradient has two parts.`, null, [
  () => { const u = ri(2, 6), v = nz(-6, 6), p = nz(-5, 5), q = ri(2, 6); return N(R`At $x = 1$: $u = ${u}$, $u' = ${p}$, $v = ${v}$, $v' = ${q}$. Find $(uv)'$ at $x = 1$.`, p * v + u * q, [R`$u'v + uv' = ${p}\cdot${pn(v)} + ${u}\cdot${q}$`, R`$= ${p * v + u * q}$`]); },
  () => { const n = ri(2, 4), a = ri(1, 5); const f = poly([a, ...Array(n).fill(0)]), g = poly([a * n, ...Array(n - 1).fill(0)]); return X(R`Differentiate $${f}e^x$`, `${g}*e^x + ${f}*e^x`, [R`$u = ${f}$, $u' = ${g}$; $v = e^x$, $v' = e^x$`, R`$${g}e^x + ${f}e^x$`], { show: `${g} e^x + ${f} e^x` }); },
  () => { const a = ri(2, 7); return X(R`Differentiate $${a}x\ln x$`, `${a}ln(x) + ${a}`, [R`$u = ${a}x$, $u' = ${a}$; $v = \ln x$, $v' = \frac1x$`, R`$${a}\ln x + ${a}x\cdot\frac1x = ${a}\ln x + ${a}$`]); }]);

T('chain', 'The chain rule', ['dexp', 'comp'],
  R`For a function inside a function, multiply the slopes: @@\frac{d}{dx}f(g(x)) = f'(g(x))\cdot g'(x)@@ Think of gears. If $g$ turns 3 times per turn of $x$, and $f$ turns 2 times per turn of $g$, then $f$ turns 6 times per turn of $x$.<br>For $(3x+1)^2$: outside gives $2(3x+1)$, inside gives $3$, so $6(3x+1)$.`,
  R`Don't lose the inside's derivative. $\frac{d}{dx}e^{3x}$ is $3e^{3x}$.`,
  R`Backpropagation is the chain rule run through every layer. If you master one topic here, make it this one.`, null, [
  () => { const p = nz(-5, 6), q = nz(-5, 6); return N(R`When $x$ changes by 1, $u$ changes by ${p}. When $u$ changes by 1, $y$ changes by ${q}. What is $\frac{dy}{dx}$?`, p * q, [R`$\frac{dy}{dx} = \frac{dy}{du}\cdot\frac{du}{dx}$`, R`$= ${q} \times ${pn(p)} = ${p * q}$`]); },
  () => { const a = nz(-6, 7), c = ri(1, 5); return X(R`Differentiate $${c === 1 ? '' : c}e^{${poly([a, 0])}}$`, `${a * c}e^(${poly([a, 0])})`, [R`Outside: $e^{\dots}$ stays`, R`Inside: $${poly([a, 0])}$ has slope ${a}`, R`$${poly([a * c, 0], `e^{${poly([a, 0])}}`)}$`]); },
  () => { const a = ri(2, 5), b = nz(-6, 6), n = ri(2, 5), k = n * a; return X(R`Differentiate $(${poly([a, b])})^{${n}}$`, `${k}(${poly([a, b])})^${n - 1}`, [R`Outside: $${n}(${poly([a, b])})^{${n - 1}}$`, R`Inside: slope ${a}`, R`$${k}(${poly([a, b])})${n > 2 ? `^{${n - 1}}` : ''}$`]); }]);

T('minmax', 'Finding the lowest point', ['power', 'parab', 'quadf'],
  R`At the bottom of a valley the ground is flat, so $f'(x) = 0$ there. Differentiate, set it to 0 and solve.<br>The top of a hill is flat too. To tell them apart, use the second derivative, the slope of the slope. If $f'' > 0$ the curve bends up, so it's a minimum. If $f'' < 0$, it's a maximum.`,
  R`$f'(x) = 0$ gives you where the point is. Put that $x$ back into $f$ to get how low it is.`,
  R`Training a model means finding weights where the slope of the loss is 0.`,
  () => plot({ x: [-3, 3], y: [-4, 5], f: [[x => x ** 3 - 3 * x + .5]], p: [[-1, 2.5, 'maximum'], [1, -1.5, 'minimum']], alt: 'Curve with one maximum and one minimum' }), [
  () => { const a = ri(1, 4), h = nz(-6, 6), c = nz(-9, 9); return N(R`At which $x$ does $f(x) = ${poly([a, -2 * a * h, c])}$ reach its minimum?`, h, [R`$f'(x) = ${poly([2 * a, -2 * a * h])}$`, R`Set to 0: $x = ${h}$`]); },
  () => { const p = nz(-3, 3); let q; do q = nz(-3, 3); while (q === p || (p + q) % 2); const lo = Math.max(p, q); return N(R`$f'(x) = 3(${poly([1, -p])})(${poly([1, -q])})$. At which $x$ does $f$ have a local <b>minimum</b>?`, lo, [R`$f' = 0$ at $x = ${Math.min(p, q)}$ and $x = ${lo}$`, R`Slope goes from negative to positive at the larger one: $x = ${lo}$`]); },
  () => { const h = nz(-4, 4), k = nz(-9, 9), a = ri(1, 3); return N(R`What is the minimum <b>value</b> of $f(x) = ${poly([a, -2 * a * h, a * h * h + k])}$?`, k, [R`$f'(x) = ${poly([2 * a, -2 * a * h])} = 0$ at $x = ${h}$`, R`$f(${h}) = ${k}$`]); }]);

T('integ', 'Integrals undo derivatives', ['power'],
  R`An integral asks: what function has this as its derivative? Run the power rule backwards. Raise the power by one, then divide by the new power: @@\int x^n\,dx = \frac{x^{n+1}}{n+1} + C@@ The $+C$ is there because constants vanish when you differentiate, so you can't tell what constant was there.`,
  R`Add one to the power first, then divide by the <b>new</b> power.`,
  R`Probabilities of continuous quantities are integrals.`, null, [
  () => { const n = ri(1, 4), k = nz(-5, 6), c = Array(n + 1).fill(0); c[0] = k * (n + 1); const d = Array(n + 2).fill(0); d[0] = k; return X(R`Find $\int ${poly(c)}\,dx$. Leave out the $+C$.`, poly(d), [R`Raise the power to ${n + 1}, divide by ${n + 1}`, R`$${poly(d)} + C$`]); },
  () => { const a = nz(-3, 4), b = nz(-5, 5), c = nz(-9, 9); return X(R`Find $\int (${poly([3 * a, 2 * b, c])})\,dx$. Leave out the $+C$.`, poly([a, b, c, 0]), [R`Term by term: $${poly([a, 0, 0, 0])}$, $${poly([b, 0, 0])}$, $${poly([c, 0])}$`, R`$${poly([a, b, c, 0])} + C$`]); }]);

T('defi', 'Area under a curve', ['integ'],
  R`$\int_a^b f(x)\,dx$ is the area between the curve and the $x$-axis from $a$ to $b$. Slice it into thin strips, add them up, and you get the integral.<br>The surprise is that you don't have to add strips. Find an antiderivative $F$ and subtract: @@\int_a^b f(x)\,dx = F(b) - F(a)@@`,
  R`Area below the axis counts as negative.`,
  R`The area under a probability curve between two values is the chance of landing there. The total area is 1.`,
  () => plot({ x: [-1, 4], y: [-1, 7], fill: [x => .6 * x * x + .5, 1, 3], f: [[x => .6 * x * x + .5]], t: [[1.7, .5, 'area']], alt: 'Shaded area under a curve' }), [
  () => { const c = ri(2, 9), a = ri(0, 4), b = a + ri(2, 6); return N(R`Find $\int_{${a}}^{${b}} ${c}\,dx$`, c * (b - a), [R`This is a rectangle: height ${c}, width ${b - a}`, R`Area: ${c * (b - a)}`]); },
  () => { const k = ri(1, 5), a = ri(0, 3), b = a + ri(1, 4); return N(R`Find $\int_{${a}}^{${b}} ${2 * k}x\,dx$`, k * (b * b - a * a), [R`$F(x) = ${poly([k, 0, 0])}$`, R`$F(${b}) - F(${a}) = ${k * b * b} - ${k * a * a} = ${k * (b * b - a * a)}$`]); },
  () => { const k = ri(1, 3), c = nz(-4, 5), b = ri(1, 4); return N(R`Find $\int_{0}^{${b}} (${poly([3 * k, 0, c])})\,dx$`, k * b ** 3 + c * b, [R`$F(x) = ${poly([k, 0, c, 0])}$`, R`$F(${b}) - F(0) = ${k * b ** 3 + c * b}$`]); }]);
