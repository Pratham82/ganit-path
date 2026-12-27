import { defineModule } from '../define';
import { ri, nz, pick, shuffle, R, n2, pn, sg, mat, vec, D2, N, M, C, dotp, rv, tp, terms, plot } from '../lib';

export const vectors = defineModule(
  {
    id: 'vec',
    slug: 'vectors',
    track: 'ml',
    name: 'Vectors',
    level: 'Start of linear algebra',
    about: 'Lists of numbers as arrows, and how to compare them.',
    anchors: ['dot', 'cos', 'proj'],
  },
  (T) => {
T('vec', 'What a vector is', ['neg'],
  R`A vector is a list of numbers that belong together. $\begin{bmatrix}3\\2\end{bmatrix}$ can be read as an arrow, 3 across and 2 up, or as data about one thing, say a flat with 3 rooms and 2 baths.<br>Both pictures are the same object. The arrow gives you intuition, the list is what you compute with. The number of entries is the <b>dimension</b>.`,
  R`Order matters. $(3, 2)$ and $(2, 3)$ are different vectors.`,
  R`A word becomes a vector of hundreds of numbers (an embedding). An image is a vector of pixel values.`,
  () => plot({ x: [-1, 5], y: [-1, 4], v: [[0, 0, 3, 2, 'k1', '(3, 2)']], alt: 'Arrow from the origin to (3, 2)' }), [
  () => { const v = rv(ri(3, 6)); const i = ri(1, v.length); return N(R`$v = ${tp(v)}$. What is $v_{${i}}$? (Counting starts at 1.)`, v[i - 1], [R`Entry number ${i} in the list is ${v[i - 1]}`]); },
  () => { const x = nz(-3, 3), y = nz(-3, 3); return M(R`Write the arrow as a vector.`, [[x], [y]], [R`Across: ${x}. Up: ${y}`, R`$${vec([x, y])}$`], { fig: plot({ x: [-4, 4], y: [-4, 4], eq: 1, v: [[0, 0, x, y]] }) }); },
  () => { const a = [ri(-4, 4), ri(-4, 4)], d = rv(2, -5, 5); return M(R`An arrow goes from point $${tp(a)}$ to point $${tp([a[0] + d[0], a[1] + d[1]])}$. Write it as a vector.`, d.map(x => [x]), [R`End minus start, entry by entry`, R`$${a[0] + d[0]} - ${pn(a[0])} = ${d[0]}$ and $${a[1] + d[1]} - ${pn(a[1])} = ${d[1]}$`]); }]);

T('vadd', 'Adding and scaling vectors', ['vec'],
  R`<b>Add</b> entry by entry. As arrows, walk along the first and then along the second.<br><b>Scale</b> by multiplying every entry by the same number. $2v$ points the same way and is twice as long. $-v$ points backwards.<br>Combining both, like $2u + 3v$, is a <b>linear combination</b>. Most of linear algebra is asking what you can reach this way.`,
  R`You can only add vectors with the same number of entries.`,
  R`One step of training is $w - \eta g$: scale the gradient vector and subtract it from the weights.`,
  () => plot({ x: [-1, 6], y: [-1, 5], v: [[0, 0, 3, 1, 'k1', 'u'], [3, 1, 4, 4, 'k2', 'v'], [0, 0, 4, 4, 'k3', 'u + v']], alt: 'Vector addition tip to tail' }), [
  () => { const a = rv(2, -9, 9), b = rv(2, -9, 9); return M(R`$${vec(a)} + ${vec(b)}$`, [[a[0] + b[0]], [a[1] + b[1]]], [R`Top: $${a[0]} ${sg(b[0])} = ${a[0] + b[0]}$`, R`Bottom: $${a[1]} ${sg(b[1])} = ${a[1] + b[1]}$`]); },
  () => { const a = rv(3), k = nz(-4, 5); return M(R`$${k}${vec(a)}$`, a.map(x => [k * x]), [R`Multiply every entry by ${k}`, R`$${vec(a.map(x => k * x))}$`]); },
  () => { const a = rv(2), b = rv(2), p = ri(2, 4), q = ri(2, 4), r = a.map((x, i) => p * x - q * b[i]); return M(R`$${p}${vec(a)} - ${q}${vec(b)}$`, r.map(x => [x]), [R`Scale: $${vec(a.map(x => p * x))} - ${vec(b.map(x => q * x))}$`, R`Subtract: $${vec(r)}$`]); }]);

T('norm', 'Length of a vector', ['vadd', 'dist'],
  R`The length, or <b>norm</b>, is Pythagoras on the entries: @@\|v\| = \sqrt{v_1^2 + v_2^2 + \dots + v_n^2}@@ It works in any dimension.<br>Divide a vector by its own length and you get a <b>unit vector</b>: same direction, length 1. This is called normalising. It keeps the direction and throws away the size.`,
  R`Minus signs disappear when you square, so a length is never negative.`,
  R`Gradient clipping rescales a gradient whose norm is too large. Embeddings are often normalised before they are compared.`, null, [
  () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]), s = pick([1, -1]), t = pick([1, -1]); return N(R`Find $\|v\|$ for $v = ${vec([a * s, b * t])}$`, c, [R`$${a * a} + ${b * b} = ${c * c}$`, R`$\sqrt{${c * c}} = ${c}$`]); },
  () => { const v = shuffle(pick([[1, 2, 2], [2, 3, 6], [1, 4, 8], [2, 4, 4], [4, 4, 7], [2, 6, 9]])).map(x => x * pick([1, -1])), c = Math.sqrt(dotp(v, v)); return N(R`Find $\|v\|$ for $v = ${tp(v)}$`, c, [R`Squares: $${v.map(x => x * x).join(' + ')} = ${c * c}$`, R`$\sqrt{${c * c}} = ${c}$`]); },
  () => { const [a, b, c] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]]), t = pick([1, -1]); return M(R`Normalise $v = ${vec([a, b * t])}$ (make its length 1). Decimals or fractions.`, [[a / c], [b * t / c]], [R`Length: ${c}`, R`Divide each entry by ${c}: $(${n2(a / c)}, ${n2(b * t / c)})$`]); }]);

