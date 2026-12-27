/* The Math for ML & DL track. Same T(...) format as core.js */
const dotp = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const mm = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
const rv = (n, a = -5, b = 5) => Array.from({ length: n }, () => nz(a, b));
const rm = (r, c, a = -4, b = 5) => Array.from({ length: r }, () => rv(c, a, b));
const tp = v => `(${v.map(n3).join(', ')})`;
const terms = (a, b) => a.map((x, i) => `${pn(x)}\\cdot${pn(b[i])}`).join(' + ');
const sig = z => 1 / (1 + Math.exp(-z));

/* ============ VECTORS ============ */
SEC('ml', 'vec', 'Vectors', 'Start of linear algebra', ['dot', 'cos', 'proj']);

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

/* ============ MATRICES ============ */
SEC('ml', 'mat', 'Matrices', 'Linear algebra', ['mul', 'det', 'sys']);

T('shape', 'Matrices and their shapes', ['vadd'],
  R`A matrix is a grid of numbers. Its shape is always <b>rows × columns</b>, so $\begin{bmatrix}1&2&3\\4&5&6\end{bmatrix}$ is $2\times3$. Entry $A_{ij}$ sits in row $i$, column $j$.<br>Think of a spreadsheet: each row is one example, each column one feature. Adding and scaling work entry by entry, just like vectors.`,
  R`Rows first, then columns. $A_{12}$ is row 1, column 2.`,
  R`Shape mismatches are the most common bug in PyTorch code. Reading shapes fluently saves hours.`, null, [
  () => { const r = ri(1, 4); let c; do c = ri(1, 4); while (c === r); return C(R`What is the shape of $${mat(rm(r, c))}$?`, [R`$${r} \times ${c}$`, R`$${c} \times ${r}$`, R`$${r + 1} \times ${c}$`, R`$${r} \times ${c + 1}$`], [R`${r} row${r > 1 ? 's' : ''}, ${c} column${c > 1 ? 's' : ''}`, R`$${r} \times ${c}$`]); },
  () => { const A = rm(3, 3, -9, 9), i = ri(1, 3), j = ri(1, 3); return N(R`$A = ${mat(A)}$. What is $A_{${i}${j}}$?`, A[i - 1][j - 1], [R`Row ${i}, column ${j}`, R`$${A[i - 1][j - 1]}$`]); },
  () => { const A = rm(2, 2), B = rm(2, 2), k = ri(2, 3), Z = A.map((r, i) => r.map((x, j) => k * x + B[i][j])); return M(R`$${k}${mat(A)} + ${mat(B)}$`, Z, [R`Scale first: $${mat(A.map(r => r.map(x => k * x)))}$`, R`Add entry by entry: $${mat(Z)}$`]); }]);

T('matv', 'Matrix times vector', ['shape', 'dot'],
  R`Each row of the matrix does a dot product with the vector. One row gives one output number: @@\begin{bmatrix}1&2\\3&4\end{bmatrix}\begin{bmatrix}5\\6\end{bmatrix} = \begin{bmatrix}1\cdot5+2\cdot6\\3\cdot5+4\cdot6\end{bmatrix} = \begin{bmatrix}17\\39\end{bmatrix}@@ A second view: the answer is a mix of the matrix's <b>columns</b>, 5 of the first plus 6 of the second.`,
  R`The number of columns must equal the length of the vector. The number of rows decides how long the answer is.`,
  R`A layer of a network is $Wx + b$. That's this operation plus a shift.`, null, [
  () => { const A = rm(2, 2), x = rv(2); const y = A.map(r => dotp(r, x)); return M(R`$${mat(A)}${vec(x)}$`, y.map(v => [v]), [R`Row 1: $${terms(A[0], x)} = ${y[0]}$`, R`Row 2: $${terms(A[1], x)} = ${y[1]}$`]); },
  () => { const A = rm(2, 3, -3, 4), x = rv(3, -3, 4); const y = A.map(r => dotp(r, x)); return M(R`$${mat(A)}${vec(x)}$`, y.map(v => [v]), [R`Row 1: $${terms(A[0], x)} = ${y[0]}$`, R`Row 2: $${terms(A[1], x)} = ${y[1]}$`]); },
  () => { const r = ri(2, 9), c = ri(2, 9); return N(R`$A$ has shape $${r}\times${c}$ and $x$ has ${c} entries. How many entries does $Ax$ have?`, r, [R`One output per row`, R`${r} rows, so ${r} entries`]); }]);

