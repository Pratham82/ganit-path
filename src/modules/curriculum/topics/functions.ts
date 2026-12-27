import { defineModule } from '../define';
import { rnd, ri, nz, pick, R, n2, pn, sg, fr, poly, N, X, M, C, plot } from '../lib';

export const functions = defineModule(
  {
    id: 'fun',
    slug: 'functions',
    track: 'core',
    name: 'Functions and graphs',
    level: 'Std 10–11',
    about: 'Lines, curves, exponentials and logs, read as machines that turn inputs into outputs.',
    anchors: ['line', 'comp', 'loglaw'],
  },
  (T) => {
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

T('gtrans', 'Moving and stretching graphs', ['parab'],
  R`Changing a formula moves its graph in a predictable way. Outside changes act on height: $f(x) + 2$ lifts by 2, and $3f(x)$ stretches upward by 3. Inside changes act sideways, and backwards from what you'd expect: $f(x - 4)$ moves <b>right</b> by 4.<br>Why backwards? To get the old value at 0, you now need $x = 4$.`,
  R`$-f(x)$ flips the graph upside down. $f(-x)$ flips it left to right.`,
  R`A neuron $g(wx + b)$ is a stretched and shifted copy of the activation $g$.`,
  () => plot({ x: [-3, 6], y: [-1, 7], f: [[x => x * x], [x => (x - 3) ** 2 + 1, 'k2']], t: [[-2.8, 5.4, 'f(x)'], [3.6, 5.8, 'f(x − 3) + 1']], alt: 'Parabola moved right 3 and up 1' }), [
  () => { const p = ri(-5, 5), q = ri(-5, 5), h = nz(-6, 6), k = nz(-6, 6); return M(R`The graph of $y = f(x)$ passes through $(${p}, ${q})$. Which point must be on $y = f(${poly([1, -h])}) ${sg(k)}$?`, [[p + h], [q + k]], [R`Sideways: ${h > 0 ? 'right' : 'left'} ${Math.abs(h)}, so $x = ${p + h}$`, R`Height: ${k > 0 ? 'up' : 'down'} ${Math.abs(k)}, so $y = ${q + k}$`], { rows: ['x', 'y'] }); },
  () => { const h = ri(1, 7), r = rnd() < .5; return C(R`Which formula moves the graph of $f(x)$ ${r ? 'right' : 'left'} by ${h}?`, [R`$f(x ${r ? '-' : '+'} ${h})$`, R`$f(x ${r ? '+' : '-'} ${h})$`, R`$f(x) ${r ? '+' : '-'} ${h}$`, R`$${h}f(x)$`], ['Sideways moves happen inside the bracket, with the opposite sign', R`$f(x ${r ? '-' : '+'} ${h})$`]); },
  () => { const p = nz(-5, 5), q = nz(-5, 5), k = ri(2, 4); return N(R`$f(${p}) = ${q}$. What is $-${k}f(${p}) + 1$?`, -k * q + 1, [R`$-${k}\times${pn(q)} = ${-k * q}$`, R`$${-k * q} + 1 = ${-k * q + 1}$`]); }]);

T('piece', 'Piecewise functions', ['func', 'ineq'],
  R`Some functions use different rules in different zones. It's an <code>if / else</code> written in maths: @@f(x) = \begin{cases} x^2 & x < 0\\ 2x + 1 & x \ge 0\end{cases}@@ First decide which zone $x$ is in, then use only that rule.`,
  R`Check whether the boundary uses $<$ or $\le$. It decides which rule owns that point.`,
  R`ReLU is piecewise: 0 for negatives, $x$ for the rest. A ReLU network is one large piecewise function made of flat pieces.`,
  () => plot({ x: [-3, 3], y: [-1, 6], f: [[x => x < 0 ? x * x : NaN], [x => x >= 0 ? 2 * x + 1 : NaN, 'k2']], p: [[0, 1]], alt: 'A function with two rules' }), [
  () => { const c = ri(-2, 2), a = nz(-4, 4), b = nz(-6, 6), d = nz(-4, 4), x = c + pick([-3, -2, -1, 0, 1, 2, 3]), l = x < c, v = l ? a * x + b : x * x + d; return N(R`$f(x) = \begin{cases} ${poly([a, b])} & x < ${c}\\ ${poly([1, 0, d])} & x \ge ${c}\end{cases}$. Find $f(${x})$`, v, [R`$${x}$ is ${l ? 'below' : x === c ? 'equal to' : 'above'} ${c}, so use the ${l ? 'first' : 'second'} rule`, l ? R`$${a}\cdot${pn(x)} ${sg(b)} = ${v}$` : R`$${pn(x)}^2 ${sg(d)} = ${v}$`]); },
  () => { const c = nz(-4, 4), a = ri(2, 4), b = nz(-5, 5), k = nz(-3, 3); return N(R`Which $t$ joins the two pieces without a jump? $f(x) = \begin{cases} ${poly([a, b])} & x < ${c}\\ ${poly([k, 0])} + t & x \ge ${c}\end{cases}$`, a * c + b - k * c, [R`At $x = ${c}$ the left piece reaches $${a * c + b}$`, R`So $${k * c} + t = ${a * c + b}$ and $t = ${a * c + b - k * c}$`]); }]);
  },
);