T('dot', 'The dot product', ['norm', 'sigma'],
  R`Multiply matching entries and add. Two vectors go in, <b>one number</b> comes out: @@a \cdot b = a_1b_1 + a_2b_2 + \dots + a_nb_n@@ The number measures agreement. Pointing the same way gives a positive result, opposite ways a negative one, and at right angles it's exactly 0.`,
  R`The result is a number, not a vector. If you got a list, you forgot to add.`,
  R`A neuron is a dot product of weights and inputs. Attention scores are dot products too. This is the most-run operation in deep learning.`,
  () => plot({ x: [-3, 5], y: [-1, 5], v: [[0, 0, 4, 1, 'k1', 'a'], [0, 0, 2, 3, 'k2', 'b: positive'], [0, 0, -1, 4, 'k3', 'c: zero']], alt: 'Vectors with positive and zero dot product' }), [
  () => { const a = rv(2), b = rv(2); return N(R`$${vec(a)} \cdot ${vec(b)}$`, dotp(a, b), [R`$${terms(a, b)}$`, R`$= ${a[0] * b[0]} ${sg(a[1] * b[1])} = ${dotp(a, b)}$`]); },
  () => { const a = rv(4, -4, 4), b = rv(4, -4, 4); return N(R`$${tp(a)} \cdot ${tp(b)}$`, dotp(a, b), [R`Products: $${a.map((x, i) => x * b[i]).join(',\\ ')}$`, R`Sum: ${dotp(a, b)}`]); },
  () => { const a = ri(1, 5), b = nz(-5, 5), k = nz(-3, 3); return N(R`For which $t$ are $(${a}, ${b})$ and $(${k * b}, t)$ at right angles?`, -k * a, [R`Right angles means the dot product is 0: $${a}\cdot${pn(k * b)} ${b < 0 ? '-' : '+'} ${Math.abs(b)}t = 0$`, R`$t = ${-k * a}$`]); }]);

T('cos', 'Cosine similarity', ['dot', 'soh'],
  R`A dot product grows when vectors get longer, even if the direction stays the same. Divide out the lengths and only direction is left: @@\cos\theta = \frac{a\cdot b}{\|a\|\,\|b\|}@@ The result runs from $1$ (same direction) through $0$ (unrelated) to $-1$ (opposite).`,
  R`Divide by both lengths, not just one.`,
  R`Semantic search, RAG retrieval and recommendations rank items by this number. If you've used a vector database, you've used it.`, null, [
  () => { const [p, q, r] = pick([[3, 4, 5], [4, 3, 5]]), [s, t, u] = pick([[6, 8, 10], [5, 12, 13], [8, 6, 10], [12, 5, 13]]), d = p * s + q * t; return N(R`$a\cdot b = ${d}$, $\|a\| = ${r}$ and $\|b\| = ${u}$. Find the cosine similarity.` + D2, d / (r * u), [R`$\frac{${d}}{${r}\times${u}} = \frac{${d}}{${r * u}}$`, R`$\approx ${n2(d / (r * u))}$`]); },
  () => { const a = pick([[3, 4], [4, 3], [6, 8]]), b = pick([[4, -3], [3, 4], [-3, 4], [5, 12], [8, 6]]), d = dotp(a, b), p = Math.hypot(...a), q = Math.hypot(...b); return N(R`Find the cosine similarity of $${tp(a)}$ and $${tp(b)}$.` + D2, d / p / q, [R`Dot product: ${d}`, R`Lengths: ${p} and ${q}`, R`$\frac{${d}}{${p * q}} \approx ${n2(d / p / q)}$`]); },
  () => { const a = rv(2, 1, 5), k = ri(2, 6), s = pick([1, -1]); return N(R`What is the cosine similarity of $${tp(a)}$ and $${tp(a.map(x => x * k * s))}$?`, s, [R`The second is ${k * s} times the first`, s > 0 ? 'Same direction, so 1' : 'Opposite direction, so −1']); }]);

