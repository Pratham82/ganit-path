import { defineModule } from '../define';
import { ri, nz, pick, R, n2, n3, pn, sg, fr, mat, D2, N, X, M, dotp, tp, terms, plot } from '../lib';

export const probability = defineModule(
  {
    id: 'prb',
    slug: 'probability',
    track: 'ml',
    name: 'Probability for ML',
    level: 'Uncertainty',
    about: 'Reasoning about uncertainty and samples.',
    anchors: ['bayes', 'expv', 'gauss'],
  },
  (T) => {
T('cond', 'Conditional probability', ['prob'],
  R`$P(A\mid B)$ is the chance of $A$ once you know $B$ happened. Knowing $B$ shrinks the world: throw away every case where $B$ is false, then count again: @@P(A\mid B) = \frac{P(A \text{ and } B)}{P(B)}@@ If knowing $B$ doesn't change the chance of $A$, the two are independent.`,
  R`$P(A\mid B)$ and $P(B\mid A)$ differ. Most footballers are fit, but most fit people aren't footballers.`,
  R`A language model outputs $P(\text{next word}\mid\text{words so far})$. That is all it does.`, null, [
  () => { const b = pick([20, 25, 40, 50]), a = ri(1, b / 5 - 1) * 5; return N(R`Out of 100 emails, ${b} contain "offer". Of those ${b}, ${a} are spam. What is $P(\text{spam}\mid\text{offer})$?`, a / b, [R`Look only at the ${b} with "offer"`, R`$${fr(a, b)}$`]); },
  () => { const b = pick([.2, .4, .5, .8]), c = pick([.25, .5, .75]); return N(R`$P(A \text{ and } B) = ${n3(b * c)}$ and $P(B) = ${b}$. Find $P(A\mid B)$`, c, [R`$\frac{${n3(b * c)}}{${b}} = ${c}$`]); },
  () => { const r = ri(3, 6), b = ri(2, 5), t = r + b; return N(R`A bag has ${r} red and ${b} blue balls. You draw two without putting back. What is the probability both are red?`, r * (r - 1) / (t * (t - 1)), [R`First red: $\frac{${r}}{${t}}$. Second, given the first: $\frac{${r - 1}}{${t - 1}}$`, R`Multiply: $${fr(r * (r - 1), t * (t - 1))} \approx ${n2(r * (r - 1) / (t * (t - 1)))}$`]); }]);

T('bayes', "Bayes' rule", ['cond'],
  R`Bayes turns $P(B\mid A)$ into $P(A\mid B)$. Use counts and it becomes obvious. Take 1000 people, 1% have a condition, and a test catches 90% of cases but wrongly flags 9% of healthy people. Then 9 sick people and about 89 healthy ones test positive. So a positive result means about a 9% chance of being ill: @@P(A\mid B) = \frac{P(B\mid A)\,P(A)}{P(B)}@@`,
  R`Don't ignore how rare the thing is to begin with. That's the most common mistake people make with probability.`,
  R`It explains why a 99% accurate fraud detector can still raise mostly false alarms.`, null, [
  () => { const l = pick([.5, .6, .8]), p = pick([.1, .2, .3]), e = pick([.4, .5]); return N(R`$P(B\mid A) = ${l}$, $P(A) = ${p}$, $P(B) = ${e}$. Find $P(A\mid B)$`, l * p / e, [R`$\frac{${l}\times${p}}{${e}}$`, R`$= ${n2(l * p / e)}$`]); },
  () => { const s = pick([100, 200, 300]), h = pick([80, 90, 60]), f = pick([5, 10, 20]), a = s * h / 100, b = (1000 - s) * f / 100; return N(R`Of 1000 emails, ${s} are spam. A filter flags ${h}% of spam and ${f}% of normal mail. If an email is flagged, what is the probability it is spam?` + D2, a / (a + b), [R`Flagged spam: ${a}. Flagged normal: ${b}`, R`$\frac{${a}}{${a + b}} \approx ${n2(a / (a + b))}$`]); }]);

T('expv', 'Expected value', ['cond', 'sigma'],
  R`The average you'd see in the long run. Weight each value by its probability and add: @@E[X] = \sum x\,P(x)@@ A fair die has expected value 3.5. You never roll 3.5, but the average of many rolls settles there.<br>Variance follows the same idea: $\text{Var}(X) = E[X^2] - E[X]^2$. Expectation also splits over sums: $E[aX + b] = aE[X] + b$.`,
  R`$E[X^2]$ is not $E[X]^2$. The difference between them is the variance.`,
  R`Training minimises the expected loss. A batch gives a noisy estimate of it.`, null, [
  () => { const w = ri(2, 10) * 10, p = pick([.1, .2, .25, .4]), l = ri(1, 9); return N(R`A game pays ₹${w} with probability ${p} and otherwise you lose ₹${l}. What is the expected gain, in rupees?`, w * p - l * (1 - p), [R`$${w}\times${p} - ${l}\times${n2(1 - p)}$`, R`$= ${n2(w * p - l * (1 - p))}$`]); },
  () => { const v = [ri(-2, 1), ri(2, 4), ri(5, 9)], p = pick([[.2, .5, .3], [.5, .3, .2], [.1, .6, .3]]), e = dotp(v, p); return N(R`$X$ is ${v[0]}, ${v[1]} or ${v[2]} with probabilities ${p.join(', ')}. Find $E[X]$`, e, [R`$${terms(v, p)}$`, R`$= ${n2(e)}$`]); },
  () => { const e = nz(-4, 6), v = ri(1, 9); return N(R`$E[X] = ${e}$ and $E[X^2] = ${e * e + v}$. Find $\text{Var}(X)$`, v, [R`$${e * e + v} - ${pn(e)}^2$`, R`$= ${v}$`]); }]);

T('binom', 'Bernoulli and binomial', ['expv', 'comb'],
  R`A <b>Bernoulli</b> trial is one yes/no event with probability $p$. Repeat it $n$ times independently and count the successes: that's <b>binomial</b>. @@P(k) = \binom{n}{k}p^k(1-p)^{n-k}@@ Read it in pieces: number of arrangements × chance of the successes × chance of the failures. The mean is $np$ and the variance is $np(1-p)$.`,
  R`Don't forget $\binom nk$. "HHT", "HTH" and "THH" are three separate ways to get 2 heads.`,
  R`Dropout switches off each neuron by a Bernoulli trial.`, null, [
  () => { const n = pick([10, 20, 50, 100]), p = pick([.1, .2, .5]); return N(R`Dropout switches off each of ${n} neurons with probability ${p}. How many do you expect to be off?`, n * p, [R`Mean $= np = ${n}\times${p}$`, R`$= ${n2(n * p)}$`]); },
  () => { const n = ri(3, 5), k = ri(1, n - 1), c = [[], [], [], [1, 3, 3, 1], [1, 4, 6, 4, 1], [1, 5, 10, 10, 5, 1]][n][k]; return N(R`You flip a fair coin ${n} times. What is the probability of exactly ${k} head${k > 1 ? 's' : ''}?`, c / 2 ** n, [R`Ways to arrange them: $\binom{${n}}{${k}} = ${c}$`, R`Each sequence has probability $\frac{1}{${2 ** n}}$`, R`$${fr(c, 2 ** n)}$`]); },
  () => { const n = 3, p = pick([.2, .3, .4, .6]), k = ri(1, 2), a = 3 * p ** k * (1 - p) ** (n - k); return N(R`A model is right with probability ${p} on each of 3 questions. What is the probability it gets exactly ${k} right?` + D2, a, [R`$\binom{3}{${k}} = 3$`, R`$3\times${p}^{${k}}\times${n2(1 - p)}^{${3 - k}} \approx ${n2(a)}$`]); }]);

T('gauss', 'The normal distribution', ['expv', 'std', 'defi'],
  R`The bell curve. It appears wherever many small random effects add up. Two numbers describe it: the centre $\mu$ and the spread $\sigma$.<br>About 68% of values fall within $1\sigma$ of the centre, 95% within $2\sigma$, and 99.7% within $3\sigma$. The <b>z-score</b> says how many $\sigma$ away you are: @@z = \frac{x - \mu}{\sigma}@@`,
  R`The height of the curve is not a probability. The area under it is.`,
  R`Weights are initialised from a normal distribution, and diffusion models learn to remove normal noise.`,
  () => plot({ x: [-3.6, 3.6], y: [-.05, .45], fill: [x => .3989 * Math.exp(-x * x / 2), -1, 1], f: [[x => .3989 * Math.exp(-x * x / 2)]], t: [[-.45, .15, '68%']], alt: 'Bell curve with the middle 68 percent shaded' }), [
  () => { const s = ri(2, 10), m = ri(20, 90), z = pick([-2, -1.5, -1, -.5, .5, 1, 1.5, 2]); return N(R`Scores have mean ${m} and standard deviation ${s}. Find the z-score of ${n2(m + z * s)}.`, z, [R`$\frac{${n2(m + z * s)} - ${m}}{${s}} = \frac{${n2(z * s)}}{${s}}$`, R`$= ${z}$`]); },
  () => { const s = ri(2, 10), m = ri(40, 90), k = pick([1, 2]); return N(R`Heights are normal with mean ${m + 100} cm and standard deviation ${s} cm. About what percent lie between ${m + 100 - k * s} and ${m + 100 + k * s} cm?`, k === 1 ? 68 : 95, [R`That range is $${k}\sigma$ on each side`, R`About ${k === 1 ? 68 : 95}%`], { tol: .6 }); },
  () => { const k = pick([1, 2]), s = ri(2, 9), m = ri(30, 80), a = k === 1 ? 16 : 2.5; return N(R`Values are normal with $\mu = ${m}$, $\sigma = ${s}$. About what percent are <b>above</b> ${m + k * s}?`, a, [R`${k === 1 ? 68 : 95}% lie within $${k}\sigma$, so ${k === 1 ? 32 : 5}% lie outside`, R`Half of those are on the high side: ${a}%`], { tol: .3 }); }]);

T('mle', 'Maximum likelihood', ['binom', 'loglaw', 'minmax'],
  R`You've seen data. Which setting of the model makes that data <b>most likely</b>? You flip a coin 10 times and get 7 heads. If $p$ were 0.5 this would be a bit unusual. The value that makes it most likely is $p = 0.7$.<br>In practice we maximise the <b>log</b>, since it turns a product into a sum and peaks at the same place. Flip the sign and you have a loss to minimise.`,
  R`Likelihood is a function of the parameter with the data fixed, not a probability of the parameter.`,
  R`Cross-entropy and mean squared error both come from this idea. Pretraining a language model is maximum likelihood on text.`, null, [
  () => { const n = pick([10, 20, 50]), k = ri(1, n - 1); return N(R`A classifier is right on ${k} of ${n} tests. What is the maximum likelihood estimate of its accuracy?`, k / n, [R`For yes/no data the best estimate is the observed fraction`, R`$\frac{${k}}{${n}} = ${n2(k / n)}$`]); },
  () => { const p = pick([.5, .8, .9, .2]), q = pick([.5, .8, .1]), v = -(Math.log(p) + Math.log(q)); return N(R`A model gives the two observed words probabilities ${p} and ${q}. Find the negative log-likelihood, using $\ln ${p} = ${n3(Math.log(p))}$${p === q ? '' : R` and $\ln ${q} = ${n3(Math.log(q))}$`}.` + D2, v, [R`$-(${n3(Math.log(p))} ${sg(Math.log(q))})$`, R`$\approx ${n2(v)}$`]); },
  () => { const v = [ri(1, 9), ri(1, 9), ri(1, 9), ri(1, 9)], m = v.reduce((a, b) => a + b) / 4; return N(R`Assume $${v.join(', ')}$ came from a normal distribution. What is the maximum likelihood estimate of $\mu$?`, m, [R`For a normal distribution it is the sample mean`, R`$${m * 4} \div 4 = ${n2(m)}$`]); }]);

T('joint', 'Two things at once', ['cond'],
  R`A <b>joint</b> table lists the probability of every combination. Add along a row or column to forget about one variable; that's called <b>marginalising</b>. Divide a cell by its row total to get a conditional probability.<br>If every cell equals its row total times its column total, the two are independent.`,
  R`All the cells of the whole table sum to 1. A single row usually doesn't.`,
  R`Models with hidden variables, like VAEs, work by adding over everything you didn't observe.`, null, [
  () => { const p = pick([[.1, .2, .3, .4], [.3, .1, .2, .4], [.25, .25, .1, .4], [.4, .1, .3, .2]]), r = ri(0, 1); return N(R`Rows are $X = 0, 1$ and columns are $Y = 0, 1$: $${mat([[p[0], p[1]], [p[2], p[3]]])}$. Find $P(X = ${r})$`, p[2 * r] + p[2 * r + 1], [R`Add along row ${r + 1}: $${p[2 * r]} + ${p[2 * r + 1]}$`, R`$= ${n2(p[2 * r] + p[2 * r + 1])}$`]); },
  () => { const p = pick([[.1, .2, .3, .4], [.3, .1, .2, .4], [.2, .2, .1, .5], [.4, .1, .3, .2]]), r = ri(0, 1), s = p[2 * r] + p[2 * r + 1]; return N(R`Rows are $X = 0, 1$ and columns are $Y = 0, 1$: $${mat([[p[0], p[1]], [p[2], p[3]]])}$. Find $P(Y = 1\mid X = ${r})$.` + D2, p[2 * r + 1] / s, [R`Row total: ${n2(s)}`, R`$\frac{${p[2 * r + 1]}}{${n2(s)}} \approx ${n2(p[2 * r + 1] / s)}$`]); },
  () => { const a = pick([.2, .4, .5]), b = pick([.3, .5, .6]); return N(R`$X$ and $Y$ are independent with $P(X = 1) = ${a}$ and $P(Y = 1) = ${b}$. Find $P(X = 1, Y = 0)$`, a * (1 - b), [R`Multiply: $${a}\times${n2(1 - b)}$`, R`$= ${n2(a * (1 - b))}$`]); }]);

T('pdf', 'Probability density', ['expv', 'defi'],
  R`For a height or a weight, the chance of any one exact value is 0. So we describe <b>density</b> instead, and probability is the area under the curve: @@P(a \le X \le b) = \int_a^b p(x)\,dx@@ The total area is 1. For a uniform distribution from 0 to 4, the density is flat at $\frac14$.`,
  R`A density can be greater than 1. A uniform distribution from 0 to 0.5 has density 2.`,
  R`Continuous outputs, latent variables and noise in generative models are all described by densities.`, null, [
  () => { const a = ri(0, 5), w = pick([2, 4, 5, 8, 10]); return N(R`$X$ is uniform between ${a} and ${a + w}. How high is its density?`, 1 / w, ['The rectangle must have area 1', R`$1 \div ${w} = ${1 / w}$`]); },
  () => { const w = pick([5, 8, 10, 20]), l = ri(1, w - 2), h = ri(l + 1, w); return N(R`$X$ is uniform between 0 and ${w}. Find $P(${l} \le X \le ${h})$`, (h - l) / w, [R`Width ${h - l}, height $\frac{1}{${w}}$`, R`$${fr(h - l, w)}$`]); },
  () => { const b = ri(2, 4), c = ri(1, b); return N(R`$p(x) = ${fr(2, b * b)}x$ for $0 \le x \le ${b}$. Find $P(X \le ${c})$`, c * c / (b * b), [R`$\int_0^{${c}} ${fr(2, b * b)}x\,dx = ${fr(1, b * b)}\cdot${c}^2$`, R`$= ${fr(c * c, b * b)}$`]); }]);

T('covar', 'Covariance and correlation', ['expv', 'std', 'dot'],
  R`Do two things move together? Multiply their gaps from their own means, then average: @@\text{Cov}(X, Y) = \frac1n\sum(x_i - \bar x)(y_i - \bar y)@@ Positive means they rise together, negative means one falls as the other rises. Divide by both standard deviations and you get <b>correlation</b>, which always lies between $-1$ and 1.`,
  R`Zero correlation rules out a straight-line link only. A perfect U-shape can have correlation 0.`,
  R`PCA starts from the covariance matrix, and highly correlated features make model weights unreliable.`, null, [
  () => { const m = ri(3, 9), k = ri(3, 9), d = pick([[-1, 0, 1], [-2, 0, 2], [-1, -1, 2]]), e = pick([[-3, 0, 3], [3, 0, -3], [-1, 2, -1], [0, -3, 3]]), c = dotp(d, e); return N(R`$x = ${tp(d.map(v => v + m))}$ and $y = ${tp(e.map(v => v + k))}$. Find the covariance (divide by 3).` + D2, c / 3, [R`Gaps: $${tp(d)}$ and $${tp(e)}$`, R`Products add to ${c}, so $${c} \div 3 \approx ${n2(c / 3)}$`]); },
  () => { const a = ri(2, 6), b = ri(2, 6), r = pick([-.5, .5, .8, -.8, .25, -1]); return N(R`$\text{Cov}(X, Y) = ${n2(a * b * r)}$, $\sigma_X = ${a}$, $\sigma_Y = ${b}$. Find the correlation.`, r, [R`$\frac{${n2(a * b * r)}}{${a}\times${b}}$`, R`$= ${r}$`]); }]);

T('clt', 'Sampling and standard error', ['gauss'],
  R`Average $n$ measurements and the noise partly cancels. The average wobbles far less than a single value does: @@\text{SE} = \frac{\sigma}{\sqrt n}@@ The <b>central limit theorem</b> adds a surprise. Whatever shape the data has, averages of large samples follow a bell curve.`,
  R`To halve the error you need <b>four</b> times the data, because of the square root.`,
  R`It explains why larger batches give smoother gradients with diminishing returns.`, null, [
  () => { const s = ri(2, 20), r = pick([2, 3, 4, 5, 10]); return N(R`Values have standard deviation ${s}. What is the standard error of the mean of ${r * r} of them?`, s / r, [R`$\frac{${s}}{\sqrt{${r * r}}} = \frac{${s}}{${r}}$`, R`$= ${n2(s / r)}$`]); },
  () => { const k = ri(2, 6); return N(R`You want the standard error to be ${k} times smaller. How many times more data do you need?`, k * k, ['The error shrinks with the square root of the sample size', R`$${k}^2 = ${k * k}$`]); }]);

T('ci', 'Confidence intervals', ['clt'],
  R`A single number hides how sure you are. A 95% confidence interval gives a range: @@\bar x \pm 2\cdot\text{SE}@@ (The exact multiplier is 1.96.) If you repeated the whole experiment many times, about 95% of the intervals made this way would contain the true value.<br>For a proportion such as accuracy, $\text{SE} = \sqrt{\frac{p(1-p)}{n}}$.`,
  R`It doesn't mean there's a 95% chance the truth is in this one interval. The 95% describes the method.`,
  R`If two models score 81% and 83% on 100 questions, that gap is well inside the noise.`, null, [
  () => { const m = ri(20, 80), s = ri(2, 6) * 2, r = pick([2, 4]), e = s / r; return M(R`The mean of ${r * r} values is ${m}, with $\sigma = ${s}$. Find the 95% interval, using 2 standard errors.`, [[m - 2 * e], [m + 2 * e]], [R`$\text{SE} = ${s} \div ${r} = ${e}$`, R`$${m} \pm ${2 * e}$ gives $${m - 2 * e}$ to $${m + 2 * e}$`], { rows: [R`\text{low}`, R`\text{high}`] }); },
  () => { const [p, n, e] = pick([[.5, 100, .05], [.8, 100, .04], [.9, 100, .03], [.8, 400, .02], [.5, 400, .025], [.9, 900, .01]]); return N(R`A model gets ${n2(p * 100)}% on ${n} questions. Find the standard error of its accuracy, as a decimal.`, e, [R`$\sqrt{\frac{${p}\times${n2(1 - p)}}{${n}}}$`, R`$= ${n3(e)}$`], { tol: .0006, show: n3(e) }); }]);
  },
);
