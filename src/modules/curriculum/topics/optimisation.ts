import { defineModule } from '../define';
import { ri, nz, pick, R, n2, n3, pn, sg, poly, N, M, C, rv, tp, plot } from '../lib';

export const optimisation = defineModule(
  {
    id: 'opt',
    slug: 'optimisation',
    track: 'ml',
    name: 'Optimisation',
    level: 'How training works',
    about: 'SGD, momentum, Adam and constraints.',
    anchors: ['sgd', 'mom', 'lagr'],
  },
  (T) => {
T('sgd', 'Batches, epochs and SGD', ['gd', 'wmean'],
  R`Computing the gradient over all the data for a single step is slow. Instead, take a random <b>batch</b>, use its average gradient, and step. It's noisy, but points roughly the right way and costs far less. That's <b>stochastic gradient descent</b>.<br>One pass through all the data is an <b>epoch</b>. With 1000 examples and batches of 100, that's 10 steps.`,
  R`If the data doesn't divide evenly, the last batch is smaller but still counts as a step.`,
  R`Batch size and steps are the first numbers you set in any training run.`, null, [
  () => { const b = pick([16, 32, 50, 64, 100]), n = ri(5, 40) * pick([25, 50, 100]); return N(R`You have ${n} examples and a batch size of ${b}. How many steps are in one epoch, keeping the last partial batch?`, Math.ceil(n / b), [R`$${n} \div ${b} = ${n2(n / b)}$`, R`Round up: ${Math.ceil(n / b)}`]); },
  () => { const b = pick([10, 20, 50]), s = ri(10, 60), e = ri(2, 9); return N(R`${b * s} examples, batch size ${b}, ${e} epochs. How many steps in total?`, s * e, [R`Per epoch: ${s}`, R`$${s}\times${e} = ${s * e}$`]); },
  () => { const g = rv(4, -6, 6), m = g.reduce((a, b) => a + b) / 4, w = ri(1, 5); return N(R`A batch of 4 gives gradients $${tp(g)}$ for one weight. With $w = ${w}$ and $\eta = 0.1$, find $w$ after the step.`, w - .1 * m, [R`Average gradient: ${n2(m)}`, R`$${w} - 0.1\times${pn(m)} = ${n3(w - .1 * m)}$`], { tol: .0006, show: n3(w - .1 * m) }); }]);

T('mom', 'Momentum', ['sgd', 'gp'],
  R`Plain gradient descent zigzags in narrow valleys. Momentum lets the step remember where it was heading, like a ball rolling downhill: @@v \leftarrow \beta v + g \qquad w \leftarrow w - \eta v@@ Directions that keep agreeing build up speed, and ones that keep flipping cancel out. With a steady gradient, $v$ grows towards $\frac{g}{1-\beta}$. At $\beta = 0.9$ that's ten times the step.`,
  R`Update $v$ first, then use the new $v$ to move $w$.`,
  R`It's the <code>momentum=0.9</code> argument in PyTorch's SGD.`, null, [
  () => { const b = pick([.9, .5, .8]), v = nz(-9, 9), g = nz(-6, 6); return N(R`$\beta = ${b}$, $v = ${v}$, $g = ${g}$. Find the new $v$.`, b * v + g, [R`$${b}\times${pn(v)} ${sg(g)}$`, R`$= ${n2(b * v + g)}$`], { tol: .001 }); },
  () => { const g = nz(-5, 5), w = ri(1, 9), e = .1, b = .5, v1 = g, v2 = b * v1 + g; return N(R`$w = ${w}$, $v = 0$, $\beta = 0.5$, $\eta = 0.1$, and the gradient stays at ${g}. Find $w$ after <b>two</b> steps.`, w - e * v1 - e * v2, [R`$v_1 = ${v1}$, so $w = ${n3(w - e * v1)}$`, R`$v_2 = 0.5\times${pn(v1)} ${sg(g)} = ${v2}$, so $w = ${n3(w - e * v1 - e * v2)}$`], { tol: .001, show: n3(w - e * v1 - e * v2) }); },
  () => { const b = pick([.9, .8, .5, .75]), g = ri(1, 6); return N(R`With $\beta = ${b}$ and a constant gradient of ${g}, what value does $v$ settle at?`, g / (1 - b), [R`Geometric sum: $\frac{${g}}{1 - ${b}}$`, R`$= ${n2(g / (1 - b))}$`]); }]);

T('adam', 'Adam', ['mom', 'std'],
  R`Weights differ wildly in gradient size, so one learning rate can't suit all of them. Adam keeps two moving averages per weight: the gradient $m$ and its square $s$. It then divides one by the root of the other: @@w \leftarrow w - \eta\,\frac{\hat m}{\sqrt{\hat s} + \epsilon}@@ Large, noisy gradients get tamed and small, steady ones get boosted. Averages that start at 0 are too small early on, so $\hat m = \frac{m}{1 - \beta_1^t}$ corrects them.`,
  R`The very first Adam step has size about $\eta$, whether the gradient is huge or tiny.`,
  R`AdamW, which is Adam plus weight decay, is the usual choice for transformers.`, null, [
  () => { const g = nz(-9, 9) , m = ri(-5, 5); return N(R`$\beta_1 = 0.9$, $m = ${m}$, $g = ${g}$. Find the new $m = 0.9m + 0.1g$`, .9 * m + .1 * g, [R`$0.9\times${pn(m)} + 0.1\times${pn(g)}$`, R`$= ${n2(.9 * m + .1 * g)}$`], { tol: .001 }); },
  () => { const g = nz(-9, 9); return N(R`On step 1, $m = 0.1g$ with $g = ${g}$ and $\beta_1 = 0.9$. Find the corrected $\hat m = \frac{m}{1 - 0.9}$`, g, [R`$m = ${n2(.1 * g)}$`, R`$\frac{${n2(.1 * g)}}{0.1} = ${g}$, the full gradient again`]); },
  () => { const m = nz(-6, 6), s = pick([4, 9, 16, 25]), w = ri(1, 5); return N(R`$w = ${w}$, $\hat m = ${m}$, $\hat s = ${s}$, $\eta = 0.1$. Ignore $\epsilon$ and find the new $w$.` + ' Give 3 decimals.', w - .1 * m / Math.sqrt(s), [R`$\frac{${m}}{\sqrt{${s}}} = ${n3(m / Math.sqrt(s))}$`, R`$${w} - 0.1\times${pn(m / Math.sqrt(s))} \approx ${n3(w - .1 * m / Math.sqrt(s))}$`], { tol: .0011, show: n3(w - .1 * m / Math.sqrt(s)) }); }]);

T('sched', 'Learning rate schedules', ['gd', 'line'],
  R`The best step size changes during training. <b>Warmup</b> starts near 0 and rises in a straight line, since early gradients are unreliable. After that, <b>decay</b> shrinks the rate so the model can settle: in steps, along a line, or along half a cosine wave.<br>During warmup: @@\eta_t = \eta_{\max}\cdot\frac{t}{T_{\text{warm}}}@@`,
  R`If training explodes in the first hundred steps, try a longer warmup before a smaller learning rate.`,
  R`Large language models are usually trained with warmup followed by cosine decay.`,
  () => plot({ x: [0, 10], y: [-.1, 1.2], f: [[t => t < 2 ? t / 2 : .5 * (1 + Math.cos(Math.PI * (t - 2) / 8))]], t: [[.3, 1.05, 'warmup'], [5.6, .8, 'cosine decay']], alt: 'Learning rate rising then falling' }), [
  () => { const m = ri(2, 9), T_ = pick([100, 200, 500, 1000]), t = T_ * pick([1, 2, 3, 4]) / 5; return N(R`The peak rate is ${m} (in units of $10^{-4}$) after ${T_} warmup steps. What is it at step ${t}, in the same units?`, m * t / T_, [R`$${m}\times\frac{${t}}{${T_}}$`, R`$= ${n2(m * t / T_)}$`]); },
  () => { const m = ri(2, 16), k = ri(2, 4), e = pick([10, 20, 30]); return N(R`The rate starts at ${m} (in units of $10^{-3}$) and halves every ${e} epochs. What is it at epoch ${e * k}, in the same units?` + ' Give 3 decimals if you need them.', m / 2 ** k, [R`${k} halvings: $${m} \div ${2 ** k}$`, R`$= ${n3(m / 2 ** k)}$`], { tol: .0006, show: n3(m / 2 ** k) }); },
  () => { const m = ri(1, 9) * 2, f = pick([[0, 1], [.5, .5], [1, 0]]); return N(R`Cosine decay is $\eta = \frac{\eta_{\max}}{2}(1 + \cos(\pi p))$, where $p$ is the fraction finished. With $\eta_{\max} = ${m}$, find $\eta$ at $p = ${f[0]}$`, m * f[1], [R`$\cos(${f[0]}\pi) = ${Math.round(Math.cos(Math.PI * f[0]))}$`, R`$\frac{${m}}{2}(1 ${sg(Math.round(Math.cos(Math.PI * f[0])))}) = ${m * f[1]}$`]); }]);

T('convex', 'Convex functions', ['second', 'gd'],
  R`A function is <b>convex</b> if the straight line joining any two points on its graph never dips below it. A bowl is convex. The gift: any local minimum is the lowest point overall, so rolling downhill can't get stuck in the wrong place.<br>For smooth functions of one variable, check that $f''(x) \ge 0$ everywhere. Sums of convex functions are convex.`,
  R`A curve with several valleys isn't convex, even if every valley looks like a bowl close up.`,
  R`Linear and logistic regression have convex losses. Neural networks don't, so two runs can end in different places.`, null, [
  () => { const [f, y, w] = pick([['x^2', 1, 'f\'\' = 2'], ['e^x', 1, 'f\'\' = e^x'], ['x^3', 0, 'f\'\' = 6x'], ['-x^2', 0, 'f\'\' = -2'], ['x^4', 1, 'f\'\' = 12x^2'], ['\\sin x', 0, 'f\'\' = -\\sin x']]); return C(`Is $${f}$ convex for all real $x$?`, y ? ['Yes', 'No'] : ['No', 'Yes'], [`$${w}$`, y ? 'Never negative, so it is convex' : 'It goes negative somewhere, so it is not']); },
  () => { const a = nz(-3, 3) * 2, b = ri(1, 5) * 2, f = (x: number) => x * x, u = a, v = a + b, m = (u + v) / 2; return N(R`$f(x) = x^2$. How far above the curve is the midpoint of the line joining $(${u}, ${f(u)})$ and $(${v}, ${f(v)})$?`, (f(u) + f(v)) / 2 - f(m), [R`Line at the middle: $${(f(u) + f(v)) / 2}$. Curve at $x = ${m}$: ${f(m)}`, R`Gap: ${(f(u) + f(v)) / 2 - f(m)}, never negative for a convex function`]); }]);

T('lagr', 'Optimising with a constraint', ['grad', 'sim'],
  R`Sometimes you want the best value subject to a rule, such as the largest area with 20 m of fence. At the best allowed point, you can't improve by sliding along the constraint. That happens when the two gradients line up: @@\nabla f = \lambda\,\nabla g@@ $\lambda$ is the <b>Lagrange multiplier</b>. Solve this together with the constraint itself.`,
  R`Don't forget to use the constraint. The gradient equations alone don't fix the answer.`,
  R`Support vector machines, PCA and the maximum entropy form of softmax are all derived this way.`, null, [
  () => { const s = ri(2, 15) * 2; return N(R`Maximise $xy$ subject to $x + y = ${s}$. What is the largest value?`, s * s / 4, [R`$\nabla(xy) = (y, x) = \lambda(1, 1)$, so $x = y$`, R`$x = y = ${s / 2}$, giving ${s * s / 4}`]); },
  () => { const [a, b] = pick([[1, 1], [1, 2], [2, 1], [1, 3], [3, 1]]), k = nz(-4, 5), c = k * (a * a + b * b); return M(R`Find the point on $${poly([a, 0])} + ${poly([b, 0], 'y')} = ${c}$ closest to the origin (minimise $x^2 + y^2$).`, [[k * a], [k * b]], [R`$(2x, 2y) = \lambda(${a}, ${b})$, so the point is a multiple of $(${a}, ${b})$`, R`$t(${a * a} + ${b * b}) = ${c}$ gives $t = ${k}$: $${tp([k * a, k * b])}$`], { rows: ['x', 'y'] }); }]);
  },
);
