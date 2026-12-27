/* A seeded generator, so any question can be rebuilt from its seed. */
let seed = 1;
export const setSeed = (s: number) => { seed = s | 0; };
export const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const newSeed = () => Math.floor(Math.random() * 2 ** 31);
/** Whole number from a to b, both included. */
export const ri = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
/** Like ri, but never 0. */
export const nz = (a: number, b: number) => { let v; do v = ri(a, b); while (!v); return v; };
export const pick = <T>(a: readonly T[]): T => a[ri(0, a.length - 1)];
export const shuffle = <T>(a: readonly T[]): T[] => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = ri(0, i); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
