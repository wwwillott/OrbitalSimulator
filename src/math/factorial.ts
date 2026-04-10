export function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) throw new RangeError(`factorial: invalid n=${n}`);
  let out = 1;
  for (let i = 2; i <= n; i++) out *= i;
  return out;
}

export function binom(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  return factorial(n) / (factorial(k) * factorial(n - k));
}
