import { binom } from './factorial';

function fac(k: number): number {
  let out = 1;
  for (let i = 2; i <= k; i++) out *= i;
  return out;
}

/** Generalized Laguerre polynomial L_n^{(α)}(x). */
export function generalizedLaguerre(n: number, alpha: number, x: number): number {
  let sum = 0;
  for (let k = 0; k <= n; k++) {
    sum += ((-1) ** k / fac(k)) * binom(n + alpha, n - k) * x ** k;
  }
  return sum;
}
