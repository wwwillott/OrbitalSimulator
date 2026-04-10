import { radialHydrogen } from './hydrogen';
import { sphericalHarmonicDensity } from './sphericalHarmonics';

export function hydrogenProbabilityDensity(
  n: number,
  l: number,
  m: number,
  r: number,
  theta: number,
): number {
  const R = radialHydrogen(n, l, r);
  const y2 = sphericalHarmonicDensity(l, m, theta);
  return R * R * y2;
}
