import { defineModule } from '../define';
import { rnd, ri, nz, pick, R, n2, pn, sg, poly, D2, N, X, M, S, C, terms, plot } from '../lib';

export const equations = defineModule(
  {
    id: 'eqn',
    slug: 'equations',
    track: 'core',
    name: 'Equations and inequalities',
    level: 'Std 9–10',
    about: 'Solve harder equations: pairs, quadratics, inequalities and fractions with letters.',
    anchors: ['ineq', 'sim', 'qform'],
  },
  (T) => {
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

T('algfr', 'Fractions with letters', ['facq'],
  R`Algebraic fractions follow the same rules as number fractions. To simplify, factorise the top and bottom, then cancel a <b>whole factor</b> that appears in both: @@\frac{x^2 + 5x + 6}{x + 2} = \frac{(x+2)(x+3)}{x+2} = x + 3@@ To add, you need the same bottom first.`,
  R`You can only cancel factors, not terms. In $\frac{x+6}{x+2}$ nothing cancels.`,
  R`The derivative of softmax is a fraction of exponentials that simplifies this way.`, null, [
  () => { const a = nz(-7, 7), b = nz(-7, 7); return X(R`Simplify $\dfrac{${poly([1, a + b, a * b])}}{${poly([1, a])}}$`, poly([1, b]), [R`Factorise the top: $(${poly([1, a])})(${poly([1, b])})$`, R`Cancel $${poly([1, a])}$, leaving $${poly([1, b])}$`], { r: 'exp' }); },
  () => { const [a, b] = pick([[2, 3], [3, 4], [2, 5], [4, 5], [3, 5], [2, 7]]); return N(R`$\dfrac{x}{${a}} + \dfrac{x}{${b}} = kx$. Find $k$ as a fraction.`, (a + b) / (a * b), [R`Same bottom: $\frac{${b}x}{${a * b}} + \frac{${a}x}{${a * b}}$`, R`$= \frac{${a + b}}{${a * b}}x$`], { show: `${a + b}/${a * b}` }); },
  () => { const c = nz(-5, 5), k = nz(-5, 6); let x; do x = nz(-6, 6); while (x === -c); return N(R`Solve $\dfrac{${k * (x + c)}}{${poly([1, c])}} = ${k}$`, x, [R`Multiply both sides by $${poly([1, c])}$: $${k * (x + c)} = ${k}(${poly([1, c])})$`, R`Divide by ${k}: $${x + c} = ${poly([1, c])}$, so $x = ${x}$`]); }]);

T('abs', 'Absolute value', ['ineq'],
  R`$|x|$ is the distance from 0, so it's never negative: $|5| = |-5| = 5$. In the same way $|x - 3|$ is the distance between $x$ and 3.<br>Read $|x - 3| = 4$ as "x is 4 away from 3". That gives two answers, $7$ and $-1$.`,
  R`$|x + 3|$ measures distance from $-3$, not from 3.`,
  R`Mean absolute error and L1 regularisation are sums of absolute values.`, null, [
  () => { const a = ri(-9, 9), b = ri(-9, 9); return N(R`Work out $|${a} - ${pn(b)}|$`, Math.abs(a - b), [R`Inside first: $${a - b}$`, R`Distance from 0: ${Math.abs(a - b)}`]); },
  () => { const a = nz(-7, 7), d = ri(1, 9); return S(R`Solve $|${poly([1, -a])}| = ${d}$`, [a + d, a - d], [R`$x$ is ${d} away from ${a}`, R`$x = ${a + d}$ or $x = ${a - d}$`]); },
  () => { const a = nz(-7, 7), d = ri(1, 9); return C(R`Solve $|${poly([1, -a])}| < ${d}$`, [R`$${a - d} < x < ${a + d}$`, R`$x < ${a + d}$`, R`$x < ${a - d}$ or $x > ${a + d}$`, R`$${-a - d} < x < ${-a + d}$`], [R`$x$ is less than ${d} away from ${a}`, R`So it lies between $${a - d}$ and $${a + d}$`]); }]);
  },
);
