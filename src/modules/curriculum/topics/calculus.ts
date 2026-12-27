import { defineModule } from '../define';
import { rnd, ri, nz, pick, R, n2, n3, pn, sg, fr, poly, N, X, C, terms, plot } from '../lib';

export const calculus = defineModule(
  {
    id: 'cal',
    slug: 'calculus',
    track: 'core',
    name: 'Calculus',
    level: 'Std 11–12',
    about: 'Slopes, areas and approximation.',
    anchors: ['power', 'chain', 'defi'],
  },
  (T) => {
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

T('gp', 'Geometric sequences and sums', ['sigma', 'expo'],
  R`Each term is the last one <b>multiplied</b> by a fixed ratio $r$: 3, 6, 12, 24. The $n$th term is $a\,r^{n-1}$.<br>If $r$ is between $-1$ and 1, the terms shrink so fast that even infinitely many add up to something finite: @@a + ar + ar^2 + \dots = \frac{a}{1 - r}@@ Half a roti, then a quarter, then an eighth: you never get past one whole.`,
  R`The infinite sum only exists when $|r| < 1$.`,
  R`Rewards in reinforcement learning, and momentum in optimisers, are geometric sums.`, null, [
  () => { const a = ri(1, 6), r = pick([2, 3, -2]), n = ri(4, 6); return N(R`The sequence starts $${a}, ${a * r}, ${a * r * r}, \dots$ What is term number ${n}?`, a * r ** (n - 1), [R`Ratio: $${r}$`, R`$${a}\times${pn(r)}^{${n - 1}} = ${a * r ** (n - 1)}$`]); },
  () => { const [p, q] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [9, 10]]), a = ri(1, 9); return N(R`Find the infinite sum with first term ${a} and ratio $${fr(p, q)}$`, a * q / (q - p), [R`$\frac{${a}}{1 - ${fr(p, q)}} = ${a}\times${fr(q, q - p)}$`, R`$= ${fr(a * q, q - p)}$`]); }]);

T('quot', 'The quotient rule', ['prod', 'algfr'],
  R`For one function divided by another: @@\left(\frac uv\right)' = \frac{u'v - uv'}{v^2}@@ It's the product rule's relative. The minus appears because a growing bottom makes the fraction smaller.`,
  R`The order on top matters: $u'v$ comes first, then subtract $uv'$.`,
  R`The derivative of softmax and of the sigmoid both come from this rule.`, null, [
  () => { const u = nz(-6, 6), v = pick([1, 2, -1, -2, 5]), p = nz(-5, 5), q = nz(-5, 5), t = p * v - u * q; return N(R`At a point, $u = ${u}$, $u' = ${p}$, $v = ${v}$, $v' = ${q}$. Find $(u/v)'$ there.`, t / (v * v), [R`Top: $${p}\cdot${pn(v)} - ${pn(u)}\cdot${pn(q)} = ${t}$`, R`Divide by $v^2 = ${v * v}$: $${fr(t, v * v)}$`]); },
  () => { const a = nz(-6, 6); return X(R`Differentiate $\dfrac{1}{${poly([1, a])}}$`, `-1/(${poly([1, a])})^2`, [R`$u = 1$, $u' = 0$, $v = ${poly([1, a])}$, $v' = 1$`, R`$\frac{0 - 1}{(${poly([1, a])})^2} = -\frac{1}{(${poly([1, a])})^2}$`]); },
  () => { const a = ri(1, 6); return X(R`Differentiate $\dfrac{x}{x + ${a}}$`, `${a}/(x+${a})^2`, [R`Top: $1\cdot(x + ${a}) - x\cdot1 = ${a}$`, R`$\frac{${a}}{(x + ${a})^2}$`]); }]);

