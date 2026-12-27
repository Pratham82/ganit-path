import { defineModule } from '../define';
import { ri, nz, pick, R, n2, pn, sg, poly, mat, N, X, M, C, dotp, rv, tp, plot } from '../lib';

export const gradients = defineModule(
  {
    id: 'grd',
    slug: 'gradients',
    track: 'ml',
    name: 'Gradients',
    level: 'Multivariable calculus',
    about: 'Slopes with many inputs.',
    anchors: ['part', 'gd', 'mchain'],
  },
  (T) => {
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
  () => { const f = (x: number) => .5 * (x - 3) ** 2 + .5, P = [6]; for (let i = 0; i < 4; i++) P.push(P[i] - .45 * (P[i] - 3)); return plot({ x: [-1, 7], y: [-1, 6], f: [[f]], v: P.slice(1).map((x, i) => [P[i], f(P[i]), x, f(x), 'k2']), p: P.map(x => [x, f(x)]), alt: 'Steps down a bowl-shaped loss' }); }, [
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

T('jac', 'The Jacobian', ['grad', 'matv'],
  R`When a function has several outputs, each one has its own gradient. Stack them as rows and you have the <b>Jacobian</b>. Entry $(i, j)$ answers: if input $j$ moves a little, how much does output $i$ move?<br>It's the best straight-line copy of the function near a point. For nested functions, the chain rule becomes matrix multiplication of Jacobians.`,
  R`The shape is outputs × inputs. A function from 5 numbers to 3 has a $3\times5$ Jacobian.`,
  R`Backpropagation multiplies by Jacobians one layer at a time, without ever writing the full matrices out.`, null, [
  () => { const m = ri(2, 9), n = ri(2, 9) , k = n === m ? n + 1 : n; return C(R`$f$ takes ${k} inputs and gives ${m} outputs. What shape is its Jacobian?`, [R`$${m}\times${k}$`, R`$${k}\times${m}$`, R`$${m}\times${m}$`, R`$${k}\times${k}$`], ['One row per output, one column per input', R`$${m}\times${k}$`]); },
  () => { const a = nz(-4, 5), b = nz(-4, 5), c = nz(-3, 4), x = nz(-3, 3), y = nz(-3, 3); return M(R`$f(x, y) = (${poly([a, 0])} ${b < 0 ? '-' : '+'} ${poly([Math.abs(b), 0], 'y')},\ \ ${poly([c, 0], 'xy')})$. Find the Jacobian at $(${x}, ${y})$`, [[a, b], [c * y, c * x]], [R`Row 1: $(${a}, ${b})$`, R`Row 2: $(${poly([c, 0], 'y')},\ ${poly([c, 0])}) = ${tp([c * y, c * x])}$`]); }]);

T('hess', 'The Hessian', ['jac', 'posdef'],
  R`Second derivatives with many inputs form a matrix, the <b>Hessian</b>. Entry $(i,j)$ differentiates once by $x_i$ and once by $x_j$. The order doesn't matter for smooth functions, so it's symmetric.<br>Where the gradient is 0, its eigenvalues tell you what you're standing on. All positive: a minimum. All negative: a maximum. Mixed: a <b>saddle</b>, which goes up one way and down another.`,
  R`A zero gradient doesn't mean you've found a minimum. In high dimensions, saddles are far more common.`,
  R`A model with $n$ weights has an $n\times n$ Hessian, far too big to store. That's why we use first-order methods.`, null, [
  () => { const a = nz(-4, 4), b = nz(-4, 4), c = nz(-4, 4); return M(R`Find the Hessian of $f(x, y) = ${poly([a, 0, 0])} ${b < 0 ? '-' : '+'} ${poly([Math.abs(b), 0], 'xy')} ${c < 0 ? '-' : '+'} ${poly([Math.abs(c), 0, 0], 'y')}$`, [[2 * a, b], [b, 2 * c]], [R`$f_{xx} = ${2 * a}$, $f_{xy} = ${b}$, $f_{yy} = ${2 * c}$`, R`$${mat([[2 * a, b], [b, 2 * c]])}$`]); },
  () => { const p = nz(-5, 6), q = nz(-5, 6); const t = p > 0 && q > 0 ? 'Minimum' : p < 0 && q < 0 ? 'Maximum' : 'Saddle point'; return C(R`The gradient is 0 and the Hessian has eigenvalues ${p} and ${q}. What is this point?`, [t, ...['Minimum', 'Maximum', 'Saddle point'].filter(x => x !== t)], [p > 0 && q > 0 ? 'Curves up in every direction' : p < 0 && q < 0 ? 'Curves down in every direction' : 'Up one way, down the other', t]); }]);
  },
);
