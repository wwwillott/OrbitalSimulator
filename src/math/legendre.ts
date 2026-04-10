/**
 * Associated Legendre P_l^m(x), x = cos θ, integer l ≥ 0, 0 ≤ m ≤ l.
 */
export function associatedLegendre(l: number, m: number, x: number): number {
  if (m < 0 || m > l) throw new RangeError('associatedLegendre: need 0 <= m <= l');
  const c = Math.max(-1, Math.min(1, x));

  let pmm = 1;
  if (m > 0) {
    const somx2 = Math.sqrt((1 - c) * (1 + c));
    let fact = 1;
    for (let i = 1; i <= m; i++) {
      pmm *= -fact * somx2;
      fact += 2;
    }
  }

  if (l === m) return pmm;

  let pmmp1 = c * (2 * m + 1) * pmm;
  if (l === m + 1) return pmmp1;

  for (let n = m + 2; n <= l; n++) {
    const pll = (c * (2 * n - 1) * pmmp1 - (n + m - 1) * pmm) / (n - m);
    pmm = pmmp1;
    pmmp1 = pll;
  }
  return pmmp1;
}
