import { defineModule } from '../define';
import { ri, nz, pick, R, gcd, pn, sg, poly, N, X, terms } from '../lib';

export const algebra = defineModule(
  {
    id: 'alg',
    slug: 'algebra',
    track: 'core',
    name: 'Algebra from the ground up',
    level: 'Std 8',
    about: 'Letters, brackets and equations, built one small rule at a time.',
    anchors: ['lin2', 'dbl', 'facq'],
  },
  (T) => {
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
  },
);