T('mul', 'Matrix times matrix', ['matv'],
  R`To find $AB$, treat $B$ as a set of columns and multiply $A$ by each one. Entry $(i,j)$ of the answer is <b>row $i$ of $A$ dot column $j$ of $B$</b>.<br>Shapes: $(m\times \underline{n})(\underline{n}\times p) = m\times p$. The inner numbers must match and then disappear.`,
  R`Order matters. $AB$ and $BA$ are usually different, and one of them may not even exist.`,
  R`Processing a whole batch at once is one matrix product. GPUs exist to do this fast.`, null, [
  () => { const m = ri(1, 6), n = ri(2, 6), p = ri(1, 6); const o = [R`$${m}\times${p}$`, R`$${n}\times${n}$`, R`$${p}\times${m}$`, R`Not possible`]; return C(R`$A$ is $${m}\times${n}$ and $B$ is $${n}\times${p}$. What shape is $AB$?`, o, [R`Inner numbers match (${n} and ${n})`, R`The outer ones remain: $${m}\times${p}$`]); },
  () => { const A = rm(2, 2, -3, 4), B = rm(2, 2, -3, 4), Z = mm(A, B), i = ri(0, 1), j = ri(0, 1), col = B.map(r => r[j]); return N(R`$A = ${mat(A)}$, $B = ${mat(B)}$. Find the entry in row ${i + 1}, column ${j + 1} of $AB$.`, Z[i][j], [R`Row ${i + 1} of $A$: $${tp(A[i])}$. Column ${j + 1} of $B$: $${tp(col)}$`, R`$${terms(A[i], col)} = ${Z[i][j]}$`]); },
  () => { const A = rm(2, 2, -3, 4), B = rm(2, 2, -3, 4), Z = mm(A, B); return M(R`$${mat(A)}${mat(B)}$`, Z, [R`Top row: $${terms(A[0], B.map(r => r[0]))} = ${Z[0][0]}$ and $${terms(A[0], B.map(r => r[1]))} = ${Z[0][1]}$`, R`Bottom row: $${terms(A[1], B.map(r => r[0]))} = ${Z[1][0]}$ and $${terms(A[1], B.map(r => r[1]))} = ${Z[1][1]}$`, R`$${mat(Z)}$`]); }]);

T('trans', 'Transpose', ['mul'],
  R`The transpose $A^T$ flips a matrix over its diagonal, so rows become columns. A $2\times3$ becomes $3\times2$.<br>It lets you write a dot product as matrix multiplication: $a\cdot b = a^Tb$. One rule to remember: $(AB)^T = B^TA^T$. The order reverses, and the shapes force it to.`,
  R`$(AB)^T$ is not $A^TB^T$.`,
  R`Attention is written $QK^T$. The transpose lines up every query with every key.`, null, [
  () => { const A = rm(2, 2, -9, 9), Z = A[0].map((_, j) => A.map(r => r[j])); return M(R`Find $A^T$ for $A = ${mat(A)}$`, Z, [R`Row 1 of $A$ becomes column 1`, R`$${mat(Z)}$`]); },
  () => { const A = rm(2, 3, -9, 9), Z = A[0].map((_, j) => A.map(r => r[j])); return M(R`Find $A^T$ for $A = ${mat(A)}$`, Z, [R`$2\times3$ becomes $3\times2$`, R`$${mat(Z)}$`]); },
  () => { const n = ri(4, 20), d = pick([8, 16, 32, 64]); return C(R`$Q$ and $K$ are both $${n}\times${d}$. What is the shape of $QK^T$?`, [R`$${n}\times${n}$`, R`$${d}\times${d}$`, R`$${n}\times${d}$`, `Not possible`], [R`$K^T$ is $${d}\times${n}$`, R`$(${n}\times${d})(${d}\times${n}) = ${n}\times${n}$`]); }]);

T('det', 'Determinant', ['mul'],
  R`For a $2\times2$ matrix, @@\det\begin{bmatrix}a&b\\c&d\end{bmatrix} = ad - bc@@ It says how much the matrix stretches <b>area</b>. A determinant of 6 turns a square of area 1 into a shape of area 6. Negative means the plane also got flipped over.<br>Zero means everything was squashed onto a line. Information is lost, and it can't be undone.`,
  R`It's $ad - bc$. Watch the double minus when $b$ or $c$ is negative.`,
  R`A zero determinant means two features carry the same information, which breaks the exact solution of linear regression.`,
  () => plot({ x: [-1, 6], y: [-1, 5], poly: [[[0, 0], [3, 1], [4, 4], [1, 3]]], v: [[0, 0, 3, 1, 'k1', '(3, 1)'], [0, 0, 1, 3, 'k2', '(1, 3)']], t: [[1.6, 1.8, 'area 8']], alt: 'Parallelogram with area 8' }), [
  () => { const A = rm(2, 2, 1, 7), d = A[0][0] * A[1][1] - A[0][1] * A[1][0]; return N(R`Find $\det ${mat(A)}$`, d, [R`$${A[0][0]}\cdot${A[1][1]} - ${A[0][1]}\cdot${A[1][0]}$`, R`$= ${A[0][0] * A[1][1]} - ${A[0][1] * A[1][0]} = ${d}$`]); },
  () => { const A = rm(2, 2, -6, 6), p = A[0][0] * A[1][1], q = A[0][1] * A[1][0]; return N(R`Find $\det ${mat(A)}$`, p - q, [R`$ad = ${p}$, $bc = ${q}$`, R`$${p} - ${pn(q)} = ${p - q}$`]); },
  () => { const a = ri(1, 4), b = nz(-4, 4), k = nz(-3, 3); return N(R`For which $t$ does $\begin{bmatrix}${a}&${b}\\${a * k}&t\end{bmatrix}$ have determinant 0?`, b * k, [R`$${a}t - ${pn(b)}\cdot${pn(a * k)} = 0$`, R`$t = ${b * k}$. Row 2 is then ${k} times row 1`]); }]);

