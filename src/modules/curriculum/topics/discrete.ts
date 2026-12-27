import { defineModule } from '../define';
import { ri, pick, shuffle, R, N, C } from '../lib';

export const discrete = defineModule(
  {
    id: 'dis',
    slug: 'discrete',
    track: 'core',
    name: 'Discrete maths',
    level: 'Sets, logic, growth',
    about: 'Sets, precise logic, remainders and how fast things grow.',
    anchors: ['sets', 'mod', 'bigo'],
  },
  (T) => {
T('sets', 'Sets', ['terms'],
  R`A set is a collection with no repeats and no order, like a JavaScript <code>Set</code>. $A \cup B$ (union) is everything in either one. $A \cap B$ (intersection) is what they share. $A \setminus B$ is what's in $A$ but not $B$. $|A|$ is how many things are in it.<br>$x \in A$ reads "x is in A", and $\mathbb{R}$ is the set of all ordinary numbers.`,
  R`Shared items count once in a union: $|A \cup B| = |A| + |B| - |A \cap B|$.`,
  R`Papers write $x \in \mathbb{R}^{768}$ for "a vector of 768 numbers".`, null, [
  () => { const a = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, ri(4, 5)).sort(), b = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, ri(4, 5)).sort(), i = a.filter(x => b.includes(x)); return N(R`$A = \{${a.join(', ')}\}$ and $B = \{${b.join(', ')}\}$. Find $|A \cap B|$`, i.length, [i.length ? R`Shared: $${i.join(', ')}$` : 'Nothing is shared', R`That's ${i.length}`]); },
  () => { const c = ri(2, 6), a = c + ri(2, 9), b = c + ri(2, 9); return N(R`$|A| = ${a}$, $|B| = ${b}$ and $|A \cap B| = ${c}$. Find $|A \cup B|$`, a + b - c, [R`$${a} + ${b} - ${c}$`, R`$= ${a + b - c}$`]); },
  () => { const n = ri(3, 7); return N(R`How many subsets does a set with ${n} elements have, counting the empty one?`, 2 ** n, ['Each element is either in or out: 2 choices each', R`$2^{${n}} = ${2 ** n}$`]); }]);

T('logic', 'Logic and proof words', ['sets'],
  R`"If $P$ then $Q$", written $P \Rightarrow Q$, promises only one thing: whenever $P$ is true, $Q$ is too. It says nothing when $P$ is false.<br>Its <b>contrapositive</b>, "if not $Q$ then not $P$", means exactly the same. Its <b>converse</b>, "if $Q$ then $P$", does not. $\forall$ reads "for all" and $\exists$ reads "there exists".`,
  R`To disprove a "for all" claim, one counterexample is enough. Examples never prove it.`,
  R`Theorems in papers are built from these words. Reading them precisely saves you from wrong conclusions.`, null, [
  () => { const [p, q, np, nq] = pick([['it rains', 'the road is wet', 'it is not raining', 'the road is not wet'], ['a number ends in 0', 'it is divisible by 5', 'it does not end in 0', 'it is not divisible by 5'], ['a matrix is invertible', 'its determinant is not 0', 'it is not invertible', 'its determinant is 0']]); return C(`"If ${p}, then ${q}." Which statement means exactly the same?`, [`If ${nq}, then ${np}`, `If ${q}, then ${p}`, `If ${np}, then ${nq}`], ['The contrapositive swaps the two parts and negates both', `If ${nq}, then ${np}`]); },
  () => { const [q, a, b, c] = pick([['All models overfit', 'Some model does not overfit', 'No model overfits', 'All models underfit'], ['Some weight is negative', 'Every weight is zero or positive', 'Some weight is positive', 'Every weight is negative'], ['Every student passed', 'At least one student did not pass', 'No student passed', 'Every student failed']]); return C(`What is the opposite (negation) of "${q}"?`, [a, b, c], ['"All" becomes "at least one is not", and "some" becomes "none"', a]); },
  () => { const [s, a, w] = pick([['For all real $x$, $x^2 \\ge x$', '$x = 0.5$', ['$x = 2$', '$x = -1$', '$x = 1$']], ['Every prime number is odd', '2', ['9', '7', '15']], ['For all $a, b$: $\\sqrt{a + b} = \\sqrt a + \\sqrt b$', '$a = 9,\\ b = 16$', ['$a = 0,\\ b = 4$', '$a = 0,\\ b = 0$', '$a = 25,\\ b = 0$']]]); return C(`"${s}." Which one is a counterexample?`, [a, ...w], ['Look for a case that fits the conditions but breaks the claim', `${a} breaks it`]); }]);

