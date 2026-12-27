import { defineModule } from '../define';
import { ri, nz, pick, R, n2, n3, sg, fr, D2, N, C, plot } from '../lib';

export const trigonometry = defineModule(
  {
    id: 'tri',
    slug: 'trigonometry',
    track: 'core',
    name: 'Geometry and trigonometry',
    level: 'Std 9–11',
    about: 'Triangles, circles and waves.',
    anchors: ['dist', 'soh', 'unit'],
  },
  (T) => {
T('dist', 'Pythagoras and distance', ['surd'],
  R`In a right-angled triangle, $a^2 + b^2 = c^2$, where $c$ is the side opposite the right angle.<br>On a graph it gives the distance between two points. The gap across and the gap up are the two short sides: @@d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}@@`,
  R`Square each gap before adding. $\sqrt{3^2 + 4^2} = 5$, not $3 + 4$.`,
  R`Nearest-neighbour search measures distance with this formula, in hundreds of dimensions instead of two.`,
  () => plot({ x: [-1, 7], y: [-1, 6], v: [[1, 1, 5, 4]], poly: [[[1, 1], [5, 1], [5, 4]]], p: [[1, 1], [5, 4]], t: [[2.8, .4, '4'], [5.2, 2.4, '3'], [2.4, 3, '5']], alt: 'Right triangle with sides 3, 4, 5' }), [
  () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]]); return N(R`A right triangle has short sides ${a} and ${b}. How long is the longest side?`, c, [R`$${a}^2 + ${b}^2 = ${a * a + b * b}$`, R`$\sqrt{${c * c}} = ${c}$`]); },
  () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); return N(R`The longest side of a right triangle is ${c} and one short side is ${a}. Find the other.`, b, [R`$${c}^2 - ${a}^2 = ${c * c} - ${a * a} = ${b * b}$`, R`$\sqrt{${b * b}} = ${b}$`]); },
  () => { const x = ri(-5, 5), y = ri(-5, 5), u = nz(-7, 7), v = nz(-7, 7), d = Math.hypot(u, v); return N(R`Find the distance between $(${x}, ${y})$ and $(${x + u}, ${y + v})$.` + D2, d, [R`Gaps: $${u}$ and $${v}$`, R`$\sqrt{${u * u} + ${v * v}} = \sqrt{${u * u + v * v}} \approx ${n2(d)}$`]); }]);

T('simt', 'Similar triangles', ['lin1'],
  R`Two triangles with the same angles are the same shape at different sizes. Every side is scaled by the same number. If one side doubles, all of them do.<br>So set up equal ratios: $\frac{\text{big side}}{\text{small side}}$ is the same for each matching pair.`,
  R`Match sides that face the same angle before you write the ratio.`,
  R`Scaling every length by one factor is what multiplying a vector by a number does.`, null, [
  () => { const a = ri(2, 9), b = ri(2, 9), k = ri(2, 5); return N(R`Two triangles are similar. Sides ${a} and ${b} of the small one match sides ${a * k} and $x$ of the large one. Find $x$.`, b * k, [R`Scale factor: $${a * k} \div ${a} = ${k}$`, R`$x = ${b} \times ${k} = ${b * k}$`]); },
  () => { const h = pick([2, 3, 4]), s = pick([2, 4, 5]), k = ri(3, 8); return N(R`A ${h} m pole casts a ${s} m shadow. At the same moment a building casts a ${s * k} m shadow. How tall is the building, in metres?`, h * k, [R`The shadows scale by $${s * k} \div ${s} = ${k}$`, R`Height: $${h} \times ${k} = ${h * k}$ m`]); }]);

