import { defineModule } from '../define';
import { rnd, ri, nz, pick, shuffle, R, n2, n3, pn, sg, poly, mat, vec, D2, N, M, S, C, dotp, rv, rm, tp, plot } from '../lib';

export const linearAlgebra = defineModule(
  {
    id: 'lin',
    slug: 'linear-algebra',
    track: 'ml',
    name: 'Linear algebra ideas',
    level: 'The hard part, slowly',
    about: 'What matrices do to space: rank, eigenvalues and SVD.',
    anchors: ['lint', 'rank', 'eval'],
  },
  (T) => {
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

T('nulls', 'What a matrix destroys', ['rank'],
  R`The <b>null space</b> of $A$ is every vector it sends to 0. If $A$ squashes the plane onto a line, a whole direction gets crushed.<br>Nothing goes missing in the count: @@\text{rank} + \text{dimension of null space} = \text{number of columns}@@ What survives plus what's destroyed equals what went in.`,
  R`Add to the number of <b>columns</b>, not rows. Columns are what the matrix takes in.`,
  R`If a feature direction lies in the null space of a layer, the network can't see it.`, null, [
  () => { const n = ri(3, 9), m = ri(2, 9), r = ri(1, Math.min(m, n)); return N(R`A $${m}\times${n}$ matrix has rank ${r}. What is the dimension of its null space?`, n - r, [R`Columns: ${n}`, R`$${n} - ${r} = ${n - r}$`]); },
  () => { const a = ri(1, 3), t = nz(-4, 4), k = nz(-3, 3), b = -a * t; return N(R`$${mat([[a, b], [a * k, b * k]])}$ sends $(t, 1)$ to zero. Find $t$.`, t, [R`Row 1: $${poly([a, 0], 't')} ${sg(b)} = 0$`, R`$t = ${t}$. Row 2 is a multiple, so it agrees`]); }]);

T('diag', 'Diagonalisation and powers', ['evec', 'inv2'],
  R`In its own eigenvector directions, a matrix only stretches. So $A = PDP^{-1}$, where $P$ holds the eigenvectors and $D$ is a diagonal matrix of eigenvalues.<br>Powers become easy, because the inner $P^{-1}P$ pairs cancel: @@A^n = PD^nP^{-1}@@ Raise each eigenvalue to the $n$th power and leave the directions alone.`,
  R`Not every matrix can be diagonalised, but every symmetric one can.`,
  R`It shows why gradients in recurrent networks explode or vanish: they depend on $\lambda^n$.`, null, [
  () => { const l = pick([2, 3, -2, .5]), n = ri(2, 4); return N(R`$A$ has eigenvalue $${l}$. What is the matching eigenvalue of $A^{${n}}$?`, l ** n, [R`Each application stretches by $${l}$ again`, R`$${pn(l)}^{${n}} = ${n3(l ** n)}$`], { tol: .0006, show: n3(l ** n) }); },
  () => { const a = ri(1, 4), b = nz(-3, 3), n = ri(2, 3); return M(R`Find $${mat([[a, 0], [0, b]])}^{${n}}$`, [[a ** n, 0], [0, b ** n]], ['Raise each diagonal entry to the power', R`$${mat([[a ** n, 0], [0, b ** n]])}$`]); },
  () => { const p = nz(-4, 5), q = nz(-4, 5); return N(R`A $2\times2$ matrix has eigenvalues ${p} and ${q}. What is its determinant?`, p * q, ['The determinant is the product of the eigenvalues', R`$${p}\times${pn(q)} = ${p * q}$`]); }]);

T('posdef', 'Positive definite matrices', ['eval', 'second'],
  R`Feed a vector into $x^TAx$ and you get one number, the matrix version of $ax^2$. If that number is positive for every non-zero $x$, then $A$ is <b>positive definite</b>. Its graph is a bowl with a single lowest point.<br>For a symmetric matrix there's a simple test: every eigenvalue must be positive.`,
  R`All-positive entries don't guarantee it. $\begin{bmatrix}1&2\\2&1\end{bmatrix}$ has eigenvalues 3 and $-1$.`,
  R`Covariance matrices never have a negative eigenvalue, and a positive definite Hessian means you're at a minimum.`, null, [
  () => { const a = ri(1, 4), b = nz(-3, 3), c = ri(1, 4), x = rv(2, -3, 3), v = a * x[0] ** 2 + 2 * b * x[0] * x[1] + c * x[1] ** 2; return N(R`Find $x^TAx$ for $A = ${mat([[a, b], [b, c]])}$, $x = ${vec(x)}$`, v, [R`$Ax = ${vec([a * x[0] + b * x[1], b * x[0] + c * x[1]])}$`, R`Dot with $x$: ${v}`]); },
  () => { const a = ri(1, 5), b = ri(1, 5), lo = a - b; return C(R`Is $${mat([[a, b], [b, a]])}$ positive definite?`, [lo > 0 ? 'Yes' : 'No', lo > 0 ? 'No' : 'Yes'], [R`Eigenvalues: $${a + b}$ and $${lo}$`, lo > 0 ? 'Both positive' : lo ? 'One is negative' : 'One is 0, so it is only semi-definite']); }]);

T('svd', 'Singular values', ['pca', 'ortho', 'posdef'],
  R`Eigenvectors need a square matrix. <b>SVD</b> works for every matrix: @@A = U\Sigma V^T@@ Read right to left: turn, stretch along the axes, turn again. The stretches in $\Sigma$ are the <b>singular values</b>, always zero or positive and listed largest first. They are the square roots of the eigenvalues of $A^TA$.<br>Keep only the largest $k$ and you get the best possible rank-$k$ copy of $A$.`,
  R`The rank is the number of singular values that aren't 0.`,
  R`Compressing weight matrices, recommendation systems and LoRA all rely on low-rank structure.`, null, [
  () => { const s = shuffle([ri(2, 9), ri(1, 6)]).sort((a, b) => b - a); return N(R`$A^TA$ has eigenvalues ${s[0] ** 2} and ${s[1] ** 2}. What is the largest singular value of $A$?`, s[0], ['Take the square root of the larger one', R`$\sqrt{${s[0] ** 2}} = ${s[0]}$`]); },
  () => { const s = [ri(7, 9), ri(4, 6), ri(1, 3), 0, 0].slice(0, ri(4, 5)); return N(R`A matrix has singular values ${s.join(', ')}. What is its rank?`, 3, ['Count the ones that are not 0', 'Rank 3']); },
  () => { const s = pick([[4, 2, 2, 1], [6, 3, 2, 0], [5, 4, 2, 2], [8, 4, 1, 0]]), t = dotp(s, s), k = s[0] ** 2 + s[1] ** 2; return N(R`Singular values are ${s.join(', ')}. What fraction of the total $\sum\sigma_i^2$ do the top 2 keep?` + D2, k / t, [R`Squares: $${s.map(x => x * x).join(',\\ ')}$, total ${t}`, R`$\frac{${k}}{${t}} \approx ${n2(k / t)}$`]); }]);
  },
);
