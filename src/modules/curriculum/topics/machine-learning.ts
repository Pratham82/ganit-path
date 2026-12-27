import { defineModule } from '../define';
import { ri, nz, pick, shuffle, R, n2, n3, pn, sg, poly, D2, N, M, C, dotp, rv, tp, sig, plot } from '../lib';

export const machineLearning = defineModule(
  {
    id: 'mln',
    slug: 'machine-learning',
    track: 'ml',
    name: 'Machine learning',
    level: 'Models and losses',
    about: 'Models, losses and how to judge them.',
    anchors: ['mse', 'sigm', 'xent'],
  },
  (T) => {
T('reg', 'Linear regression', ['line', 'dot'],
  R`Predict a number from features with a weighted sum plus a bias: @@\hat y = w\cdot x + b@@ With one feature it's a straight line. Each weight says how much the prediction moves when that feature rises by 1 and the others stay put.<br>Training finds the $w$ and $b$ whose line passes closest to the data.`,
  R`A big weight doesn't always mean an important feature. Check the units: metres and centimetres give very different weights.`,
  R`It's a neural network with one neuron and no activation.`,
  () => { const P: [number, number][] = [[.5, 1.3], [1.3, 1.4], [2, 2.6], [2.9, 2.5], [3.7, 3.7], [4.6, 3.8], [5.3, 4.8]]; return plot({ x: [-.5, 6], y: [-.5, 5.5], f: [[x => .7 * x + .8]], p: P, alt: 'Line fitted through points' }); }, [
  () => { const w = ri(2, 9), b = ri(5, 30), x = ri(2, 12); return N(R`Rent (in ₹1000) is modelled as $\hat y = ${w}x + ${b}$, with $x$ the number of rooms. What does it predict for $x = ${x}$?`, w * x + b, [R`$${w}\times${x} + ${b}$`, R`$= ${w * x + b}$`]); },
  () => { const w = rv(3, -4, 5), x = rv(3, 1, 5), b = nz(-5, 5), v = dotp(w, x) + b; return N(R`$w = ${tp(w)}$, $x = ${tp(x)}$, $b = ${b}$. Find $\hat y$`, v, [R`$w\cdot x = ${dotp(w, x)}$`, R`$${dotp(w, x)} ${sg(b)} = ${v}$`]); },
  () => { const w = nz(-5, 6), k = ri(2, 5); return N(R`In $\hat y = ${poly([w, 0], 'x_1')} + 3x_2 + 1$, $x_1$ goes up by ${k} and $x_2$ stays the same. By how much does $\hat y$ change?`, w * k, [R`Each unit of $x_1$ adds ${w}`, R`$${w}\times${k} = ${w * k}$`]); }]);

T('mse', 'Mean squared error', ['reg', 'std'],
  R`How wrong is the model? Take each error, square it, average: @@L = \frac1n\sum(\hat y_i - y_i)^2@@ Squaring stops positive and negative errors cancelling, and it punishes one large miss more than several small ones. It also gives a smooth bowl, which is easy to walk down.`,
  R`Because of the squares, one outlier can dominate the total.`,
  R`It's the standard loss for predicting numbers. Diffusion models use it to predict noise.`, null, [
  () => { const y = [ri(1, 9), ri(1, 9)], e = [nz(-3, 3), nz(-3, 3)], p = y.map((v, i) => v + e[i]); return N(R`Predictions $${tp(p)}$, true values $${tp(y)}$. Find the MSE.`, dotp(e, e) / 2, [R`Errors: $${e.join(',\\ ')}$. Squares: $${e.map(x => x * x).join(',\\ ')}$`, R`Mean: $${dotp(e, e) / 2}$`]); },
  () => { const w = ri(1, 4), b = ri(-2, 3), x = [1, 2, 3], e = [nz(-3, 3), ri(-2, 2), nz(-3, 3)], y = x.map((v, i) => w * v + b - e[i]), s = dotp(e, e); return N(R`Model: $\hat y = ${poly([w, b])}$. Data $(x, y)$: $${x.map((v, i) => tp([v, y[i]])).join(',\\ ')}$. Find the MSE.` + D2, s / 3, [R`Predictions: $${x.map(v => w * v + b).join(',\\ ')}$`, R`Errors: $${e.join(',\\ ')}$, squares add to ${s}`, R`$${s} \div 3 \approx ${n2(s / 3)}$`]); }]);

T('gmse', 'Gradient of the loss', ['mse', 'gd'],
  R`Now join the pieces. For one example with $L = (wx + b - y)^2$, call the error $e = \hat y - y$. The chain rule gives @@\frac{\partial L}{\partial w} = 2e\,x \qquad \frac{\partial L}{\partial b} = 2e@@ Read it in words. If the prediction is too high, lower the weight, and lower it more when the input was large. For several examples, average the gradients.`,
  R`The error is prediction minus truth. Reverse it and training goes the wrong way.`,
  R`This is a complete training step. A deep network does the same with more layers.`, null, [
  () => { const x = nz(-4, 5), y = ri(0, 9), e = nz(-4, 4); return M(R`$x = ${x}$, $y = ${y}$ and the model predicts $\hat y = ${y + e}$. Find the gradient of $L = (\hat y - y)^2$.`, [[2 * e * x], [2 * e]], [R`Error: $e = ${e}$`, R`$\frac{\partial L}{\partial w} = 2\cdot${pn(e)}\cdot${pn(x)} = ${2 * e * x}$ and $\frac{\partial L}{\partial b} = ${2 * e}$`], { rows: [R`\partial L/\partial w`, R`\partial L/\partial b`] }); },
  () => { const w = ri(1, 4), x = nz(-3, 4), y = ri(-3, 9), e = w * x - y, g = 2 * e * x, n = w - .1 * g; return N(R`$\hat y = wx$ with $w = ${w}$. For $x = ${x}$, $y = ${y}$, squared-error loss and $\eta = 0.1$, find $w$ after one step.`, n, [R`Error: $${w * x} - ${pn(y)} = ${e}$`, R`Gradient: $2\cdot${pn(e)}\cdot${pn(x)} = ${g}$`, R`$${w} - 0.1\times${pn(g)} = ${n2(n)}$`], { tol: .001 }); },
  () => { const x = [1, 2], w = ri(1, 3), y = [ri(0, 6), ri(0, 8)], e = x.map((v, i) => w * v - y[i]), g = 2 * dotp(e, x) / 2; return N(R`$\hat y = ${poly([w, 0])}$, data $(1, ${y[0]})$ and $(2, ${y[1]})$. Find $\frac{\partial L}{\partial w}$ of the <b>mean</b> squared error.`, g, [R`Errors: $${e.join(',\\ ')}$`, R`Each gives $2ex$: $${e.map((v, i) => 2 * v * x[i]).join(',\\ ')}$`, R`Mean: ${g}`]); }]);

T('sigm', 'Sigmoid and logistic regression', ['reg', 'expo'],
  R`To predict yes or no, you need a probability. The sigmoid squeezes any number into the range 0 to 1: @@\sigma(z) = \frac{1}{1 + e^{-z}}@@ $\sigma(0) = 0.5$. Large positive scores approach 1, large negative ones approach 0.<br>Logistic regression is linear regression passed through a sigmoid. Its derivative is neat: $\sigma'(z) = \sigma(z)(1 - \sigma(z))$.`,
  R`$\sigma(-z) = 1 - \sigma(z)$. The curve is symmetric around 0.5.`,
  R`It's used for binary classification, and for gates in LSTMs.`,
  () => plot({ x: [-6, 6], y: [-.2, 1.2], f: [[sig]], p: [[0, .5, '(0, 0.5)']], alt: 'The S-shaped sigmoid curve' }), [
  () => { const s = pick([.6, .7, .8, .9, .3, .25]); return N(R`$\sigma(z) = ${s}$. What is $\sigma(-z)$?`, 1 - s, [R`$\sigma(-z) = 1 - \sigma(z)$`, R`$= ${n2(1 - s)}$`]); },
  () => { const w = rv(2, -3, 3), x = rv(2, -3, 3), b = nz(-4, 4), z = dotp(w, x) + b; return C(R`A logistic model has $w = ${tp(w)}$, $b = ${b}$. For $x = ${tp(x)}$, does it predict "yes" (probability above 0.5)?`, z > 0 ? ['Yes', 'No', 'Exactly 0.5'] : z < 0 ? ['No', 'Yes', 'Exactly 0.5'] : ['Exactly 0.5', 'Yes', 'No'], [R`$z = ${dotp(w, x)} ${sg(b)} = ${z}$`, z > 0 ? 'Positive, so the probability is above 0.5' : z < 0 ? 'Negative, so it is below 0.5' : 'Zero gives exactly 0.5']); },
  () => { const s = pick([.5, .9, .8, .2, .6]); return N(R`At some point $\sigma(z) = ${s}$. What is the slope $\sigma'(z)$?`, s * (1 - s), [R`$\sigma(1 - \sigma) = ${s}\times${n2(1 - s)}$`, R`$= ${n2(s * (1 - s))}$`]); }]);

T('xent', 'Cross-entropy loss', ['sigm', 'mle', 'logs'],
  R`How surprised was the model by the right answer? If it gave the true class probability $p$, the loss is @@L = -\ln p@@ Sure and right ($p = 0.99$) costs 0.01. Unsure ($p = 0.5$) costs 0.69. Sure and wrong ($p = 0.01$) costs 4.6. Only the probability of the <b>correct</b> class counts.`,
  R`The log of a number below 1 is negative, so the minus sign makes the loss positive.`,
  R`Classifiers and every large language model are trained with this loss.`,
  () => plot({ x: [-.1, 1.1], y: [-.5, 5], f: [[x => x > .004 && x <= 1 ? -Math.log(x) : NaN]], t: [[.35, 3.4, 'loss = −ln p']], alt: 'Loss rising steeply as p goes to 0' }), [
  () => { const P = shuffle(pick([[.7, .2, .1], [.5, .3, .2], [.6, .3, .1]])), i = ri(0, 2); return N(R`A model outputs probabilities $${tp(P)}$ and class ${i + 1} is correct. Find the loss, using $\ln ${P[i]} = ${n3(Math.log(P[i]))}$.` + D2, -Math.log(P[i]), [R`Only the correct class counts: $p = ${P[i]}$`, R`$-\ln ${P[i]} \approx ${n2(-Math.log(P[i]))}$`]); },
  () => { const a = pick([.9, .8, .7]), b = pick([.6, .5, .3]), c = pick([.2, .1, .05]); const f = (v: number) => `$p = ${v}$`; return C(R`Three models give the correct class these probabilities. Which has the <b>highest</b> loss?`, [f(c), f(a), f(b)], [R`Loss is $-\ln p$, so a smaller $p$ costs more`, R`$p = ${c}$ is the smallest`]); },
  () => { const k = pick([2, 4, 8, 10]), v = Math.log(k); return N(R`A classifier with ${k} classes knows nothing and gives each the same probability. What is its loss? Use $\ln ${k} = ${n3(v)}$.` + D2, v, [R`$p = \frac{1}{${k}}$, so $L = -\ln\frac{1}{${k}} = \ln ${k}$`, R`$\approx ${n2(v)}$. If a new model starts far from this, look for a bug`]); }]);

T('prec', 'Precision and recall', ['cond'],
  R`Accuracy misleads when one class is rare. If 1% of payments are fraud, a model that always says "fine" is 99% accurate and useless.<br><b>Precision</b>: of those you flagged, how many were right? <b>Recall</b>: of all the real ones, how many did you catch? @@P = \frac{TP}{TP + FP} \quad R = \frac{TP}{TP + FN} \quad F_1 = \frac{2PR}{P + R}@@`,
  R`Precision divides by everything you flagged. Recall divides by everything that was really there.`,
  R`You'll use these to evaluate classifiers, retrieval in RAG, and guardrails.`, null, [
  () => { const t = ri(4, 18) * 5, f = ri(1, 8) * 5; return N(R`A model flags ${t + f} items and ${t} of them are correct. What is its precision?` + D2, t / (t + f), [R`$\frac{${t}}{${t + f}} \approx ${n2(t / (t + f))}$`]); },
  () => { const t = ri(4, 18) * 5, m = ri(1, 8) * 5, f = ri(1, 9) * 5; return N(R`TP = ${t}, FP = ${f}, FN = ${m}. Find the recall.` + D2, t / (t + m), [R`All the real ones: $${t} + ${m} = ${t + m}$`, R`$\frac{${t}}{${t + m}} \approx ${n2(t / (t + m))}$`]); },
  () => { const [p, r] = pick([[.5, .5], [.6, .3], [.8, .2], [.75, .5], [.9, .6], [.4, .8]]), f = 2 * p * r / (p + r); return N(R`Precision is ${p} and recall is ${r}. Find $F_1$.` + D2, f, [R`$\frac{2\times${p}\times${r}}{${p} + ${r}}$`, R`$\approx ${n2(f)}$`]); }]);

T('l2', 'Regularisation', ['gmse', 'norm'],
  R`A flexible model can memorise noise. That's <b>overfitting</b>: great on training data, poor on new data. One fix is to charge rent for large weights: @@L_{\text{total}} = L + \lambda\|w\|^2@@ Now a weight has to earn its size. The extra gradient is $2\lambda w$, so every step pulls each weight a little towards 0. That's why it's also called <b>weight decay</b>.`,
  R`If $\lambda$ is too large, the weights shrink so much that the model can't learn (underfitting).`,
  R`It's the "W" in AdamW, the usual optimiser for transformers.`, null, [
  () => { const L = ri(1, 9), w = rv(3, -3, 3), l = pick([.1, .5, .01]); return N(R`Data loss is ${L}, $w = ${tp(w)}$ and $\lambda = ${l}$. Find $L + \lambda\|w\|^2$`, L + l * dotp(w, w), [R`$\|w\|^2 = ${dotp(w, w)}$`, R`$${L} + ${l}\times${dotp(w, w)} = ${n2(L + l * dotp(w, w))}$`], { tol: .001 }); },
  () => { const w = nz(-6, 6), g = nz(-5, 5), l = pick([.1, .5]); return N(R`The data gradient for a weight $w = ${w}$ is ${g}, and $\lambda = ${l}$. Find the total gradient with the $\lambda w^2$ penalty.`, g + 2 * l * w, [R`Penalty gradient: $2\times${l}\times${pn(w)} = ${n2(2 * l * w)}$`, R`Total: $${n2(g + 2 * l * w)}$`], { tol: .001 }); },
  () => { const [q, a, b, s] = pick([['Training loss is 0.02 and validation loss is 1.9. What is happening?', 'Overfitting', 'Underfitting', 'It does well on data it has seen and badly on new data'], ['Training loss and validation loss are both high. What is happening?', 'Underfitting', 'Overfitting', 'It can’t even fit the data it has seen']]); return C(q, [a, b, 'Nothing is wrong'], [s, a]); }]);

T('scale', 'Scaling features', ['std'],
  R`If one feature is salary in rupees and another is years of experience, salary drowns everything out. Put features on the same scale first.<br><b>Standardise:</b> $z = \frac{x - \mu}{\sigma}$, giving mean 0 and spread 1. <b>Min-max:</b> $\frac{x - \min}{\max - \min}$, squeezing values between 0 and 1.`,
  R`Compute $\mu$ and $\sigma$ from the training data only, then reuse them on the test data. Otherwise you leak information.`,
  R`Gradient descent converges much faster on scaled inputs, and distance-based methods need scaling to work at all.`, null, [
  () => { const m = ri(10, 60), s = ri(2, 9), z = pick([-2, -1.5, -1, -.5, .5, 1, 2]); return N(R`The training mean is ${m} and standard deviation ${s}. Standardise $x = ${n2(m + z * s)}$`, z, [R`$\frac{${n2(m + z * s)} - ${m}}{${s}}$`, R`$= ${z}$`]); },
  () => { const a = ri(0, 20), w = pick([10, 20, 50]), x = a + w * ri(1, 9) / 10; return N(R`A feature runs from ${a} to ${a + w}. Min-max scale the value ${n2(x)}.`, (x - a) / w, [R`$\frac{${n2(x)} - ${a}}{${w}}$`, R`$= ${n2((x - a) / w)}$`]); }]);

T('knn', 'Nearest neighbours', ['dist', 'scale'],
  R`The simplest classifier has no training at all. To label a new point, find the $k$ closest known points and let them vote. For numbers, average them instead.<br>Small $k$ follows every wrinkle in the data, noise included. Large $k$ smooths everything out.`,
  R`Use an odd $k$ with two classes, so votes can't tie.`,
  R`Vector databases do this at scale: RAG finds the nearest chunks to your question.`, null, [
  () => { const d = shuffle([1, 2, 3, 4, 5, 6]).slice(0, 5), l = d.map(() => pick(['A', 'B'])), s = d.map((x, i): [number, string] => [x, l[i]]).sort((a, b) => a[0] - b[0]).slice(0, 3), a = s.filter(x => x[1] === 'A').length; const w = a >= 2 ? 'A' : 'B'; return C(`Distances and labels: ${d.map((x, i) => `${x} (${l[i]})`).join(', ')}. With $k = 3$, what is the prediction?`, [w, w === 'A' ? 'B' : 'A'], [`The 3 nearest: ${s.map(x => `${x[0]} (${x[1]})`).join(', ')}`, `Majority: ${w}`]); },
  () => { const v = [ri(1, 9), ri(1, 9), ri(1, 9)], f = ri(20, 40); return N(R`The nearest 3 neighbours have values $${v.join(', ')}$ and the fourth has ${f}. With $k = 3$, what number does the model predict?` + D2, (v[0] + v[1] + v[2]) / 3, [R`Average the nearest 3 only`, R`$${v[0] + v[1] + v[2]} \div 3 \approx ${n2((v[0] + v[1] + v[2]) / 3)}$`]); }]);

T('kmeans', 'K-means clustering', ['knn', 'mean'],
  R`Find groups in unlabelled data by repeating two steps. <b>Assign</b> each point to its nearest centre. <b>Move</b> each centre to the mean of its points. Stop when nothing changes.<br>Each round lowers the total squared distance, so it always settles, though not always on the best grouping.`,
  R`The result depends on where the centres start, so run it several times.`,
  R`It's used to compress vectors in search indexes and to group users or documents.`, null, [
  () => { const p = [rv(2, 0, 9), rv(2, 0, 9)].map(r => r.map(Math.abs)), q = [(3 - (p[0][0] + p[1][0]) % 3) % 3 + 3, (3 - (p[0][1] + p[1][1]) % 3) % 3 + 3], P = [...p, q]; return M(R`A cluster holds $${P.map(tp).join(',\\ ')}$. Where does its centre move?`, [0, 1].map(j => [(P[0][j] + P[1][j] + P[2][j]) / 3]), ['Average each coordinate', R`$${tp([0, 1].map(j => (P[0][j] + P[1][j] + P[2][j]) / 3))}$`]); },
  () => { const a = ri(0, 4), b = ri(10, 16), x = pick([a + 2, b - 2, a + 1, b - 1]), n = Math.abs(x - a) < Math.abs(x - b); return C(`Centres sit at ${a} and ${b}. Which one is the point ${x} assigned to?`, [n ? `${a}` : `${b}`, n ? `${b}` : `${a}`], [R`Distances: ${Math.abs(x - a)} and ${Math.abs(x - b)}`, `The closer one is ${n ? a : b}`]); }]);

T('gini', 'Decision trees and impurity', ['prob', 'wmean'],
  R`A decision tree is a chain of yes/no questions. Which question should come first? The one that leaves the purest groups. <b>Gini impurity</b> is the chance that two random picks from a group have different labels: @@G = 1 - \sum p_i^2@@ A pure group scores 0. A 50/50 split scores 0.5, the worst for two classes. Score a question by the weighted average of its groups.`,
  R`Weight each group by its size. A tiny pure group doesn't make a good split.`,
  R`XGBoost and random forests are many such trees together, and they still often win on spreadsheet-like data.`, null, [
  () => { const t = 10, a = ri(1, 9), p = a / t; return N(R`A group has ${a} "yes" and ${t - a} "no". Find its Gini impurity.`, 1 - p * p - (1 - p) ** 2, [R`$1 - ${n2(p)}^2 - ${n2(1 - p)}^2$`, R`$= ${n2(1 - p * p - (1 - p) ** 2)}$`]); },
  () => { const n = pick([4, 6]), m = 10 - n, g = pick([.5, .3, .2]); return N(R`A split sends ${n} items to a pure group and ${m} to a group with impurity ${g}. Find the weighted impurity.`, m * g / 10, [R`$\frac{${n}}{10}\times0 + \frac{${m}}{10}\times${g}$`, R`$= ${n2(m * g / 10)}$`]); }]);

T('biasv', 'Bias, variance and validation', ['l2', 'expv'],
  R`Models fail in two ways. <b>High bias</b>: too simple, wrong even on data they've seen. <b>High variance</b>: too flexible, so they change a lot with each new sample and do badly on unseen data.<br>To see which one you have, split the data. <b>Train</b> to fit, <b>validation</b> to choose settings, <b>test</b> once at the end. In $k$-fold cross-validation, each part takes a turn as validation.`,
  R`If you tune against the test set, it stops being a fair test.`,
  R`Comparing training and validation loss is the first thing to do when a model disappoints.`, null, [
  () => { const [a, b, r, w, o] = pick([[2, 3, 'Both are low: looking good', 'High bias', 'High variance'], [31, 33, 'High bias', 'High variance', 'Both are low: looking good'], [1, 28, 'High variance', 'High bias', 'Both are low: looking good']]); return C(`Training error is ${a}% and validation error is ${b}%. A person makes about 1% errors. What's the problem?`, [r, w, o], [b - a > 10 ? 'A big gap between the two' : a > 10 ? 'Bad even on the training data' : 'Small error and a small gap', r]); },
  () => { const k = pick([4, 5, 10]), n = k * ri(8, 40); return N(R`You run ${k}-fold cross-validation on ${n} examples. How many are used for training in each round?`, n - n / k, [R`Each fold: $${n} \div ${k} = ${n / k}$`, R`$${n} - ${n / k} = ${n - n / k}$`]); },
  () => { const [q, a, w] = pick([['more training data', 'High variance', 'High bias'], ['a larger, more flexible model', 'High bias', 'High variance'], ['stronger regularisation', 'High variance', 'High bias']]); return C(`Which problem does ${q} mainly help with?`, [a, w], [a === 'High variance' ? 'It makes the model harder to swing around' : 'It gives the model room to fit the pattern', a]); }]);
  },
);