T('proj', 'Projection', ['cos'],
  R`Shine a light straight down onto the line through $b$. The shadow of $a$ is its <b>projection</b>, the part of $a$ that lies along $b$: @@\text{proj}_b\,a = \frac{a\cdot b}{b\cdot b}\,b@@ The fraction is a plain number telling you how many copies of $b$ the shadow is. What's left, $a - \text{proj}_b\,a$, is at right angles to $b$.`,
  R`Divide by $b\cdot b$, the length <b>squared</b>, not by the length.`,
  R`Linear regression projects your data onto what the model can express. PCA projects onto the most useful directions.`,
  () => plot({ x: [-1, 6], y: [-1, 5], v: [[0, 0, 5, 0, 'k1', 'b'], [0, 0, 3, 4, 'k2', 'a'], [0, 0, 3, 0, 'k3']], f: [], t: [[1, -.6, 'shadow of a']], poly: [[[3, 0], [3, 4], [3.03, 4], [3.03, 0]]], alt: 'Projection of a onto b' }), [
  () => { const a = rv(2), k = pick([1, 2, 3]); return M(R`Project $${vec(a)}$ onto $${vec([k, 0])}$`, [[a[0]], [0]], [R`$b$ lies along the $x$-axis, so keep only the across part`, R`$${vec([a[0], 0])}$`]); },
  () => { const b = pick([[1, 1], [1, -1], [1, 2], [2, 1], [2, -1]]), bb = dotp(b, b), k = nz(-3, 3), p = [-b[1], b[0]], m = nz(-2, 2), a = b.map((x, i) => k * x + m * p[i]); return N(R`$a = ${tp(a)}$, $b = ${tp(b)}$. How many copies of $b$ is the projection of $a$ onto $b$? Find $\frac{a\cdot b}{b\cdot b}$`, k, [R`$a\cdot b = ${dotp(a, b)}$ and $b\cdot b = ${bb}$`, R`$${dotp(a, b)} \div ${bb} = ${k}$`]); },
  () => { const b = pick([[1, 1], [1, -1], [1, 2], [2, 1]]), k = nz(-3, 3), p = [-b[1], b[0]], m = nz(-2, 2), a = b.map((x, i) => k * x + m * p[i]); return M(R`Project $a = ${vec(a)}$ onto $b = ${vec(b)}$`, b.map(x => [k * x]), [R`$\frac{a\cdot b}{b\cdot b} = \frac{${dotp(a, b)}}{${dotp(b, b)}} = ${k}$`, R`$${k}\,b = ${vec(b.map(x => k * x))}$`]); }]);

T('l1l2', 'Different ways to measure size', ['norm', 'abs'],
  R`Straight-line length is one choice of many. <b>L2</b> is the crow's flight, $\sqrt{\sum v_i^2}$. <b>L1</b> is the taxi's route along streets, $\sum |v_i|$. <b>L∞</b> takes just the largest entry, $\max|v_i|$.<br>For $(3, -4)$ these give 5, 7 and 4.`,
  R`L1 is never smaller than L2, and L2 is never smaller than L∞.`,
  R`L1 penalties push weights to exactly 0, while L2 penalties only shrink them.`, null, [
  () => { const v = rv(ri(3, 4), -8, 8), s = v.reduce((a, b) => a + Math.abs(b), 0); return N(R`Find the L1 norm of $${tp(v)}$`, s, [R`$${v.map(x => Math.abs(x)).join(' + ')}$`, R`$= ${s}$`]); },
  () => { const v = rv(4, -9, 9), s = Math.max(...v.map(Math.abs)); return N(R`Find $\|v\|_\infty$ for $v = ${tp(v)}$`, s, [R`Sizes: $${v.map(x => Math.abs(x)).join(',\\ ')}$`, R`Largest: ${s}`]); },
  () => { const a = rv(2, -6, 6), b = rv(2, -6, 6), s = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); return N(R`Find the L1 (taxi) distance between $${tp(a)}$ and $${tp(b)}$`, s, [R`Gaps: ${Math.abs(a[0] - b[0])} and ${Math.abs(a[1] - b[1])}`, R`Total: ${s}`]); }]);