T('dtrig', 'Derivatives of sine and cosine', ['chain', 'wave'],
  R`Sine is steepest when it crosses 0 and flat at its peaks. Plot that steepness and you get cosine: @@\frac{d}{dx}\sin x = \cos x \qquad \frac{d}{dx}\cos x = -\sin x@@ With something inside, use the chain rule: $\sin(3x)$ becomes $3\cos(3x)$.`,
  R`Only cosine picks up a minus sign. These rules need $x$ in radians.`,
  R`Rotary position embeddings turn vectors with sines and cosines, and training differentiates through them.`, null, [
  () => { const a = nz(-6, 7), b = nz(-6, 7); return X(R`Differentiate $${poly([a, 0], '\\sin x')} ${b < 0 ? '-' : '+'} ${poly([Math.abs(b), 0], '\\cos x')}$`, `${a}*cos(x) - (${b})*sin(x)`, [R`$\sin x \to \cos x$ and $\cos x \to -\sin x$`, R`$${poly([a, 0], '\\cos x')} ${b < 0 ? '+' : '-'} ${poly([Math.abs(b), 0], '\\sin x')}$`]); },
  () => { const a = ri(2, 7), k = ri(2, 6), s = rnd() < .5; return X(s ? R`Differentiate $${a}\sin(${k}x)$` : R`Differentiate $${a}\cos(${k}x)$`, s ? `${a * k}*cos(${k}x)` : `-${a * k}*sin(${k}x)`, [R`Outside gives $${s ? '\\cos' : '-\\sin'}(${k}x)$, inside gives ${k}`, s ? R`$${a * k}\cos(${k}x)$` : R`$-${a * k}\sin(${k}x)$`]); }]);

T('second', 'The second derivative', ['minmax'],
  R`Differentiate twice and you get $f''$, how fast the slope itself is changing. If $f(t)$ is position, $f'$ is speed and $f''$ is acceleration.<br>$f'' > 0$ means the curve bends upward like a bowl. $f'' < 0$ means it bends downward like a dome. Where the bend switches is an <b>inflection point</b>.`,
  R`$f'' > 0$ doesn't mean the curve is rising. A bowl's left side falls while bending up.`,
  R`Curvature decides how large a learning rate you can use before training blows up.`, null, [
  () => { const c = [nz(-3, 4), nz(-5, 5), nz(-9, 9), nz(-9, 9)]; return X(R`Find $f''(x)$ for $f(x) = ${poly(c)}$`, poly([6 * c[0], 2 * c[1]]), [R`$f'(x) = ${poly([3 * c[0], 2 * c[1], c[2]])}$`, R`$f''(x) = ${poly([6 * c[0], 2 * c[1]])}$`]); },
  () => { const a = nz(-2, 2), x = nz(-3, 3), b = ri(-5, 5), v = 6 * a * x + 2 * b; return C(R`$f(x) = ${poly([a, b, 0, 0])}$. How does the curve bend at $x = ${x}$?`, v > 0 ? ['Upward', 'Downward', 'It switches here'] : v < 0 ? ['Downward', 'Upward', 'It switches here'] : ['It switches here', 'Upward', 'Downward'], [R`$f''(x) = ${poly([6 * a, 2 * b])}$`, R`At ${x} it is $${v}$`]); },
  () => { const a = ri(1, 3), p = nz(-4, 4), c = nz(-6, 6); return N(R`At which $x$ does $f(x) = ${poly([a, -3 * a * p, c, 0])}$ have an inflection point?`, p, [R`$f''(x) = ${poly([6 * a, -6 * a * p])}$`, R`It is 0 at $x = ${p}$`]); }]);

