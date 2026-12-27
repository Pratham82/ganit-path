import { defineModule } from '../define';
import { ri, nz, pick, shuffle, R, n2, n3, pn, sg, poly, mat, vec, D2, N, X, M, C, dotp, rv, rm, tp, terms, sig, plot } from '../lib';

export const deepLearning = defineModule(
  {
    id: 'dln',
    slug: 'deep-learning',
    track: 'ml',
    name: 'Deep learning',
    level: 'Networks',
    about: 'From one neuron to a transformer.',
    anchors: ['layer', 'soft', 'bp'],
  },
  (T) => {
T('neuron', 'A single neuron', ['reg', 'sigm'],
  R`A neuron does two things. First a weighted sum, $z = w\cdot x + b$. Then a bend, $a = g(z)$, using an <b>activation</b> function.<br>The bend is essential. Stack linear steps without it and they collapse into one linear step: $3(2x) = 6x$. With it, a network can form curves.`,
  R`Add the bias before the activation, not after.`,
  R`GPT-style models are billions of these, arranged in layers.`, null, [
  () => { const w = rv(2, -4, 4), x = rv(2, -4, 4), b = nz(-5, 5), z = dotp(w, x) + b; return N(R`$w = ${tp(w)}$, $x = ${tp(x)}$, $b = ${b}$. Find $z = w\cdot x + b$`, z, [R`$w\cdot x = ${dotp(w, x)}$`, R`$z = ${z}$`]); },
  () => { const w = rv(2, -4, 4), x = rv(2, -4, 4), b = nz(-5, 5), z = dotp(w, x) + b; return N(R`$w = ${tp(w)}$, $x = ${tp(x)}$, $b = ${b}$, and the activation is $\max(0, z)$. What does the neuron output?`, Math.max(0, z), [R`$z = ${z}$`, R`$\max(0, ${z}) = ${Math.max(0, z)}$`]); },
  () => { const p = nz(-4, 5), q = nz(-5, 5), r = nz(-4, 5), s = nz(-5, 5); return X(R`Two layers with <b>no</b> activation: $h = ${poly([p, q])}$, then $y = ${poly([r, s], 'h')}$. Write $y$ in terms of $x$.`, poly([p * r, r * q + s]), [R`$y = ${r}(${poly([p, q])}) ${sg(s)}$`, R`$= ${poly([p * r, r * q + s])}$. Two layers collapsed into one line`], { r: 'exp' }); }]);

T('relu', 'ReLU and other activations', ['neuron', 'dslope'],
  R`<b>ReLU</b> is $\max(0, z)$: pass positives through, turn negatives into 0. Its slope is 1 when $z > 0$ and 0 when $z < 0$.<br>That slope of 1 is why it took over. The sigmoid's slope is at most 0.25, so ten sigmoid layers can shrink a gradient by $0.25^{10}$, about a millionth. ReLU lets the gradient through at full strength.`,
  R`If a neuron's $z$ is always negative, its gradient is always 0 and it stops learning. That's a "dead ReLU".`,
  R`GELU, used in transformers, is a smoothed ReLU. Tanh squeezes to between −1 and 1.`,
  () => plot({ x: [-4, 4], y: [-1.5, 4], f: [[x => Math.max(0, x)], [sig, 'k2']], t: [[1.3, 3, 'ReLU'], [-3.6, .5, 'sigmoid']], alt: 'ReLU and sigmoid' }), [
  () => { const v = rv(3, -6, 6); return M(R`Apply ReLU to $${vec(v)}$`, v.map(x => [Math.max(0, x)]), [R`Negatives become 0, positives stay`, R`$${vec(v.map(x => Math.max(0, x)))}$`]); },
  () => { const z = nz(-6, 6); return N(R`What is the slope of ReLU at $z = ${z}$?`, z > 0 ? 1 : 0, [z > 0 ? 'Positive side: slope 1' : 'Negative side: flat, slope 0']); },
  () => { const n = ri(2, 4); return N(R`The sigmoid's slope is at most 0.25. What is the largest factor a gradient can keep after ${n} sigmoid layers (ignoring weights)? A fraction is fine.`, .25 ** n, [R`$0.25^{${n}} = \frac{1}{${4 ** n}}$`, R`$\approx ${(.25 ** n).toPrecision(2)}$`], { tol: .0002, show: `1/${4 ** n}` }); }]);

T('layer', 'A layer and the forward pass', ['relu', 'mul'],
  R`A layer is many neurons looking at the same input. Stack their weights as rows of a matrix and the whole layer becomes one line: @@h = g(Wx + b)@@ The <b>forward pass</b> feeds each layer's output into the next until a prediction comes out. If the input has 3 numbers and the layer has 4 neurons, $W$ is $4\times3$.`,
  R`$W$ has shape (neurons out) × (inputs in). PyTorch's <code>nn.Linear(3, 4)</code> stores a $4\times3$ weight.`,
  R`This is <code>model(x)</code>, line by line.`, null, [
  () => { const i = ri(2, 12), o = ri(2, 12); return C(R`A layer takes ${i} inputs and has ${o === i ? o + 1 : o} neurons. What shape is $W$ in $Wx + b$?`, (O => [R`$${O}\times${i}$`, R`$${i}\times${O}$`, R`$${O}\times1$`, R`$${i}\times${i}$`])(o === i ? o + 1 : o), [R`One row per neuron, one column per input`]); },
  () => { const W = rm(2, 2, -3, 3), x = rv(2, -3, 3), b = rv(2, -3, 3), z = W.map((r, i) => dotp(r, x) + b[i]), h = z.map(v => Math.max(0, v)); return M(R`$W = ${mat(W)}$, $x = ${vec(x)}$, $b = ${vec(b)}$. Find $h = \text{ReLU}(Wx + b)$`, h.map(v => [v]), [R`$Wx = ${vec(W.map(r => dotp(r, x)))}$`, R`$Wx + b = ${vec(z)}$`, R`ReLU: $${vec(h)}$`]); },
  () => { const W = rm(2, 2, -2, 3), x = rv(2, -2, 3), v = rv(2, -3, 3), h = W.map(r => Math.max(0, dotp(r, x))); return N(R`$h = \text{ReLU}(Wx)$ with $W = ${mat(W)}$, $x = ${vec(x)}$. Then $\hat y = ${tp(v)}\cdot h$. Find $\hat y$`, dotp(v, h), [R`$Wx = ${vec(W.map(r => dotp(r, x)))}$, so $h = ${vec(h)}$`, R`$\hat y = ${terms(v, h)} = ${dotp(v, h)}$`]); }]);

T('params', 'Counting parameters', ['layer'],
  R`A fully connected layer has one weight for every input–neuron pair, plus one bias per neuron: @@\text{params} = n_{\text{in}}\times n_{\text{out}} + n_{\text{out}}@@ Do this for each layer and add. "A 7B model" means this total is 7 billion. At 2 bytes per number, it needs about 14 GB just to load.`,
  R`Don't forget the biases, and don't count activations. ReLU has no parameters.`,
  R`It tells you whether a model fits on your GPU before you try.`, null, [
  () => { const i = ri(3, 30), o = ri(2, 12); return N(R`How many parameters are in a layer with ${i} inputs and ${o} neurons, biases included?`, i * o + o, [R`Weights: $${i}\times${o} = ${i * o}$. Biases: ${o}`, R`Total: ${i * o + o}`]); },
  () => { const a = ri(4, 12), b = ri(3, 10), c = ri(1, 5); return N(R`A network has layers $${a} \to ${b} \to ${c}$. How many parameters, biases included?`, a * b + b + b * c + c, [R`First: $${a}\times${b} + ${b} = ${a * b + b}$`, R`Second: $${b}\times${c} + ${c} = ${b * c + c}$`, R`Total: ${a * b + b + b * c + c}`]); },
  () => { const n = pick([3, 7, 8, 13, 70]), y = pick<[number, string]>([[4, 'full precision (4 bytes each)'], [2, 'half precision (2 bytes each)'], [.5, '4-bit quantisation (half a byte each)']]); return N(R`How many GB do the weights of a ${n}-billion-parameter model take in ${y[1]}? Use 1 GB = 1 billion bytes.`, n * y[0], [R`$${n}\text{ billion} \times ${y[0]}\text{ bytes}$`, R`$= ${n * y[0]}$ GB`]); }]);

T('soft', 'Softmax', ['layer', 'expo', 'xent'],
  R`A classifier's last layer gives raw scores called <b>logits</b>. Softmax turns them into probabilities: raise $e$ to each score, then divide by the total. @@p_i = \frac{e^{z_i}}{\sum_j e^{z_j}}@@ The exponential makes everything positive and widens gaps, and dividing makes them sum to 1.<br>With cross-entropy, the gradient for each logit is simply $p_i - y_i$: predicted minus true.`,
  R`Adding the same number to every logit changes nothing. Only the differences matter.`,
  R`It picks the next token in a language model. <b>Temperature</b> divides the logits first: lower is more certain, higher is more random.`, null, [
  () => { const e = [ri(1, 9), ri(1, 9), ri(1, 9)], t = e[0] + e[1] + e[2]; return N(R`For three logits, $e^{z}$ comes to ${e.join(', ')}. What probability does the first class get?` + D2, e[0] / t, [R`Total: ${t}`, R`$\frac{${e[0]}}{${t}} \approx ${n2(e[0] / t)}$`]); },
  () => { const d = pick([1, 2, 3]), b = ri(-3, 4), v = 1 / (1 + Math.exp(-d)); return N(R`Logits are $${tp([b + d, b])}$. What probability does the first class get? Use $e^{-${d}} = ${n3(Math.exp(-d))}$.` + D2, v, [R`Only the gap of ${d} matters: $\frac{e^{${b + d}}}{e^{${b + d}} + e^{${b}}} = \frac{1}{1 + e^{-${d}}}$`, R`$\approx ${n2(v)}$`]); },
  () => { const P = shuffle([.7, .2, .1]), i = ri(0, 2), y = [0, 0, 0]; y[i] = 1; return M(R`Softmax gives $p = ${tp(P)}$ and class ${i + 1} is correct. Find the gradient of the cross-entropy loss for the three logits.`, P.map((p, j) => [p - y[j]]), [R`The gradient is $p - y$, with $y = ${tp(y)}$`, R`$${tp(P.map((p, j) => +(p - y[j]).toFixed(2)))}$`], { tol: .001 }); }]);

T('bp', 'Backpropagation', ['layer', 'mchain', 'gmse'],
  R`To train a deep network you need the gradient for every weight. Do one forward pass and remember each value. Then walk <b>backwards</b> from the loss. At each step, multiply the gradient coming in by the local slope.<br>For $z = wx + b$, $a = \text{ReLU}(z)$, $L = (a - y)^2$: @@\frac{\partial L}{\partial w} = \underbrace{2(a-y)}_{\text{loss}}\cdot\underbrace{\text{ReLU}'(z)}_{0\text{ or }1}\cdot\underbrace{x}_{\text{input}}@@ Nothing here is new. It's the chain rule, organised so no work is done twice.`,
  R`Local slopes use the values saved in the forward pass. Changing weights before finishing the backward pass gives wrong gradients.`,
  R`Once this clicks, Karpathy's micrograd is about 100 lines you can read end to end.`, null, [
  () => { const g = nz(-4, 5), a = nz(-4, 4), b = nz(-4, 4); return N(R`$m = ab$ with $a = ${a}$, $b = ${b}$. The gradient arriving at $m$ is ${g}. What gradient flows to $a$?`, g * b, [R`The local slope $\frac{\partial m}{\partial a} = b = ${b}$`, R`$${g}\times${pn(b)} = ${g * b}$`]); },
  () => { const w = nz(-3, 4), x = nz(-3, 4), b = nz(-3, 3), y = ri(0, 6), z = w * x + b, a = Math.max(0, z), g = z > 0 ? 2 * (a - y) * x : 0; return N(R`$z = wx + b$, $a = \text{ReLU}(z)$, $L = (a - y)^2$ with $w = ${w}$, $x = ${x}$, $b = ${b}$, $y = ${y}$. Find $\frac{\partial L}{\partial w}$`, g, [R`Forward: $z = ${z}$, $a = ${a}$`, z > 0 ? R`Backward: $2(${a} - ${y}) = ${2 * (a - y)}$, ReLU slope 1, input ${x}` : R`Backward: the ReLU slope is 0 because $z ${z ? '< 0' : '= 0'}$, so everything stops there`, R`$= ${g}$`]); },
  () => { const w = nz(-3, 3), v = nz(-3, 3), x = nz(-3, 3), y = ri(-4, 6), h = w * x, p = v * h, d = 2 * (p - y); return M(R`Two linear layers: $h = wx$, $\hat y = vh$, $L = (\hat y - y)^2$ with $x = ${x}$, $w = ${w}$, $v = ${v}$, $y = ${y}$. Find both gradients.`, [[d * h], [d * v * x]], [R`Forward: $h = ${h}$, $\hat y = ${p}$. Loss gradient: $2(${p} - ${pn(y)}) = ${d}$`, R`$\frac{\partial L}{\partial v} = ${d}\cdot h = ${d * h}$`, R`$\frac{\partial L}{\partial w} = ${d}\cdot v\cdot x = ${d * v * x}$`], { rows: [R`\partial L/\partial v`, R`\partial L/\partial w`] }); }]);

T('conv', 'Convolutions', ['layer', 'matv'],
  R`For images, a small grid of weights (a <b>kernel</b>) slides across the picture. At each stop it takes a dot product with the patch beneath it. The same few weights are reused everywhere, so an edge detector works in any corner.<br>Output size, for input $n$, kernel $k$, padding $p$ and stride $s$: @@\left\lfloor\frac{n + 2p - k}{s}\right\rfloor + 1@@`,
  R`Without padding the image shrinks at every layer. For a $3\times3$ kernel, padding 1 keeps the size.`,
  R`Vision models are built on it, and Whisper uses it at its input. You've also met it as a blur or sharpen filter in CSS and SVG.`, null, [
  () => { const x = rm(2, 2, 0, 6).map(r => r.map(Math.abs)), k = rm(2, 2, -2, 2), v = dotp(x.flat(), k.flat()); return N(R`Patch $${mat(x)}$, kernel $${mat(k)}$. What does the convolution output at this spot?`, v, [R`Multiply matching cells: $${x.flat().map((a, i) => a * k.flat()[i]).join(',\\ ')}$`, R`Add: ${v}`]); },
  () => { const n = pick([28, 32, 64, 224]), k = pick([3, 5, 7]), p = ri(0, 2), s = 1, o = n + 2 * p - k + 1; return N(R`Input is $${n}\times${n}$, kernel $${k}\times${k}$, padding ${p}, stride 1. How wide is the output?`, o, [R`$${n} + ${2 * p} - ${k} + 1$`, R`$= ${o}$`]); },
  () => { const n = pick([28, 32, 64, 224]), k = pick([3, 5]), p = (k - 1) / 2, o = Math.floor((n + 2 * p - k) / 2) + 1; return N(R`Input is $${n}\times${n}$, kernel $${k}\times${k}$, padding ${p}, stride <b>2</b>. How wide is the output?`, o, [R`$\lfloor\frac{${n} + ${2 * p} - ${k}}{2}\rfloor + 1 = \lfloor${(n + 2 * p - k) / 2}\rfloor + 1$`, R`$= ${o}$. Stride 2 halves the size`]); }]);

T('attn', 'Attention', ['soft', 'trans', 'cos'],
  R`Each token asks a question (query $q$), offers a label (key $k$) and carries content (value $v$). Compare your query with every key by dot product, turn the scores into weights with softmax, and take the weighted average of the values: @@\text{Attention} = \text{softmax}\!\left(\frac{QK^T}{\sqrt{d}}\right)V@@ Dividing by $\sqrt d$ keeps scores from growing with dimension, which would make softmax too sharp to learn from.<br>Dot product, transpose, matrix product, softmax. You know every piece.`,
  R`The softmax runs over the keys, so each token's weights sum to 1.`,
  R`This is the core of every transformer: GPT, Claude, Gemini and the rest.`, null, [
  () => { const q = rv(4, -2, 3), k = rv(4, -2, 3), s = dotp(q, k) / 2; return N(R`$q = ${tp(q)}$, $k = ${tp(k)}$, so $d = 4$. Find the scaled score $\frac{q\cdot k}{\sqrt d}$`, s, [R`$q\cdot k = ${dotp(q, k)}$`, R`$\sqrt4 = 2$, so $${s}$`]); },
  () => { const a = pick([[.5, .5], [.8, .2], [.1, .9], [.3, .7]]), u = rv(2, -5, 9), w = rv(2, -5, 9), z = u.map((x, i) => a[0] * x + a[1] * w[i]); return M(R`Attention weights are $${tp(a)}$ and the values are $v_1 = ${vec(u)}$, $v_2 = ${vec(w)}$. Find the output.`, z.map(x => [x]), [R`$${a[0]}${vec(u)} + ${a[1]}${vec(w)}$`, R`$= ${vec(z.map(x => +x.toFixed(2)))}$`], { tol: .011 }); },
  () => { const n = pick([10, 50, 100, 1000]); return N(R`A sequence has ${n} tokens and each one attends to all of them. How many scores are in $QK^T$?`, n * n, [R`One row per query, one column per key: $${n}\times${n}$`, R`$= ${n * n}$. Double the context and this grows four times`]); }]);

T('drop', 'Dropout', ['layer', 'binom'],
  R`During training, switch off a random share $p$ of neurons at each step. No neuron can lean on one particular partner, so the network spreads its knowledge around and overfits less.<br>With fewer active neurons the total signal drops. So the survivors are multiplied by $\frac{1}{1-p}$, which keeps the expected value the same.`,
  R`Turn it off when predicting. In PyTorch, that's what <code>model.eval()</code> does.`,
  R`Forgetting <code>model.eval()</code> is a classic reason for results that change on every run.`, null, [
  () => { const p = pick([.5, .2, .75, .6]), a = ri(1, 9) * 2; return N(R`With dropout $p = ${p}$, an active neuron outputs ${a}. What does it become after scaling?`, a / (1 - p), [R`$${a} \div (1 - ${p}) = ${a} \div ${n2(1 - p)}$`, R`$= ${n2(a / (1 - p))}$`]); },
  () => { const h = rv(4, -6, 6).map(x => x * 2), m = pick([[1, 0, 1, 0], [0, 1, 1, 0], [1, 0, 0, 1]]); return M(R`$h = ${vec(h)}$, the mask is $${tp(m)}$ and $p = 0.5$. Find the output with scaling.`, h.map((x, i) => [2 * x * m[i]]), ['Zero the dropped ones and double the rest', R`$${vec(h.map((x, i) => 2 * x * m[i]))}$`]); }]);

T('lnorm', 'Layer normalisation', ['layer', 'scale'],
  R`As signals pass through many layers they drift in size, and training becomes unstable. <b>Layer norm</b> fixes this at every layer. For each example, subtract the mean of its activations and divide by their standard deviation. Then let the network rescale with two learned numbers: @@y = \gamma\cdot\frac{x - \mu}{\sigma} + \beta@@`,
  R`Layer norm works across one example's features. Batch norm works across a batch, for each feature.`,
  R`Every transformer block has it. Many recent models use RMSNorm, which skips subtracting the mean.`, null, [
  () => { const m = ri(-3, 6), d = ri(1, 5), v = shuffle([1, 1, -1, -1]); return M(R`Apply layer norm (no $\gamma$ or $\beta$) to $${vec(v.map(x => m + d * x))}$`, v.map(x => [x]), [R`Mean ${m}, standard deviation ${d}`, R`$${vec(v)}$`]); },
  () => { const z = nz(-3, 3), g = ri(2, 5), b = nz(-4, 4); return N(R`A normalised value is ${z}. With $\gamma = ${g}$ and $\beta = ${b}$, what comes out?`, g * z + b, [R`$${g}\times${pn(z)} ${sg(b)} = ${g * z + b}$`]); }]);

T('resid', 'Residual connections', ['bp', 'vadd'],
  R`Instead of making each layer produce a whole new answer, let it produce a <b>correction</b> and add that to the input: @@y = x + F(x)@@ If a layer has nothing useful to add, it can output 0 and pass $x$ through.<br>The gradient benefits too. The slope is $1 + F'(x)$, and that 1 gives the signal a clear road back through hundreds of layers.`,
  R`$x$ and $F(x)$ must have the same shape to be added.`,
  R`This idea from ResNet is why very deep networks can be trained, and every transformer uses it.`, null, [
  () => { const x = rv(3, -5, 6), f = rv(3, -3, 3); return M(R`$x = ${vec(x)}$ and $F(x) = ${vec(f)}$. Find the block's output.`, x.map((v, i) => [v + f[i]]), ['Add the correction to the input', R`$${vec(x.map((v, i) => v + f[i]))}$`]); },
  () => { const f = pick([.1, .2, -.1, .5]); return N(R`Two residual blocks each have $F' = ${f}$. By what factor is the gradient multiplied on the way back through both?`, (1 + f) ** 2, [R`Each block: $1 ${sg(f)} = ${n2(1 + f)}$`, R`$${n2(1 + f)}^2 = ${n3((1 + f) ** 2)}$`], { tol: .001, show: n3((1 + f) ** 2) }); }]);

T('embed', 'Embeddings', ['params', 'matv'],
  R`A network can't read words, only numbers. So keep a table with one row per token and look the row up. The row is the token's <b>embedding</b>, a vector the model learns.<br>Picking row 5 is the same as multiplying by a vector that's 1 in position 5 and 0 elsewhere (a <b>one-hot</b> vector). Tokens used in similar ways end up with similar rows.`,
  R`The table's size is vocabulary × dimension. It can be a big share of a small model's parameters.`,
  R`It's the first layer of every language model, and its last layer is often the same table used in reverse.`, null, [
  () => { const E = rm(3, 2, -5, 6), i = ri(0, 2); return M(R`The embedding table is $E = ${mat(E)}$, with token ids 0, 1, 2 for the rows. What is the embedding of token ${i}?`, [E[i]], [R`Take row ${i + 1}, since ids start at 0`, R`$${mat([E[i]])}$`]); },
  () => { const v = pick([1000, 5000, 10000, 50000]), d = pick([64, 128, 256, 512]); return N(R`A vocabulary has ${v} tokens and embeddings have ${d} dimensions. How many parameters are in the table?`, v * d, [R`$${v}\times${d} = ${v * d}$`]); }]);

T('mha', 'Multi-head attention', ['attn', 'params'],
  R`One attention pattern can't follow grammar, names and rhyme all at once. So split the $d$-dimensional vectors into $h$ smaller <b>heads</b>, run attention in each separately, then join the results and mix them with one more matrix.<br>Each head works with $d/h$ dimensions, so the total cost stays about the same as one big head.`,
  R`$d$ must divide evenly by the number of heads.`,
  R`GPT-2 small uses $d = 768$ with 12 heads, so 64 dimensions each.`, null, [
  () => { const h = pick([4, 8, 12, 16]), k = pick([32, 64]); return N(R`A model has dimension ${h * k} and ${h} heads. How many dimensions does each head get?`, k, [R`$${h * k} \div ${h} = ${k}$`]); },
  () => { const d = pick([16, 32, 64, 128, 256]); return N(R`Attention uses four $d\times d$ matrices (for $Q$, $K$, $V$ and the output) without biases. How many parameters is that for $d = ${d}$?`, 4 * d * d, [R`$4\times${d}^2 = ${4 * d * d}$`]); },
  () => { const n = pick([10, 20, 100]), h = pick([2, 4, 8]); return N(R`A sequence of ${n} tokens goes through ${h} heads. How many attention scores are computed in total?`, n * n * h, [R`Each head: $${n}^2 = ${n * n}$`, R`$${n * n}\times${h} = ${n * n * h}$`]); }]);

T('mask', 'Causal masks', ['attn', 'ap'],
  R`A language model must not peek at the word it's trying to predict. So before the softmax, scores for later positions are set to $-\infty$. Since $e^{-\infty} = 0$, those tokens get exactly zero weight.<br>What's left is a lower triangle: token 1 sees itself, token 2 sees two tokens, token $n$ sees $n$.`,
  R`Mask the scores <b>before</b> softmax. Zeroing weights afterwards would leave rows that don't sum to 1.`,
  R`This mask is the main difference between GPT-style models and BERT-style ones.`, null, [
  () => { const n = ri(4, 12); return N(R`With a causal mask on ${n} tokens, how many query-key pairs stay visible?`, n * (n + 1) / 2, [R`$1 + 2 + \dots + ${n}$`, R`$\frac{${n}\times${n + 1}}{2} = ${n * (n + 1) / 2}$`]); },
  () => { const n = ri(5, 12), i = ri(2, n - 1); return N(R`In a sequence of ${n} tokens, how many can token number ${i} attend to?`, i, ['Itself and everything before it', `${i}`]); },
  () => { const a = ri(1, 4), b = ri(1, 4); return N(R`Token 2 of 3 has scores with $e^{\text{score}}$ equal to ${a}, ${b} and 9. With a causal mask, what weight does token 1 get?` + D2, a / (a + b), ['Token 3 is masked, so it counts as 0', R`$\frac{${a}}{${a} + ${b}} \approx ${n2(a / (a + b))}$`]); }]);

T('posenc', 'Position in transformers', ['attn', 'wave'],
  R`Attention compares tokens without knowing their order: "dog bites man" and "man bites dog" would look the same. So position has to be added.<br>The original recipe gives each position a set of sine and cosine values at different speeds. The newer one, <b>RoPE</b>, rotates each query and key by an angle proportional to its position. The score between two tokens then depends on how far apart they are.`,
  R`With rotations, only the <b>difference</b> in position matters, not where in the text you are.`,
  R`RoPE is used in Llama and many other open models.`, null, [
  () => { const a = pick([10, 15, 20, 30]), p = ri(2, 9); return N(R`RoPE turns a pair of dimensions by $${a}^\circ$ per position. How many degrees is the turn at position ${p}?`, a * p, [R`$${a}\times${p} = ${a * p}$`]); },
  () => { const a = pick([10, 15, 20, 30]), p = ri(4, 9), q = ri(1, 3); return N(R`Two tokens sit at positions ${p} and ${q}, with $${a}^\circ$ of turn per position. What angle between them comes from position alone?`, a * (p - q), [R`They are ${p - q} apart`, R`$${a}\times${p - q} = ${a * (p - q)}$`]); },
  () => M(R`Position 0 is encoded as $(\sin 0, \cos 0)$. What are the two values?`, [[0], [1]], [R`$\sin 0 = 0$, $\cos 0 = 1$`])]);

T('temp', 'Temperature and sampling', ['soft'],
  R`To choose the next token, divide the logits by a <b>temperature</b> $T$ before softmax: @@p_i \propto e^{z_i / T}@@ $T < 1$ stretches the gaps, so the favourite wins more often. $T > 1$ shrinks them, so unlikely tokens get a chance. As $T$ approaches 0 it always picks the top token.<br><b>Top-k</b> keeps only the $k$ likeliest tokens and rescales them to sum to 1.`,
  R`Temperature never changes the ranking of tokens, only how far apart they are.`,
  R`This is the <code>temperature</code> setting you pass to an LLM API.`, null, [
  () => { const t = pick([.5, 2, .25]), z = rv(3, -4, 6).map(x => x * 2); return M(R`Logits $${vec(z)}$ with $T = ${t}$. What goes into the softmax?`, z.map(x => [x / t]), [R`Divide each by ${t}`, R`$${vec(z.map(x => x / t))}$`]); },
  () => { const p = pick([[.5, .3, .1, .1], [.4, .4, .1, .1], [.6, .2, .1, .1], [.5, .25, .15, .1]]), s = p[0] + p[1]; return N(R`Token probabilities are $${tp(p)}$. With top-2 sampling, what does the first token's probability become?` + D2, p[0] / s, [R`Keep $${p[0]}$ and $${p[1]}$, total ${n2(s)}`, R`$\frac{${p[0]}}{${n2(s)}} \approx ${n2(p[0] / s)}$`]); },
  () => C('You want an LLM to give more predictable answers. What should you do with the temperature?', ['Lower it', 'Raise it', 'It makes no difference'], ['A lower temperature widens the gaps between tokens', 'The favourite then wins more often'])]);
  },
);