T('inv2', 'Inverse matrix', ['det'],
  R`The <b>identity</b> $I = \begin{bmatrix}1&0\\0&1\end{bmatrix}$ does nothing: $Ix = x$. The inverse $A^{-1}$ undoes $A$, so $A^{-1}A = I$. For $2\times2$: @@\begin{bmatrix}a&b\\c&d\end{bmatrix}^{-1} = \frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}@@ Swap the diagonal, negate the other two, divide by the determinant.`,
  R`No inverse exists when the determinant is 0. You can't un-squash a line.`,
  R`The exact solution of linear regression is $(X^TX)^{-1}X^Ty$.`, null, [
  () => { const p = pick([[2, 1, 1, 1], [3, 2, 1, 1], [1, 2, 1, 3], [2, 3, 1, 2], [5, 2, 2, 1], [3, 1, 2, 1], [4, 3, 1, 1], [1, 1, 3, 4]]), [a, b, c, d] = p, D = a * d - b * c, Z = [[d / D, -b / D], [-c / D, a / D]]; return M(R`Find the inverse of $${mat([[a, b], [c, d]])}$`, Z, [R`Determinant: $${a * d} - ${b * c} = ${D}$`, R`Swap the diagonal, negate the others: $${mat(Z)}$`]); },
  () => { const s = rnd() < .5, a = ri(1, 4), b = ri(1, 4), k = ri(2, 4), A = s ? [[a, b], [a * k, b * k]] : [[a, b], [a * k, b * k + 1]]; const D = A[0][0] * A[1][1] - A[0][1] * A[1][0]; return C(R`Does $${mat(A)}$ have an inverse?`, [D ? 'Yes' : 'No', D ? 'No' : 'Yes'], [R`Determinant: $${A[0][0] * A[1][1]} - ${A[0][1] * A[1][0]} = ${D}$`, D ? 'Not 0, so the inverse exists' : 'It is 0, so there is no inverse']); },
  () => { const a = pick([1, 2, 4, 5]), d = pick([2, 4, 5, 10]); return M(R`Find the inverse of $${mat([[a, 0], [0, d]])}$`, [[1 / a, 0], [0, 1 / d]], [R`This scales $x$ by ${a} and $y$ by ${d}`, R`Undo each one: divide by ${a} and by ${d}`, R`$${mat([[1 / a, 0], [0, 1 / d]])}$`]); }]);

T('sys', 'Systems as matrices', ['inv2', 'sim'],
  R`Two equations fit in one matrix equation: @@\begin{matrix}2x + y = 5\\x + 3y = 10\end{matrix}\ \Longleftrightarrow\ \begin{bmatrix}2&1\\1&3\end{bmatrix}\begin{bmatrix}x\\y\end{bmatrix} = \begin{bmatrix}5\\10\end{bmatrix}@@ Now $Ax = b$ looks like $3x = 6$, and you solve it the same way: $x = A^{-1}b$. For bigger systems, use row operations. Add multiples of one row to another until unknowns drop out.`,
  R`Multiply by $A^{-1}$ on the <b>left</b>: $A^{-1}b$, not $bA^{-1}$.`,
  R`Fitting a linear model exactly means solving one of these with thousands of unknowns.`, null, [
  () => { const A = rm(2, 2), b = rv(2); const e = r => `${poly([r[0], 0])} ${r[1] < 0 ? '-' : '+'} ${poly([Math.abs(r[1]), 0], 'y')}`; return M(R`Write the matrix $A$ for the system &nbsp;$${e(A[0])} = ${b[0]}$, &nbsp;$${e(A[1])} = ${b[1]}$`, A, [R`Each row holds one equation's coefficients`, R`$${mat(A)}$`]); },
  () => { const [a, b, c, d] = pick([[2, 1, 1, 1], [3, 2, 1, 1], [2, 3, 1, 2], [3, 1, 2, 1], [1, 2, 1, 3]]), v = rv(2, -5, 5), r = [a * v[0] + b * v[1], c * v[0] + d * v[1]]; return M(R`Solve $${mat([[a, b], [c, d]])}\begin{bmatrix}x\\y\end{bmatrix} = ${vec(r)}$`, v.map(x => [x]), [R`Determinant is ${a * d - b * c}, so $A^{-1} = ${mat([[d, -b], [-c, a]])}$`, R`$A^{-1}b = ${vec(v)}$`], { rows: ['x', 'y'] }); },
  () => { const a = ri(1, 3), b = nz(-4, 4), k = ri(2, 4), s = ri(1, 9), t = pick([0, nz(-5, 5)]); return C(R`How many solutions does &nbsp;$${poly([a, 0])} ${b < 0 ? '-' : '+'} ${poly([Math.abs(b), 0], 'y')} = ${s}$, &nbsp;$${a * k}x ${sg(b * k)}y = ${s * k + t}$ have?`, [t ? 'None' : 'Infinitely many', t ? 'Infinitely many' : 'None', 'Exactly one'], [R`The left side of the second is ${k} times the first`, t ? R`But $${s} \times ${k} = ${s * k}$, not ${s * k + t}. The lines are parallel, so none` : R`The right side is too ($${s}\times${k} = ${s * k}$). It's the same line twice, so infinitely many`]); }]);

/* ============ LA IDEAS ============ */
SEC('ml', 'lin', 'Linear algebra ideas', 'The hard part, slowly', ['lint', 'rank', 'eval']);

