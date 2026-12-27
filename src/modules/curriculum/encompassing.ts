import { TOPICS, topic } from './graph';

/*
 * How much of a simpler topic you practise while doing a harder one, from 0 to 1.
 * Direct prerequisites default to 0.5. Edges listed here need the idea but don't exercise the skill,
 * or exercise it on almost every question.
 */
const DEFAULT = 0.5;
const WEIGHTS: Record<string, number> = {
  'vec>neg': 0, 'inv>rearr': 0.25, 'logs>inv': 0, 'limit>func': 0.25, 'dslope>limit': 0.25, 'expo>func': 0.25, 'bigo>logs': 0,
  'soh>simt': 0, 'rad>soh': 0, 'unit>rad': 0, 'cos>soh': 0, 'lint>unit': 0, 'dist>surd': 0.75, 'dbl>expand': 1, 'facq>dbl': 0.75,
  'lin2>lin1': 1, 'quadf>facq': 1, 'matv>dot': 1, 'mul>matv': 1, 'layer>mul': 0.25, 'layer>relu': 1, 'cos>dot': 1, 'dot>norm': 0,
  'eval>lint': 0, 'eval>det': 1, 'pca>std': 0, 'gd>minmax': 0.25, 'gauss>defi': 0, 'mse>std': 0.25,
  'bp>layer': 0.25, 'gmse>gd': 0.75, 'attn>cos': 0, 'attn>trans': 0.25, 'soft>layer': 0, 'soft>xent': 0.25, 'neuron>reg': 1, 'sets>terms': 0,
};
export const edgeWeight = (harder: string, simpler: string) => WEIGHTS[`${harder}>${simpler}`] ?? DEFAULT;

const CUT = 0.2;
const cache = new Map<string, Map<string, number>>();
/** Credit that flows down from a topic, multiplied along each path; the strongest path counts. */
export function credits(id: string): Map<string, number> {
  const hit = cache.get(id);
  if (hit) return hit;
  const out = new Map<string, number>();
  for (const p of topic(id).pre) {
    const w = edgeWeight(id, p);
    if (w < CUT) continue;
    out.set(p, Math.max(out.get(p) ?? 0, w));
    credits(p).forEach((v, k) => { if (w * v >= CUT) out.set(k, Math.max(out.get(k) ?? 0, w * v)); });
  }
  cache.set(id, out);
  return out;
}
/** For tests: every override must point at a real edge. */
export const overrides = () => Object.keys(WEIGHTS).map((k) => k.split('>') as [string, string]);
export const allEdges = () => TOPICS.flatMap((t) => t.pre.map((p) => [t.id, p] as [string, string]));
