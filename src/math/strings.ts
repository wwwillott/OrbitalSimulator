/** Standing wave on [0, L]; ψ = sin(nπx/L), n ≥ 1. */
export function stringPsi(n: number, x: number, L: number): number {
  return Math.sin((n * Math.PI * x) / L);
}

export function stringDensity1D(n: number, x: number, L: number): number {
  const p = stringPsi(n, x, L);
  return p * p;
}

/** Separable 2D: sin(nπx/L) sin(nπy/L). */
export function stringDensity2D(n: number, x: number, y: number, L: number): number {
  return stringDensity1D(n, x, L) * stringDensity1D(n, y, L);
}

/** Separable 3D (same n each axis). */
export function stringDensity3D(n: number, x: number, y: number, z: number, L: number): number {
  return stringDensity1D(n, x, L) * stringDensity1D(n, y, L) * stringDensity1D(n, z, L);
}