T('lint', 'Matrices move space', ['matv', 'unit'],
  R`A matrix is a function: a vector goes in, a vector comes out. To see what it does, watch two arrows, $\begin{bmatrix}1\\0\end{bmatrix}$ and $\begin{bmatrix}0\\1\end{bmatrix}$. <b>The columns of the matrix are where those two land.</b> Everything else follows, because every vector is a mix of those two.<br>So you can read a matrix by looking at it: $\begin{bmatrix}2&0\\0&1\end{bmatrix}$ stretches sideways by 2.`,
  R`In $AB$, $B$ acts first. Read it right to left, like $f(g(x))$.`,
  R`Each layer bends and turns the data until the classes are easy to separate.`,
  () => plot({ x: [-3, 4], y: [-1, 4], poly: [[[0, 0], [2, 1], [1, 3], [-1, 2]]], v: [[0, 0, 2, 1, 'k1', '(1,0) lands here'], [0, 0, -1, 2, 'k2', '(0,1)']], alt: 'Unit square carried to a tilted shape' }), [
  () => { const A = rm(2, 2, -6, 6), j = ri(0, 1); return M(R`Where does $A = ${mat(A)}$ send $${vec(j ? [0, 1] : [1, 0])}$?`, A.map(r => [r[j]]), [R`That is column ${j + 1} of the matrix`, R`$${vec(A.map(r => r[j]))}$`]); },
  () => { const [n, A] = pick([['Reflects across the x-axis', [[1, 0], [0, -1]]], ['Rotates 90° anticlockwise', [[0, -1], [1, 0]]], ['Doubles every length', [[2, 0], [0, 2]]], ['Squashes everything onto the x-axis', [[1, 0], [0, 0]]]]); const all = ['Reflects across the x-axis', 'Rotates 90° anticlockwise', 'Doubles every length', 'Squashes everything onto the x-axis']; return C(R`What does $${mat(A)}$ do to the plane?`, [n, ...all.filter(x => x !== n)], [R`$(1,0)$ goes to $${tp([A[0][0], A[1][0]])}$ and $(0,1)$ goes to $${tp([A[0][1], A[1][1]])}$`, n]); },
  () => { const p = rv(2), q = rv(2); return M(R`A transformation sends $${vec([1, 0])}$ to $${vec(p)}$ and $${vec([0, 1])}$ to $${vec(q)}$. Where does it send $${vec([2, 1])}$?`, p.map((x, i) => [2 * x + q[i]]), [R`$(2, 1)$ is 2 of the first plus 1 of the second`, R`$2${vec(p)} + ${vec(q)} = ${vec(p.map((x, i) => 2 * x + q[i]))}$`]); }]);

T('indep', 'Span and independence', ['lint', 'det'],
  R`The <b>span</b> of some vectors is everywhere you can reach by scaling and adding them. One vector spans a line. Two spans a plane, unless they lie on the same line, in which case the second adds nothing new.<br>Vectors are <b>independent</b> when none can be built from the others. In 2D, check whether one is a multiple of the other, or whether the determinant is 0.`,
  R`Three vectors in 2D are never independent. Two already reach everything.`,
  R`Dependent features are redundant. The model can't tell which one deserves the weight.`, null, [
  () => { const a = rv(2, -4, 4), k = nz(-3, 3) , s = rnd() < .5, b = s ? a.map(x => k * x) : [a[0] * k, a[1] * k + nz(-2, 2)]; const D = a[0] * b[1] - a[1] * b[0]; return C(R`Are $${tp(a)}$ and $${tp(b)}$ independent?`, [D ? 'Yes' : 'No', D ? 'No' : 'Yes'], [R`Determinant: $${a[0]}\cdot${pn(b[1])} - ${pn(a[1])}\cdot${pn(b[0])} = ${D}$`, D ? 'Not 0, so they point along different lines' : R`0, because the second is ${b[0] / a[0]} times the first`]); },
  () => { const u = pick([[1, 1], [1, 2], [2, 1]]), v = pick([[1, -1], [0, 1], [1, 0]]), p = nz(-4, 4), q = nz(-4, 4), t = u.map((x, i) => p * x + q * v[i]); return M(R`Find $a$ and $b$ so that $a${vec(u)} + b${vec(v)} = ${vec(t)}$`, [[p], [q]], [R`Two equations: $${u[0]}a ${sg(v[0])}b = ${t[0]}$ and $${u[1]}a ${sg(v[1])}b = ${t[1]}$`, R`$a = ${p}$, $b = ${q}$`], { rows: ['a', 'b'] }); }]);