T('mod', 'Remainders and modular arithmetic', ['exp'],
  R`$a \bmod n$ is the remainder after dividing by $n$, the same as <code>a % n</code> for positive numbers. A clock works mod 12: 5 hours after 10 is 3.<br>You can take remainders at any stage without changing the answer. To find $7^{100} \bmod 6$, replace 7 by its remainder 1, and $1^{100} = 1$.`,
  R`In JavaScript <code>-1 % 5</code> gives −1, but in maths $-1 \bmod 5 = 4$.`,
  R`Hashing, random number generators and data sharding all run on remainders.`, null, [
  () => { const n = ri(3, 12), a = ri(20, 99); return N(R`Find $${a} \bmod ${n}$`, a % n, [R`$${n}\times${Math.floor(a / n)} = ${n * Math.floor(a / n)}$`, R`$${a} - ${n * Math.floor(a / n)} = ${a % n}$`]); },
  () => { const n = ri(4, 9), a = ri(1, 15); return N(R`Find $-${a} \bmod ${n}$, as a number from 0 to ${n - 1}`, ((-a % n) + n) % n, [R`Add ${n} until you reach 0 or more`, R`$-${a} + ${n * Math.ceil(a / n)} = ${((-a % n) + n) % n}$`]); },
  () => { const n = ri(5, 9), a = ri(2, 4), k = ri(4, 7), v = a ** k % n; return N(R`Find $${a}^{${k}} \bmod ${n}$`, v, [R`$${a}^{${k}} = ${a ** k}$`, R`$${a ** k} - ${n}\times${Math.floor(a ** k / n)} = ${v}$`]); }]);

T('bigo', 'How fast things grow', ['expo', 'logs'],
  R`Big-O keeps only the part that dominates when $n$ is large, and drops constants. $3n^2 + 50n + 7$ is $O(n^2)$, because for large $n$ the square swamps the rest.<br>From slow to fast: $\log n$, $n$, $n\log n$, $n^2$, $2^n$. At $n = 1000$, $\log_2 n$ is about 10 while $n^2$ is a million.`,
  R`Big-O describes growth, not speed on small inputs. An $O(n^2)$ method can beat an $O(n)$ one when $n$ is tiny.`,
  R`Attention is $O(n^2)$ in context length, which is why long contexts are expensive.`, null, [
  () => { const L = [['\\log n', 0], ['n', 1], ['n\\log n', 2], ['n^2', 3], ['n^3', 4], ['2^n', 5]], p = shuffle(L).slice(0, 4), m = p.reduce((a, b) => b[1] > a[1] ? b : a); return C('Which grows fastest for large $n$?', [`$${m[0]}$`, ...p.filter(x => x !== m).map(x => `$${x[0]}$`)], [R`The order is $\log n,\ n,\ n\log n,\ n^2,\ n^3,\ 2^n$`, `$${m[0]}$ is the furthest along`]); },
  () => { const p = ri(2, 3), k = ri(2, 4); return N(R`An algorithm takes time proportional to $n^{${p}}$. If $n$ becomes ${k} times larger, how many times longer does it take?`, k ** p, [R`$(${k}n)^{${p}} = ${k}^{${p}}\,n^{${p}}$`, R`$${k}^{${p}} = ${k ** p}$`]); },
  () => { const a = ri(2, 9), b = ri(5, 90); return C(R`What is the big-O of $${a}n^2 + ${b}n + ${b * 3}$?`, [R`$O(n^2)$`, R`$O(n)$`, R`$O(${a}n^2 + ${b}n)$`, R`$O(n^3)$`], ['Keep the fastest-growing term and drop its constant', R`$O(n^2)$`]); }]);
  },
);