T('hyper', 'Lines and planes that split space', ['cos', 'line'],
  R`$w \cdot x + b = 0$ describes a flat boundary: a line in 2D, a plane in 3D, a <b>hyperplane</b> beyond that. The vector $w$ sticks straight out of it. Points on $w$'s side give a positive value, points on the other side a negative one.<br>The distance from a point to the boundary is @@\frac{|w\cdot x + b|}{\|w\|}@@`,
  R`$w$ is at right angles to the boundary, not along it.`,
  R`Every linear classifier is one of these boundaries, and a support vector machine picks the one with the widest gap.`,
  () => plot({ x: [-1, 6], y: [-1, 5], f: [[x => 4 - x]], v: [[2, 2, 3.2, 3.2, 'k2', 'w']], t: [[3.7, 4.2, 'positive side'], [.2, .6, 'negative side']], alt: 'A line with its normal vector' }), [
  () => { const w = rv(2, -4, 4), b = nz(-6, 6), x = rv(2, -4, 4), v = dotp(w, x) + b; return C(R`On which side of $w\cdot x + b = 0$ is $x = ${tp(x)}$, with $w = ${tp(w)}$ and $b = ${b}$?`, v > 0 ? ['Positive side', 'Negative side', 'On the boundary'] : v < 0 ? ['Negative side', 'Positive side', 'On the boundary'] : ['On the boundary', 'Positive side', 'Negative side'], [R`$${dotp(w, x)} ${sg(b)} = ${v}$`, v > 0 ? 'Positive' : v < 0 ? 'Negative' : 'Zero, so it lies on the boundary']); },
  () => { const [p, q, r] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13]]), x = rv(2, -4, 5), b = nz(-9, 9), v = p * x[0] + q * x[1] + b; return N(R`How far is $${tp(x)}$ from the line $${p}x + ${q}y ${sg(b)} = 0$?` + D2, Math.abs(v) / r, [R`Value: $${p * x[0]} ${sg(q * x[1])} ${sg(b)} = ${v}$`, R`$\|w\| = ${r}$, so $\frac{${Math.abs(v)}}{${r}} \approx ${n2(Math.abs(v) / r)}$`]); }]);

T('ortho', 'Orthonormal directions', ['proj'],
  R`A set of vectors is <b>orthonormal</b> when each has length 1 and every pair is at right angles, like $(1,0)$ and $(0,1)$ or any rotation of them.<br>They make life easy. To find how much of $v$ lies along $q$, you only need $v \cdot q$, with nothing to divide. A matrix with orthonormal columns satisfies $Q^TQ = I$, so its inverse is just its transpose.`,
  R`Right angles alone isn't enough. $(2,0)$ and $(0,3)$ are orthogonal, but not orthonormal.`,
  R`Orthogonal weight initialisation keeps signals the same size through deep networks.`, null, [
  () => { const [p, q] = pick([[.6, .8], [.8, .6]]), k = nz(-3, 4), m = nz(-3, 4), v = [k * p - m * q, k * q + m * p]; return N(R`$q_1 = ${tp([p, q])}$ has length 1. How much of $v = ${tp(v.map(x => +x.toFixed(2)))}$ lies along it? Find $v\cdot q_1$`, k, [R`$${terms(v.map(x => +x.toFixed(2)), [p, q])}$`, R`$= ${k}$`]); },
  () => { const s = pick([0, 1, 2]), [a, b] = [[[.6, .8], [-.8, .6]], [[1, 1], [1, -1]], [[1, 0], [.6, .8]]][s]; return C(R`Are $${tp(a)}$ and $${tp(b)}$ orthonormal?`, [['Yes', 'No, the lengths are not 1', 'No, not at right angles'], ['No, the lengths are not 1', 'Yes', 'No, not at right angles'], ['No, not at right angles', 'Yes', 'No, the lengths are not 1']][s], [R`Dot product: $${n2(dotp(a, b))}$. Squared lengths: ${n2(dotp(a, a))} and ${n2(dotp(b, b))}`, ['Both conditions hold', 'Right angles, but the lengths are wrong', 'The lengths are fine, but the dot product is not 0'][s]]); },
  () => { const Q = pick([[[.6, -.8], [.8, .6]], [[0, -1], [1, 0]], [[.8, .6], [-.6, .8]]]); return M(R`$Q = ${mat(Q)}$ has orthonormal columns. Write $Q^{-1}$.`, [[Q[0][0], Q[1][0]], [Q[0][1], Q[1][1]]], ['For orthonormal columns the inverse is the transpose', R`$${mat([[Q[0][0], Q[1][0]], [Q[0][1], Q[1][1]]])}$`]); }]);
  },
);