T('rank', 'Rank', ['indep', 'trans'],
  R`Rank counts the <b>independent</b> rows of a matrix, which always equals the number of independent columns. It's how many dimensions of real information the matrix holds.<br>If row 2 is 3 times row 1, it adds nothing, so the rank is 1. To find rank, subtract multiples of rows and count the rows that aren't all zeros.`,
  R`Rank can't be larger than the smaller side. A $3\times5$ matrix has rank 3 at most.`,
  R`LoRA fine-tunes a large model by training a low-rank update: two thin matrices in place of one huge one.`, null, [
  () => { const a = rv(2, -4, 4), k = nz(-3, 3), s = rnd() < .5, A = [a, s ? a.map(x => k * x) : [a[0] * k, a[1] * k + 1]]; return N(R`What is the rank of $${mat(A)}$?`, s ? 1 : 2, [s ? R`Row 2 is ${k} times row 1, so it adds nothing` : 'Neither row is a multiple of the other', R`Rank ${s ? 1 : 2}`]); },
  () => { const a = [1, ri(1, 3), nz(-3, 3)], b = [0, 1, nz(-3, 3)], p = ri(1, 3), q = ri(1, 3), s = rnd() < .6, c = a.map((x, i) => p * x + q * b[i]); if (!s) c[2] += 1; return N(R`What is the rank of $${mat([a, b, c])}$?`, s ? 2 : 3, [R`Try row 3 $-\ ${p}\cdot$row 1 $-\ ${q}\cdot$row 2`, s ? 'You get all zeros, so row 3 was redundant: rank 2' : 'Something is left in the last column, so all three rows count: rank 3']); },
  () => { const m = pick([100, 200, 500]), n = pick([100, 300, 400]), r = pick([2, 4, 8]); return N(R`LoRA replaces a $${m}\times${n}$ weight update by $A$ ($${m}\times${r}$) times $B$ ($${r}\times${n}$). How many numbers do $A$ and $B$ hold in total?`, r * (m + n), [R`$A$: $${m * r}$, $B$: $${r * n}$`, R`Total: ${r * (m + n)}, compared with ${m * n} for the full matrix`]); }]);

T('eval', 'Eigenvalues', ['det', 'qform', 'lint'],
  R`Most vectors get turned when a matrix acts on them. A few special ones keep their direction and only get stretched: @@Av = \lambda v@@ The stretch factor $\lambda$ is an <b>eigenvalue</b>.<br>To find them, solve $\det(A - \lambda I) = 0$. For a $2\times2$ matrix that becomes @@\lambda^2 - (a+d)\lambda + (ad - bc) = 0@@ which is a quadratic. The sum of the eigenvalues is $a+d$, and their product is the determinant.`,
  R`Subtract $\lambda$ from the diagonal entries only.`,
  R`Eigenvalues above 1 make repeated multiplication explode and those below 1 make it vanish. That is why deep and recurrent networks can be hard to train.`, null, [
  () => { const p = nz(-6, 6), q = nz(-6, 6), b = nz(-5, 5); return S(R`Find the eigenvalues of $${mat([[p, b], [0, q]])}$`, [p, q], [R`$\det(A - \lambda I) = (${p} - \lambda)(${q} - \lambda)$, since the lower-left entry is 0`, p === q ? R`$\lambda = ${p}$` : R`$\lambda = ${p}$ or $\lambda = ${q}$`]); },
  () => { const a = nz(-4, 5), b = ri(1, 4); return S(R`Find the eigenvalues of $${mat([[a, b], [b, a]])}$`, [a + b, a - b], [R`$\lambda^2 ${sg(-2 * a)}\lambda ${sg(a * a - b * b)} = 0$`, R`$(\lambda ${sg(-(a + b))})(\lambda ${sg(-(a - b))}) = 0$`, R`$\lambda = ${a + b}$ or $\lambda = ${a - b}$`]); },
  () => { const p = nz(-4, 6); let q; do q = nz(-4, 6); while (q === p); const a = p + 1, d = q - 1, bc = a * d - p * q; if (!bc) return S(R`Find the eigenvalues of $${mat([[p, 1], [0, q]])}$`, [p, q], [R`Triangular matrix: read the diagonal`, R`$${p}$ and $${q}$`]); return S(R`Find the eigenvalues of $${mat([[a, 1], [bc, d]])}$`, [p, q], [R`Sum: $${a} ${sg(d)} = ${a + d}$. Determinant: $${a * d} - ${pn(bc)} = ${p * q}$`, R`$\lambda^2 ${sg(-(p + q))}\lambda ${sg(p * q)} = 0$`, R`$\lambda = ${p}$ or $\lambda = ${q}$`]); }]);

T('evec', 'Eigenvectors', ['eval'],
  R`Once you have $\lambda$, find the direction that goes with it. Solve $(A - \lambda I)v = 0$. The two rows always say the same thing, so use one of them and pick any non-zero solution.<br>To test a candidate, multiply. If $Av$ is a multiple of $v$, it's an eigenvector, and the multiple is $\lambda$.`,
  R`Any multiple of an eigenvector is also one. $(1, 2)$ and $(3, 6)$ describe the same direction.`,
  R`Google's PageRank is an eigenvector of the web's link matrix. PCA's directions are eigenvectors too.`,
  () => plot({ x: [-1, 6], y: [-1, 6], v: [[0, 0, 5, 5, 'k3', 'Av = 3v'], [0, 0, 1.67, 1.67, 'k1', 'v'], [0, 0, 3, 1, 'k2', 'gets turned']], alt: 'An eigenvector is stretched without turning' }), [
  () => { const a = nz(-3, 4), b = ri(1, 4), s = pick([1, -1]), l = a + s * b; return N(R`$v = ${vec([1, s])}$ is an eigenvector of $${mat([[a, b], [b, a]])}$. Find its eigenvalue.`, l, [R`$Av = ${vec([a + s * b, b + s * a])}$`, R`That is $${l}\,v$, so $\lambda = ${l}$`]); },
  () => { const a = nz(-3, 4), b = ri(1, 4); return C(R`Which is an eigenvector of $${mat([[a, b], [b, a]])}$?`, [R`$(1, 1)$`, R`$(1, 2)$`, R`$(1, 0)$`, R`$(2, 1)$`], [R`Multiply by $(1,1)$: $${tp([a + b, a + b])}$`, R`That is ${a + b} times $(1, 1)$, so the direction is kept`]); },
  () => { const p = nz(-3, 4), k = nz(-4, 4), q = p + nz(1, 4), b = k * (q - p); return N(R`$A = ${mat([[p, b], [0, q]])}$ has eigenvalue $${q}$. Its eigenvector is $(t, 1)$. Find $t$.`, k, [R`First row of $(A - ${pn(q)}I)v = 0$: $${p - q}t ${sg(b)} = 0$`, R`$t = ${k}$`]); }]);

