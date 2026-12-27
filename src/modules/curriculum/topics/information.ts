import { defineModule } from '../define';
import { ri, pick, R, n2, N, C, tp } from '../lib';

export const information = defineModule(
  {
    id: 'inf',
    slug: 'information',
    track: 'ml',
    name: 'Information theory',
    level: 'Entropy and losses',
    about: 'Measuring surprise, and where cross-entropy comes from.',
    anchors: ['ent', 'kl', 'perp'],
  },
  (T) => {
T('ent', 'Entropy', ['expv', 'loglaw'],
  R`How unpredictable is something? Measure the surprise of each outcome as $-\log_2 p$, then average it: @@H = -\sum p_i\log_2 p_i@@ The unit is <b>bits</b>: the number of yes/no questions you'd need on average. A fair coin has 1 bit. A coin that always lands heads has 0. For a given number of outcomes, entropy is highest when all are equally likely.`,
  R`An outcome with $p = 0$ adds nothing. Treat $0\log 0$ as 0.`,
  R`Cross-entropy, the loss behind every language model, is built on this.`, null, [
  () => { const k = ri(1, 6); return N(R`${2 ** k} outcomes are equally likely. What is the entropy in bits?`, k, [R`$\log_2 ${2 ** k} = ${k}$`]); },
  () => { const [p, h, s] = pick([[[.5, .25, .25], 1.5, '0.5\\cdot1 + 0.25\\cdot2 + 0.25\\cdot2'], [[.5, .25, .125, .125], 1.75, '0.5\\cdot1 + 0.25\\cdot2 + 2\\cdot0.125\\cdot3'], [[.25, .25, .25, .25], 2, '4\\cdot0.25\\cdot2'], [[.5, .5], 1, '2\\cdot0.5\\cdot1'], [[.5, .125, .125, .125, .125], 2, '0.5\\cdot1 + 4\\cdot0.125\\cdot3']]); return N(R`Find the entropy, in bits, of $${tp(p)}$`, h, [R`Surprises: $${p.map(x => -Math.log2(x)).join(',\\ ')}$`, `$${s} = ${h}$`]); },
  () => C('Which coin has the most entropy?', ['$P(\\text{heads}) = 0.5$', '$P(\\text{heads}) = 0.9$', '$P(\\text{heads}) = 0.99$', `$P(\\text{heads}) = ${pick([.7, .8, .2])}$`], ['The hardest one to predict has the most entropy', 'A fair coin'])]);

T('kl', 'KL divergence', ['ent'],
  R`You believe $q$, but the truth is $p$. How many extra bits does your mistake cost, on average? @@D_{KL}(p\,\|\,q) = \sum p_i\log_2\frac{p_i}{q_i}@@ It's 0 only when the two match, and never negative. Cross-entropy is entropy plus this. Entropy is fixed by the data, so minimising cross-entropy <b>is</b> minimising KL.`,
  R`It isn't a true distance: $D(p\|q)$ and $D(q\|p)$ usually differ.`,
  R`It appears in VAEs, in distilling small models from large ones, and in RLHF, where it keeps the tuned model close to the original.`, null, [
  () => { const [p, q, v, s] = pick<[number[], number[], number, string]>([[[.5, .25, .25], [.25, .25, .5], .25, '0.5\\cdot1 + 0 + 0.25\\cdot(-1)'], [[1, 0], [.5, .5], 1, '1\\cdot\\log_2 2'], [[.5, .5, 0, 0], [.25, .25, .25, .25], 1, '0.5\\cdot1 + 0.5\\cdot1'], [[.25, .25, .5], [.5, .25, .25], .25, '0.25\\cdot(-1) + 0 + 0.5\\cdot1'], [[1, 0], [.25, .75], 2, '1\\cdot\\log_2 4']]); return N(R`Find $D_{KL}(p\,\|\,q)$ in bits for $p = ${tp(p)}$, $q = ${tp(q)}$`, v, ['Terms with $p_i = 0$ add nothing', `$${s} = ${v}$`]); },
  () => { const h = ri(1, 5), d = pick([.2, .5, .7, 1.1]); return N(R`The data has entropy ${h} and the model's cross-entropy is ${n2(h + d)}. What is the KL divergence?`, d, ['Cross-entropy = entropy + KL', R`$${n2(h + d)} - ${h} = ${d}$`]); }]);

T('perp', 'Perplexity', ['ent', 'logs'],
  R`Language model losses are hard to picture, so we turn them back: @@\text{perplexity} = e^{\text{loss}}@@ It reads as "the model is as unsure as if it were choosing evenly between this many tokens". Perplexity 1 is perfect. Guessing evenly over a vocabulary of 50,000 gives a perplexity of 50,000.<br>If the loss is in bits, use $2^H$ instead.`,
  R`Use the same base as the loss: $e$ for natural logs, 2 for bits.`,
  R`It's the standard score for comparing language models on the same text and tokeniser.`, null, [
  () => { const k = ri(1, 7); return N(R`A model's loss is ${k} bits per token. What is its perplexity?`, 2 ** k, [R`$2^{${k}} = ${2 ** k}$`]); },
  () => { const k = pick([10, 20, 50, 100]); return N(R`The loss is $\ln ${k}$ per token. What is the perplexity?`, k, [R`$e^{\ln ${k}} = ${k}$`]); },
  () => { const p = pick([.5, .25, .2, .1]); return N(R`A model gives every correct token probability ${p}. What is its perplexity?`, 1 / p, [R`Loss: $-\ln ${p}$`, R`$e^{-\ln ${p}} = \frac{1}{${p}} = ${1 / p}$`]); }]);
  },
);