T('soh', 'Sine, cosine, tangent', ['dist', 'simt'],
  R`All right triangles sharing an angle $\theta$ are similar, so their side ratios depend only on $\theta$. Those ratios have names: @@\sin\theta = \frac{\text{opposite}}{\text{hypotenuse}} \quad \cos\theta = \frac{\text{adjacent}}{\text{hypotenuse}} \quad \tan\theta = \frac{\text{opposite}}{\text{adjacent}}@@ Opposite faces the angle. The hypotenuse is always the longest side.`,
  R`"Opposite" and "adjacent" depend on which angle you're using. They swap if you use the other one.`,
  R`Cosine measures how closely two directions agree. Embedding search runs on it.`, null, [
  () => { const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [4, 3, 5], [12, 5, 13]]), w = pick(['sin', 'cos', 'tan']); const [p, q] = { sin: [a, c], cos: [b, c], tan: [a, b] }[w]!; return N(R`In a right triangle, the side opposite $\theta$ is ${a}, the adjacent side is ${b} and the hypotenuse is ${c}. Find $\${w}\theta$ as a fraction.`.replace('$\\${w}', '$\\' + w), p / q, [R`${w} is ${{ sin: 'opposite over hypotenuse', cos: 'adjacent over hypotenuse', tan: 'opposite over adjacent' }[w]}`, R`$\frac{${p}}{${q}}$`], { show: `${p}/${q}` }); },
  () => { const h = ri(2, 12) * 2, w = pick([['sin', 30], ['cos', 60]]); return N(`In a right triangle the hypotenuse is ${h} and one angle is $${w[1]}^\\circ$. Find the side ${w[0] === 'sin' ? 'opposite' : 'adjacent to'} it. (Use $\\${w[0]} ${w[1]}^\\circ = \\frac12$.)`, h / 2, [`Side $= ${h} \\times \\${w[0]} ${w[1]}^\\circ$`, R`$= ${h} \times \frac12 = ${h / 2}$`]); },
  () => { const a = ri(3, 20), t = pick([25, 35, 40, 50, 65]), v = a * Math.tan(t * Math.PI / 180); return N(R`You stand ${a} m from a tower and look up at $${t}^\circ$ to its top. How tall is it? Take $\tan ${t}^\circ = ${n3(Math.tan(t * Math.PI / 180))}$.` + D2, a * +n3(Math.tan(t * Math.PI / 180)), [R`$\tan ${t}^\circ = \frac{\text{height}}{${a}}$`, R`Height $= ${a} \times ${n3(Math.tan(t * Math.PI / 180))} \approx ${n2(a * +n3(Math.tan(t * Math.PI / 180)))}$ m`], { tol: .03 }); }]);

T('rad', 'Radians', ['soh'],
  R`Degrees split a circle into 360 for historical reasons. Radians measure an angle by the distance walked along a circle of radius 1. A full circle is $2\pi$, half is $\pi$, a right angle is $\frac{\pi}{2}$.<br>To convert, remember $180^\circ = \pi$. Degrees to radians: multiply by $\frac{\pi}{180}$.`,
  R`<code>Math.sin(90)</code> in JavaScript is not 1. It expects radians.`,
  R`Every maths library, and transformer positional encodings, work in radians.`, null, [
  () => { const [p, q] = pick([[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6], [1, 1], [3, 2], [2, 1], [5, 4]]); return N(R`$${180 * p / q}^\circ = k\pi$ radians. What is $k$? A fraction is fine.`, p / q, [R`$${180 * p / q} \div 180 = ${fr(p, q)}$`, R`So it is $${fr(p, q)}\pi$`], { show: q === 1 ? String(p) : `${p}/${q}` }); },
  () => { const [p, q] = pick([[1, 6], [1, 4], [1, 3], [2, 3], [3, 4], [5, 6], [7, 6], [4, 3], [5, 3], [7, 4]]); return N(R`How many degrees is $${fr(p, q)}\pi$ radians?`, 180 * p / q, [R`Replace $\pi$ by $180^\circ$: $${fr(p, q)} \times 180$`, R`$= ${180 * p / q}^\circ$`]); }]);