T('pca', 'PCA and SVD', ['evec', 'std', 'proj'],
  R`Real data is rarely spread evenly. A cloud of points often stretches along one direction. <b>PCA</b> finds that direction. It's the eigenvector of the covariance matrix with the largest eigenvalue, and the eigenvalue is the variance along it.<br>Keep the top few directions, drop the rest, and you have compressed the data with little loss. <b>SVD</b> is the general version: any matrix equals a rotation, a stretch, then another rotation.`,
  R`Centre the data first by subtracting the mean. Otherwise PCA finds the direction to the mean.`,
  R`It squeezes 768-dimensional embeddings into 2D so you can plot them.`,
  () => plot({ x: [-5, 5], y: [-3, 3.5], p: [[-4, -2.2], [-3, -1], [-2.2, -1.6], [-1, -.2], [0, .4], [.6, -.3], [1.6, 1.1], [2.5, .9], [3.4, 2.1], [4, 1.8]], v: [[0, 0, 4.4, 2.2, 'k2']], alt: 'Point cloud with its main direction' }), [
  () => { const e = [ri(5, 12), ri(2, 4), 1], t = e.reduce((a, b) => a + b); return N(R`A covariance matrix has eigenvalues ${e.join(', ')}. What fraction of the variance does the first direction explain?` + D2, e[0] / t, [R`Total variance: ${t}`, R`$\frac{${e[0]}}{${t}} \approx ${n2(e[0] / t)}$`]); },
  () => { const e = [ri(50, 60), ri(20, 25), 10, 5, 3], t = e.reduce((a, b) => a + b); let c = 0, k = 0; while (c / t < .85) c += e[k++]; return N(R`Eigenvalues are ${e.join(', ')}. How many directions do you need to keep at least 85% of the variance?`, k, [R`Total: ${t}. You need at least ${n2(.85 * t)}`, R`Running totals: $${e.map((_, i) => e.slice(0, i + 1).reduce((a, b) => a + b)).join(',\\ ')}$`, R`Keep ${k}`]); },
  () => { const a = ri(3, 7), b = ri(1, 2); return C(R`Data has covariance matrix $${mat([[a, b], [b, a]])}$. Along which direction does it vary most?`, [R`$(1, 1)$`, R`$(1, -1)$`, R`$(1, 0)$`, R`$(0, 1)$`], [R`Eigenvalues: $${a + b}$ for $(1,1)$ and $${a - b}$ for $(1,-1)$`, R`The larger one wins: $(1, 1)$`]); }]);

/* ============ GRADIENTS ============ */
SEC('ml', 'grd', 'Gradients', 'Multivariable calculus', ['part', 'gd', 'mchain']);

T('part', 'Partial derivatives', ['chain'],
  R`A loss depends on many weights at once. To see the effect of just one, freeze the others and treat them as plain numbers. That gives the <b>partial derivative</b>, written $\frac{\partial f}{\partial x}$.<br>For $f = x^2y + 3y$: with $y$ frozen, $\frac{\partial f}{\partial x} = 2xy$. With $x$ frozen, $\frac{\partial f}{\partial y} = x^2 + 3$.`,
  R`A term without your variable is a constant, and its derivative is 0.`,
  R`A model with a million weights has a million partial derivatives, one per weight.`, null, [
  () => { const a = nz(-5, 6), b = nz(-5, 6), c = nz(-5, 6); return X(R`$f(x, y) = ${poly([a, 0, 0])} ${b < 0 ? '-' : '+'} ${poly([Math.abs(b), 0], 'xy')} ${c < 0 ? '-' : '+'} ${poly([Math.abs(c), 0, 0], 'y')}$. Find $\frac{\partial f}{\partial x}$`, `${2 * a}x + ${b}y`.replace('+ -', '- '), [R`Treat $y$ as a number`, R`$${poly([a, 0, 0])} \to ${2 * a}x$, $${poly([b, 0], 'xy')} \to ${poly([b, 0], 'y')}$, and the $y^2$ term $\to 0$`, R`$${2 * a}x ${b < 0 ? '-' : '+'} ${poly([Math.abs(b), 0], 'y')}$`]); },
  () => { const a = nz(-4, 5), b = nz(-5, 5), x = nz(-3, 3), y = nz(-3, 3); return N(R`$f(x, y) = ${poly([a, 0], 'x^2 y')} ${b < 0 ? '-' : '+'} ${poly([Math.abs(b), 0], 'y')}$. Find $\frac{\partial f}{\partial y}$ at $(${x}, ${y})$`, a * x * x + b, [R`Treat $x$ as a number: $\frac{\partial f}{\partial y} = ${poly([a, 0, b])}$`, R`At $x = ${x}$: $${a * x * x + b}$`]); },
  () => { const w = nz(-3, 4), x = nz(-3, 4), b = nz(-4, 4), y = nz(-6, 6), e = w * x + b - y; return N(R`$L = (wx + b - y)^2$. Find $\frac{\partial L}{\partial w}$ when $w = ${w}$, $x = ${x}$, $b = ${b}$, $y = ${y}$`, 2 * e * x, [R`Chain rule: $2(wx + b - y)\cdot x$`, R`The bracket: $${w * x} ${sg(b)} - ${pn(y)} = ${e}$`, R`$2\cdot${pn(e)}\cdot${pn(x)} = ${2 * e * x}$`]); }]);

