import { defineModule } from '../define';
import { rnd, ri, nz, pick, shuffle, R, n2, pn, fr, D2, N } from '../lib';

export const statistics = defineModule(
  {
    id: 'sta',
    slug: 'statistics',
    track: 'core',
    name: 'Statistics and chance',
    level: 'Std 9–11',
    about: 'Averages, spread and chance.',
    anchors: ['std', 'prob', 'comb'],
  },
  (T) => {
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

T('union', 'This or that', ['prob'],
  R`Adding $P(A)$ and $P(B)$ counts the overlap twice, so take it away once: @@P(A \text{ or } B) = P(A) + P(B) - P(A \text{ and } B)@@ In a deck, 13 cards are hearts and 4 are kings, but the king of hearts is in both. So 16 cards are hearts or kings, not 17.`,
  R`You can add without subtracting only when the two can't happen together.`,
  R`The same overlap idea gives intersection over union, the score for object detectors.`, null, [
  () => { const a = ri(3, 6) / 10, b = ri(3, 6) / 10, c = ri(1, 2) / 10; return N(R`$P(A) = ${a}$, $P(B) = ${b}$ and both together ${c}. Find $P(A \text{ or } B)$`, a + b - c, [R`$${a} + ${b} - ${c}$`, R`$= ${n2(a + b - c)}$`]); },
  () => { const t = 40, c = ri(3, 8), a = c + ri(4, 12), b = c + ri(4, 12); return N(R`Of 40 students, ${a} play cricket, ${b} play football and ${c} play both. How many play neither?`, t - (a + b - c), [R`At least one: $${a} + ${b} - ${c} = ${a + b - c}$`, R`Neither: $40 - ${a + b - c} = ${t - a - b + c}$`]); },
  () => { const c = ri(2, 6), a = c + ri(2, 6), b = c + ri(2, 6); return N(R`Two boxes have areas ${a} and ${b} and overlap in an area of ${c}. Find the intersection over union.`, c / (a + b - c), [R`Union: $${a} + ${b} - ${c} = ${a + b - c}$`, R`$${fr(c, a + b - c)}$`]); }]);

T('wmean', 'Weighted averages', ['mean'],
  R`An ordinary mean gives every value the same say. A weighted mean lets some count more: @@\bar x = \frac{\sum w_i x_i}{\sum w_i}@@ If an exam counts for 70% and homework for 30%, then 80 and 60 give $0.7\cdot80 + 0.3\cdot60 = 74$.`,
  R`Divide by the total of the weights, not by how many values there are. When weights sum to 1, there's nothing to divide.`,
  R`Attention is a weighted average, and so is every moving average used in optimisers.`, null, [
  () => { const w = pick([[.7, .3], [.6, .4], [.8, .2], [.5, .5], [.9, .1]]), a = ri(4, 9) * 10, b = ri(3, 9) * 10; return N(R`An exam is worth ${n2(w[0] * 100)}% and homework ${n2(w[1] * 100)}%. You score ${a} and ${b}. What is your overall mark?`, w[0] * a + w[1] * b, [R`$${w[0]}\times${a} + ${w[1]}\times${b}$`, R`$= ${n2(w[0] * a + w[1] * b)}$`]); },
  () => { const w = [ri(1, 5), ri(1, 5), ri(1, 5)], x = [ri(1, 9), ri(1, 9), ri(1, 9)], s = w[0] + w[1] + w[2], t = w.reduce((z, v, i) => z + v * x[i], 0); return N(R`Values $${x.join(', ')}$ have weights $${w.join(', ')}$. Find the weighted mean.` + D2, t / s, [R`Weighted total: ${t}. Weights add to ${s}`, R`$\frac{${t}}{${s}} \approx ${n2(t / s)}$`]); },
  () => { const b = pick([.9, .8, .5]), a = ri(-4, 9), x = ri(-4, 9); return N(R`A moving average updates as $m \leftarrow ${b}m + ${n2(1 - b)}x$. If $m = ${a}$ and the new value is $x = ${x}$, find the new $m$.`, b * a + (1 - b) * x, [R`$${b}\times${pn(a)} + ${n2(1 - b)}\times${pn(x)}$`, R`$= ${n2(b * a + (1 - b) * x)}$`]); }]);
  },
);
