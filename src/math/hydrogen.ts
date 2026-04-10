import { factorial } from './factorial';
import { generalizedLaguerre } from './laguerre';

/** Hydrogenic R_{nℓ}(r), atomic units (a₀ = 1, Z = 1). */
export function radialHydrogen(n: number, l: number, r: number): number {
  if (l >= n || l < 0 || n < 1) return 0;
  if (r < 0) return 0;
  const rho = (2 * r) / n;
  const norm = Math.sqrt((2 / n) ** 3 * (factorial(n - l - 1) / (2 * n * factorial(n + l))));
  const L = generalizedLaguerre(n - l - 1, 2 * l + 1, rho);
  return norm * Math.exp(-r / n) * rho ** l * L;
}

export function suggestedRMax(n: number): number {
  return Math.min(50, 6 + 8 * n * n);
}
