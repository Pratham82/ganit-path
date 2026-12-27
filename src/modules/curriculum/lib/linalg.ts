import { n3, pn } from './format';
import { nz } from './random';

export const dotp = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
export const mm = (A: number[][], B: number[][]) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
export const rv = (n: number, a = -5, b = 5) => Array.from({ length: n }, () => nz(a, b));
export const rm = (r: number, c: number, a = -4, b = 5) => Array.from({ length: r }, () => rv(c, a, b));
export const tp = (v: number[]) => `(${v.map(n3).join(', ')})`;
export const terms = (a: number[], b: number[]) => a.map((x, i) => `${pn(x)}\\cdot${pn(b[i])}`).join(' + ');
export const sig = (z: number) => 1 / (1 + Math.exp(-z));