T('unit', 'The unit circle', ['rad'],
  R`Take a circle of radius 1. Walk an angle $\theta$ anticlockwise from the right. Your position is @@(\cos\theta, \sin\theta)@@ Cosine is how far across you are, sine is how high. That gives a meaning to any angle, even past $90^\circ$, and explains the signs. On the left half, cosine is negative.`,
  R`Cosine goes with $x$ and sine with $y$. At $90^\circ$ you're at the top, so $\cos = 0$ and $\sin = 1$.`,
  R`Positional encodings place each token on many circles that turn at different speeds.`,
  () => plot({ x: [-1.7, 1.7], y: [-1.3, 1.3], eq: 1, circle: 1, v: [[0, 0, .5, .866, 'k2']], p: [[.5, .866, '60°']], t: [[.1, -.12, 'cos = 0.5'], [.55, .4, 'sin = 0.87']], alt: 'Unit circle with a point at 60 degrees' }), [
  () => { const d = pick([0, 90, 180, 270, 360]), w = pick(['sin', 'cos']), P = { 0: [1, 0], 90: [0, 1], 180: [-1, 0], 270: [0, -1], 360: [1, 0] }[d]!, a = P[w === 'cos' ? 0 : 1]; return N(`What is $\\${w} ${d}^\\circ$?`, a, [R`At $${d}^\circ$ the point is $(${P})$`, `$\\${w}$ is the ${w === 'cos' ? '$x$' : '$y$'} part: ${a}`]); },
  () => { const d = pick([120, 135, 150, 210, 225, 240, 300, 315, 330]), w = pick(['sin', 'cos']); const v = Math[w as 'sin' | 'cos'](d * Math.PI / 180) > 0; const q = d < 180 ? 'top left' : d < 270 ? 'bottom left' : 'bottom right'; return C(`Is $\\${w} ${d}^\\circ$ positive or negative?`, [v ? 'Positive' : 'Negative', v ? 'Negative' : 'Positive'], [R`$${d}^\circ$ lands in the ${q}`, `There the ${w === 'cos' ? '$x$' : '$y$'} part is ${v ? 'positive' : 'negative'}`]); },
  () => { const d = pick([30, 60, 120, 150, 210, 240, 300, 330]), w = [30, 150, 210, 330].includes(d) ? 'sin' : 'cos', a = Math.round(2 * Math[w](d * Math.PI / 180)) / 2; return N(`Find $\\${w} ${d}^\\circ$ exactly.`, a, [R`The nearest angle to the $x$-axis is $${w === 'sin' ? 30 : 60}^\circ$, where the size is $\frac12$`, R`The sign in that part of the circle is ${a > 0 ? 'positive' : 'negative'}: $${a}$`]); }]);

T('ident', 'The key identity', ['unit'],
  R`The point $(\cos\theta, \sin\theta)$ is always at distance 1 from the centre. Put that into Pythagoras and you get @@\sin^2\theta + \cos^2\theta = 1@@ Know one of them and you can find the size of the other. Also, $\tan\theta = \frac{\sin\theta}{\cos\theta}$, the slope of the line from the centre.`,
  R`$\sin^2\theta$ means $(\sin\theta)^2$. Take the sign of the answer from the position on the circle.`,
  R`Rotation matrices keep lengths unchanged, and this identity is the reason.`, null, [
  () => { const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [4, 3, 5], [12, 5, 13]]); return N(R`$\theta$ is between $0^\circ$ and $90^\circ$ and $\sin\theta = \frac{${a}}{${c}}$. Find $\cos\theta$ as a fraction.`, b / c, [R`$\cos^2\theta = 1 - \frac{${a * a}}{${c * c}} = \frac{${b * b}}{${c * c}}$`, R`$\cos\theta = \frac{${b}}{${c}}$`], { show: `${b}/${c}` }); },
  () => { const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [4, 3, 5]]); return N(R`$\sin\theta = \frac{${a}}{${c}}$ and $\cos\theta = -\frac{${b}}{${c}}$. Find $\tan\theta$ as a fraction.`, -a / b, [R`$\tan\theta = \frac{\sin\theta}{\cos\theta}$`, R`$= -\frac{${a}}{${b}}$`], { show: `-${a}/${b}` }); }]);

T('wave', 'Sine waves', ['unit', 'gtrans'],
  R`Plot the height of a point going round the unit circle and you get a wave. In $y = A\sin(Bx)$, $A$ is the <b>amplitude</b>, how far it swings from the middle. $B$ is how many full waves fit in $360^\circ$, so one wave (the <b>period</b>) takes $\frac{360^\circ}{B}$, or $\frac{2\pi}{B}$ in radians.`,
  R`A bigger $B$ makes the wave quicker and its period <b>shorter</b>.`,
  R`Positional encodings use waves of many different periods to label each token's place.`,
  () => plot({ x: [0, 6.3], y: [-2.5, 2.5], f: [[x => Math.sin(x)], [x => 2 * Math.sin(2 * x), 'k2']], t: [[2.1, 1.35, 'sin x'], [4.1, 2.2, '2 sin 2x']], alt: 'Two sine waves' }), [
  () => { const a = ri(2, 9), b = pick([2, 3, 4, 5, 6]); return N(R`What is the period of $y = ${a}\sin(${b}x)$, in degrees?`, 360 / b, [R`${b} waves fit in $360^\circ$`, R`$360 \div ${b} = ${360 / b}$`]); },
  () => { const a = ri(2, 9), b = ri(2, 6), c = nz(-6, 6); return N(R`What is the largest value of $y = ${a}\sin(${b}x) ${sg(c)}$?`, a + c, [R`Sine reaches at most 1, so the wave part reaches ${a}`, R`$${a} ${sg(c)} = ${a + c}$`]); }]);
  },
);
