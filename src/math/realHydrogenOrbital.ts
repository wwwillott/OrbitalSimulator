import { radialHydrogen } from './hydrogen';
import { hydrogenProbabilityDensity } from './orbitals';

/** `null` = complex spherical harmonic Y_ℓ^m with store (n,ℓ,m). */
export type OrbitalShape =
  | null
  | 's'
  | 'px'
  | 'py'
  | 'pz'
  | 'dz2'
  | 'dx2y2'
  | 'dxy'
  | 'dxz'
  | 'dyz';

export function lForOrbitalShape(shape: NonNullable<OrbitalShape>): number {
  if (shape === 's') return 0;
  if (shape === 'px' || shape === 'py' || shape === 'pz') return 1;
  return 2;
}

/** Real angular factor (unnormalized); θ, φ in standard spherical coords. */
export function realAngularFactor(
  shape: NonNullable<OrbitalShape>,
  theta: number,
  phi: number,
): number {
  const ct = Math.cos(theta);
  const st = Math.sin(theta);
  const cp = Math.cos(phi);
  const sp = Math.sin(phi);
  switch (shape) {
    case 's':
      return 1;
    case 'pz':
      return ct;
    case 'px':
      return st * cp;
    case 'py':
      return st * sp;
    case 'dz2':
      return 0.5 * (3 * ct * ct - 1);
    case 'dx2y2':
      return st * st * (cp * cp - sp * sp);
    case 'dxy':
      return st * st * (2 * cp * sp);
    case 'dxz':
      return st * ct * cp;
    case 'dyz':
      return st * ct * sp;
    default:
      return 0;
  }
}

export function hydrogenOrbitalDensity(
  n: number,
  l: number,
  m: number,
  r: number,
  theta: number,
  phi: number,
  shape: OrbitalShape,
): number {
  if (shape === null) {
    return hydrogenProbabilityDensity(n, l, m, r, theta);
  }
  const ell = lForOrbitalShape(shape);
  const Rv = radialHydrogen(n, ell, r);
  const a = realAngularFactor(shape, theta, phi);
  return Rv * Rv * a * a;
}