T('grad', 'The gradient', ['part', 'vadd'],
  R`Put all the partial derivatives in one vector and you have the gradient: @@\nabla f = \begin{bmatrix}\partial f/\partial x\\ \partial f/\partial y\end{bmatrix}@@ Imagine standing on a hillside. The gradient points in the direction of steepest climb, and its length is how steep that climb is. So $-\nabla f$ is the fastest way down.`,
  R`The gradient lives in the input space. It's an arrow on the map, not one pointing up into the air.`,
  R`<code>loss.backward()</code> in PyTorch computes exactly this vector.`,
  null, [
  () => { const a = ri(1, 4), b = ri(1, 4), x = nz(-4, 4), y = nz(-4, 4); return M(R`$f(x, y) = ${poly([a, 0, 0])} + ${poly([b, 0, 0], 'y')}$. Find $\nabla f$ at $(${x}, ${y})$`, [[2 * a * x], [2 * b * y]], [R`$\nabla f = (${2 * a}x,\ ${2 * b}y)$`, R`At the point: $${tp([2 * a * x, 2 * b * y])}$`]); },
  () => { const a = nz(-3, 4), b = nz(-4, 4), x = nz(-3, 3), y = nz(-3, 3); return M(R`$f(x, y) = ${poly([a, 0], 'xy')} ${b < 0 ? '-' : '+'} ${poly([Math.abs(b), 0, 0])}$. Find $\nabla f$ at $(${x}, ${y})$`, [[a * y + 2 * b * x], [a * x]], [R`$\frac{\partial f}{\partial x} = ${poly([a, 0], 'y')} ${sg(2 * b)}x$ and $\frac{\partial f}{\partial y} = ${poly([a, 0])}$`, R`At the point: $${tp([a * y + 2 * b * x, a * x])}$`]); },
  () => { const g = rv(2, -5, 5); return C(R`At your position $\nabla f = ${tp(g)}$. Which direction lowers $f$ fastest?`, [`$${tp(g.map(x => -x))}$`, `$${tp(g)}$`, `$${tp([g[1], -g[0]])}$`, `$${tp([g[0] * 2, g[1] * 2])}$`], ['The gradient points uphill', R`Go the opposite way: $${tp(g.map(x => -x))}$`]); }]);

T('gd', 'Gradient descent', ['grad', 'minmax'],
  R`You're on a foggy hill and want the valley. Feel the slope under your feet, step downhill, repeat: @@w_{\text{new}} = w - \eta\,\nabla L@@ $\eta$ (eta) is the <b>learning rate</b>, the size of your step. Too small and training takes forever. Too large and you leap across the valley and may end up higher than you started.<br>Near the bottom the slope shrinks, so the steps shrink by themselves.`,
  R`Subtract the gradient. Adding it climbs.`,
  R`Every neural network is trained with a version of this one line. Adam and SGD differ only in how they size the step.`,
  () => { const f = x => .5 * (x - 3) ** 2 + .5, P = [6]; for (let i = 0; i < 4; i++) P.push(P[i] - .45 * (P[i] - 3)); return plot({ x: [-1, 7], y: [-1, 6], f: [[f]], v: P.slice(1).map((x, i) => [P[i], f(P[i]), x, f(x), 'k2']), p: P.map(x => [x, f(x)]), alt: 'Steps down a bowl-shaped loss' }); }, [
  () => { const w = ri(-5, 8), g = nz(-8, 8), e = pick([.1, .5, .2]); return N(R`$w = ${w}$, the gradient is ${g} and $\eta = ${e}$. Find the new $w$.`, w - e * g, [R`$${w} - ${e}\times${pn(g)}$`, R`$= ${n2(w - e * g)}$`], { tol: .001 }); },
  () => { const m = nz(-4, 6), w = m + nz(-5, 5), e = pick([.1, .25]); const g = 2 * (w - m); return N(R`$L(w) = (${poly([1, -m], 'w')})^2$. Start at $w = ${w}$ with $\eta = ${e}$. Where are you after one step?`, w - e * g, [R`$L'(w) = 2(${poly([1, -m], 'w')}) = ${g}$`, R`$${w} - ${e}\times${pn(g)} = ${n2(w - e * g)}$`], { tol: .001 }); },
  () => { const w = pick([8, 16, -8, 4]), e = .25; const a = w - e * 2 * w, b = a - e * 2 * a; return N(R`$L(w) = w^2$, start at $w = ${w}$, $\eta = 0.25$. Where are you after <b>two</b> steps?`, b, [R`Step 1: $${w} - 0.25\times${pn(2 * w)} = ${a}$`, R`Step 2: $${a} - 0.25\times${pn(2 * a)} = ${b}$`]); }]);

