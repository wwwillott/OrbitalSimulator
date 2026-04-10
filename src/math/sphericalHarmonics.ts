import { factorial } from './factorial';
import { associatedLegendre } from './legendre';

/** |Y_l^m|² (uniform in φ) for orthonormal complex spherical harmonics. */
export function sphericalHarmonicDensity(l: number, m: number, theta: number): number {
  const am = Math.abs(m);
  if (am > l) return 0;
  const x = Math.cos(theta);
  const plm = associatedLegendre(l, am, x);
  const pre = ((2 * l + 1) / (4 * Math.PI)) * (factorial(l - am) / factorial(l + am));
  return pre * plm * plm;
}
