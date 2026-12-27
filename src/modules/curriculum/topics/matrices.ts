import { defineModule } from '../define';
import { rnd, ri, nz, pick, R, pn, sg, poly, mat, vec, N, M, C, dotp, mm, rv, rm, tp, terms, plot } from '../lib';

export const matrices = defineModule(
  {
    id: 'mat',
    slug: 'matrices',
    track: 'ml',
    name: 'Matrices',
    level: 'Linear algebra',
    about: 'Grids of numbers, and what multiplying them means.',
    anchors: ['mul', 'det', 'sys'],
  },
  (T) => {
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
  () => { const A = rm(2, 2), b = rv(2); const e = (r: number[]) => `${poly([r[0], 0])} ${r[1] < 0 ? '-' : '+'} ${poly([Math.abs(r[1]), 0], 'y')}`; return M(R`Write the matrix $A$ for the system &nbsp;$${e(A[0])} = ${b[0]}$, &nbsp;$${e(A[1])} = ${b[1]}$`, A, [R`Each row holds one equation's coefficients`, R`$${mat(A)}$`]); },
  () => { const [a, b, c, d] = pick([[2, 1, 1, 1], [3, 2, 1, 1], [2, 3, 1, 2], [3, 1, 2, 1], [1, 2, 1, 3]]), v = rv(2, -5, 5), r = [a * v[0] + b * v[1], c * v[0] + d * v[1]]; return M(R`Solve $${mat([[a, b], [c, d]])}\begin{bmatrix}x\\y\end{bmatrix} = ${vec(r)}$`, v.map(x => [x]), [R`Determinant is ${a * d - b * c}, so $A^{-1} = ${mat([[d, -b], [-c, a]])}$`, R`$A^{-1}b = ${vec(v)}$`], { rows: ['x', 'y'] }); },
  () => { const a = ri(1, 3), b = nz(-4, 4), k = ri(2, 4), s = ri(1, 9), t = pick([0, nz(-5, 5)]); return C(R`How many solutions does &nbsp;$${poly([a, 0])} ${b < 0 ? '-' : '+'} ${poly([Math.abs(b), 0], 'y')} = ${s}$, &nbsp;$${a * k}x ${sg(b * k)}y = ${s * k + t}$ have?`, [t ? 'None' : 'Infinitely many', t ? 'Infinitely many' : 'None', 'Exactly one'], [R`The left side of the second is ${k} times the first`, t ? R`But $${s} \times ${k} = ${s * k}$, not ${s * k + t}. The lines are parallel, so none` : R`The right side is too ($${s}\times${k} = ${s * k}$). It's the same line twice, so infinitely many`]); }]);

T('elim', 'Gaussian elimination', ['sys'],
  R`To solve many equations, stack them in one grid and tidy it from the top. Subtract multiples of row 1 to clear the column below it, then use row 2 to clear below that. You end with a staircase.<br>Now work upwards. The last row gives one unknown directly, and each row above gives one more. This is <b>back substitution</b>.`,
  R`Apply each row operation to the whole row, including the right-hand side.`,
  R`<code>np.linalg.solve</code> does this. It's quicker and more accurate than computing an inverse.`, null, [
  () => { const a = rv(3, -4, 5), k = nz(-3, 3), b = [a[0] * k, nz(-6, 6), nz(-6, 6)], r = b.map((x, i) => x - k * a[i]); return M(R`Rows: $R_1 = ${tp(a)}$, $R_2 = ${tp(b)}$. Find $R_2 ${sg(-k)}R_1$`, [r], [R`$${-k}R_1 = ${tp(a.map(x => -k * x))}$`, R`Add to $R_2$: $${tp(r)}$`]); },
  () => { const z = nz(-4, 4), y = nz(-4, 4), x = nz(-4, 4), a = nz(-3, 3), b = nz(-3, 3), c = nz(-3, 3), d = ri(2, 3); return M(R`Use back substitution on $\left[\begin{array}{ccc|c}1&${a}&${b}&${x + a * y + b * z}\\0&1&${c}&${y + c * z}\\0&0&${d}&${d * z}\end{array}\right]$`, [[x], [y], [z]], [R`Bottom row: $${d}z = ${d * z}$, so $z = ${z}$`, R`Middle: $y = ${y + c * z} - ${pn(c * z)} = ${y}$`, R`Top: $x = ${x + a * y + b * z} - ${pn(a * y)} - ${pn(b * z)} = ${x}$`], { rows: ['x', 'y', 'z'] }); }]);

T('bcast', 'Broadcasting', ['shape'],
  R`Libraries let you add a small array to a big one by repeating the small one. Line the shapes up from the <b>right</b>. Two sizes match if they're equal or if one of them is 1, and the 1 stretches.<br>$(32, 10)$ plus $(10)$ works: the 10 numbers are added to each of the 32 rows. $(32, 10)$ plus $(32)$ fails, because 10 and 32 don't match.`,
  R`A $(n, 1)$ plus an $(n)$ silently gives an $(n, n)$ grid. That bug has ruined many loss calculations.`,
  R`Adding a bias vector to a whole batch is broadcasting, and so is applying an attention mask.`, null, [
  () => { const A = rm(2, 3, -5, 6), b = rv(3, -5, 5); return M(R`$${mat(A)} + ${mat([b])}$, with the row broadcast`, A.map(r => r.map((x, j) => x + b[j])), ['Add the row to each row of the matrix', R`$${mat(A.map(r => r.map((x, j) => x + b[j])))}$`]); },
  () => { const n = pick([8, 16, 32]), d = pick([10, 64, 128]), k = ri(0, 3); const [s, a] = [[`(${n}, ${d}) and (${d})`, `(${n}, ${d})`], [`(${n}, ${d}) and (${n})`, 'Error'], [`(${n}, 1) and (${d})`, `(${n}, ${d})`], [`(${n}, ${d}) and (${n}, 1)`, `(${n}, ${d})`]][k]; return C(`You add arrays of shape ${s}. What comes out?`, [a, ...[`(${n}, ${d})`, 'Error', `(${d}, ${n})`, `(${n}, ${n})`].filter(x => x !== a)], ['Line up from the right. Sizes must be equal, or one of them 1', a === 'Error' ? `${d} and ${n} don't match` : a]); }]);
  },
);