T('usub', 'Integration by substitution', ['chain', 'defi'],
  R`This is the chain rule run backwards. Look for an inside function whose derivative is also sitting there. In $\int 2x(x^2+1)^3\,dx$, let $u = x^2 + 1$. Then $du = 2x\,dx$, which is the rest of the integral: @@\int u^3\,du = \frac{u^4}{4} = \frac{(x^2+1)^4}{4}@@`,
  R`Swap back to $x$ at the end. In a definite integral, change the limits to $u$ values.`,
  R`Normalising flows, and changing variables in probability, depend on this idea.`, null, [
  () => { const k = ri(2, 7); return X(R`Find $\int ${k}e^{${k}x}\,dx$. Leave out the $+C$.`, `e^(${k}x)`, [R`$u = ${k}x$, so $du = ${k}\,dx$`, R`$\int e^u\,du = e^{${k}x}$`]); },
  () => { const a = nz(-5, 6), n = ri(2, 4); return X(R`Find $\int 2x(${poly([1, 0, a])})^{${n}}\,dx$. Leave out the $+C$.`, `(${poly([1, 0, a])})^${n + 1}/${n + 1}`, [R`$u = ${poly([1, 0, a])}$, so $du = 2x\,dx$`, R`$\int u^{${n}}\,du = \frac{(${poly([1, 0, a])})^{${n + 1}}}{${n + 1}}$`]); },
  () => { const a = ri(1, 3), b = ri(1, 2), hi = b * b + a; return N(R`Find $\int_{0}^{${b}} 2x(x^2 + ${a})\,dx$`, (hi * hi - a * a) / 2, [R`$u = x^2 + ${a}$ runs from ${a} to ${hi}`, R`$\frac{${hi * hi} - ${a * a}}{2} = ${(hi * hi - a * a) / 2}$`]); }]);

T('taylor', 'Approximating with a tangent', ['dexp', 'second'],
  R`Close to a point, a curve is nearly its tangent line, so you can estimate without a calculator: @@f(a + h) \approx f(a) + f'(a)\,h@@ Add a curvature term for a better fit: $+\frac12 f''(a)h^2$. Carry on forever and you get the <b>Taylor series</b>. For example, $e^x = 1 + x + \frac{x^2}{2} + \dots$`,
  R`It works for small steps only. Far from $a$, the estimate can be badly wrong.`,
  R`Gradient descent trusts the first-order version. That's why a learning rate that's too large fails.`,
  () => plot({ x: [-3, 2.5], y: [-1, 7], f: [[Math.exp], [x => 1 + x, 'k2'], [x => 1 + x + x * x / 2, 'k3']], t: [[-2.9, 4.2, 'eˣ, its tangent,'], [-2.9, 3.5, 'and with curvature']], alt: 'Exponential with first and second order approximations' }), [
  () => { const f = ri(-5, 9), d = nz(-6, 6), h = pick([.1, .2, .5, -.1]), a = ri(1, 5); return N(R`$f(${a}) = ${f}$ and $f'(${a}) = ${d}$. Estimate $f(${n2(a + h)})$`, f + d * h, [R`Step: $h = ${h}$`, R`$${f} + ${pn(d)}\times${pn(h)} = ${n2(f + d * h)}$`], { tol: .001 }); },
  () => { const r = pick([3, 4, 5, 6, 10]), k = pick([1, 2, -1]), v = r + k / (2 * r); return N(R`Use the tangent to $\sqrt{x}$ at $x = ${r * r}$ to estimate $\sqrt{${r * r + k}}$. The slope there is $\frac{1}{2\cdot${r}}$.` + ' Give 3 decimals.', v, [R`$\sqrt{${r * r}} = ${r}$`, R`$${r} + ${pn(k)}\times\frac{1}{${2 * r}} \approx ${n3(v)}$`], { tol: .0006, show: n3(v) }); },
  () => { const x = pick([.1, .2, .4, -.2]); return N(R`Estimate $e^{${x}}$ with $1 + x + \frac{x^2}{2}$. Give 3 decimals if you need them.`, 1 + x + x * x / 2, [R`$1 ${sg(x)} + ${n3(x * x / 2)}$`, R`$= ${n3(1 + x + x * x / 2)}$`], { tol: .0006, show: n3(1 + x + x * x / 2) }); }]);
  },
);