T('mchain', 'Chain rule with many paths', ['grad', 'matv'],
  R`Sometimes $x$ affects $z$ by more than one route. Multiply the slopes along each route, then <b>add the routes</b>: @@\frac{dz}{dx} = \frac{\partial z}{\partial u}\frac{du}{dx} + \frac{\partial z}{\partial v}\frac{dv}{dx}@@ Draw it as a graph with arrows. Multiply along a path, add across paths. That one sentence is backpropagation.`,
  R`Along a path multiply, between paths add. Mixing these up is the usual slip.`,
  R`A neuron that feeds several neurons in the next layer collects gradient from all of them.`, null, [
  () => { const a = rv(4, -4, 5); return N(R`$\frac{\partial z}{\partial u} = ${a[0]}$, $\frac{du}{dx} = ${a[1]}$, $\frac{\partial z}{\partial v} = ${a[2]}$, $\frac{dv}{dx} = ${a[3]}$. Find $\frac{dz}{dx}$`, a[0] * a[1] + a[2] * a[3], [R`Path 1: $${a[0] * a[1]}$. Path 2: $${a[2] * a[3]}$`, R`Add: $${a[0] * a[1] + a[2] * a[3]}$`]); },
  () => { const p = nz(-3, 4), q = nz(-3, 4), x = nz(-3, 3); return N(R`$z = uv$ with $u = ${poly([p, 0])}$ and $v = ${poly([1, q])}$. Find $\frac{dz}{dx}$ at $x = ${x}$`, p * (x + q) + p * x, [R`$\frac{\partial z}{\partial u} = v = ${x + q}$ and $\frac{\partial z}{\partial v} = u = ${p * x}$`, R`$${x + q}\cdot${pn(p)} + ${pn(p * x)}\cdot1 = ${p * (x + q) + p * x}$`]); },
  () => { const g = rv(2, -4, 4), w = rv(2, -4, 4); return N(R`A neuron $h$ feeds two outputs with weights ${w[0]} and ${w[1]}. The loss gradients at those outputs are ${g[0]} and ${g[1]}. What is $\frac{\partial L}{\partial h}$?`, dotp(g, w), [R`Path 1: $${g[0]}\cdot${pn(w[0])} = ${g[0] * w[0]}$. Path 2: $${g[1]}\cdot${pn(w[1])} = ${g[1] * w[1]}$`, R`Add: ${dotp(g, w)}`]); }]);

/* ============ PROBABILITY ============ */
SEC('ml', 'prb', 'Probability for ML', 'Uncertainty', ['bayes', 'expv', 'gauss']);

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
  () => { const n = ri(3, 5), k = ri(1, n - 1), c = [0, 0, 0, [1, 3, 3, 1], [1, 4, 6, 4, 1], [1, 5, 10, 10, 5, 1]][n][k]; return N(R`You flip a fair coin ${n} times. What is the probability of exactly ${k} head${k > 1 ? 's' : ''}?`, c / 2 ** n, [R`Ways to arrange them: $\binom{${n}}{${k}} = ${c}$`, R`Each sequence has probability $\frac{1}{${2 ** n}}$`, R`$${fr(c, 2 ** n)}$`]); },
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

/* ============ ML ============ */
SEC('ml', 'mln', 'Machine learning', 'Models and losses', ['mse', 'sigm', 'xent']);

T('reg', 'Linear regression', ['line', 'dot'],
  R`Predict a number from features with a weighted sum plus a bias: @@\hat y = w\cdot x + b@@ With one feature it's a straight line. Each weight says how much the prediction moves when that feature rises by 1 and the others stay put.<br>Training finds the $w$ and $b$ whose line passes closest to the data.`,
  R`A big weight doesn't always mean an important feature. Check the units: metres and centimetres give very different weights.`,
  R`It's a neural network with one neuron and no activation.`,
  () => { const P = [[.5, 1.3], [1.3, 1.4], [2, 2.6], [2.9, 2.5], [3.7, 3.7], [4.6, 3.8], [5.3, 4.8]]; return plot({ x: [-.5, 6], y: [-.5, 5.5], f: [[x => .7 * x + .8]], p: P, alt: 'Line fitted through points' }); }, [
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
  () => { const a = pick([.9, .8, .7]), b = pick([.6, .5, .3]), c = pick([.2, .1, .05]); const f = v => `$p = ${v}$`; return C(R`Three models give the correct class these probabilities. Which has the <b>highest</b> loss?`, [f(c), f(a), f(b)], [R`Loss is $-\ln p$, so a smaller $p$ costs more`, R`$p = ${c}$ is the smallest`]); },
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

/* ============ DL ============ */
SEC('ml', 'dln', 'Deep learning', 'Networks', ['layer', 'soft', 'bp']);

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
  () => { const n = pick([3, 7, 8, 13, 70]), y = pick([[4, 'full precision (4 bytes each)'], [2, 'half precision (2 bytes each)'], [.5, '4-bit quantisation (half a byte each)']]); return N(R`How many GB do the weights of a ${n}-billion-parameter model take in ${y[1]}? Use 1 GB = 1 billion bytes.`, n * y[0], [R`$${n}\text{ billion} \times ${y[0]}\text{ bytes}$`, R`$= ${n * y[0]}$ GB`]); }]);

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

if (typeof module !== 'undefined') module.exports = { SECTIONS, TOPICS, TOPIC };
