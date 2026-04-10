/* eslint-disable no-loss-of-precision */

function logGamma(z: number): number {
  const coef = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.8162923314994, 12.507343278686905, -0.5719102125895531, 0.00006938527592992986,
  ];
  const g = 7;
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  const x = z - 1;
  let a = coef[0];
  for (let i = 1; i < g + 2; i++) a += coef[i] / (x + i);
  const t = x + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

function gamma(z: number): number {
  return Math.exp(logGamma(z));
}

/** Integer-order Bessel J_m(x). */
export function besselJ(m: number, x: number): number {
  if (m < 0) return (-1) ** m * besselJ(-m, x);
  let z = x;
  if (z < 0) z = -z;
  if (z === 0) return m === 0 ? 1 : 0;
  const nu = m;
  let sum = 0;
  let term = (z / 2) ** nu / gamma(nu + 1);
  for (let k = 0; k < 200; k++) {
    sum += term;
    if (Math.abs(term) < 1e-17 * (Math.abs(sum) || 1)) break;
    term *= (-1 / (k + 1)) * ((z / 2) ** 2) / (nu + k + 1);
  }
  return sum;
}

/** s-th positive zero of J_m (1-indexed), via bracket + bisection. */
export function besselZero(m: number, s: number): number {
  const order = Math.abs(m);
  if (s < 1) return Math.PI;
  let hits = 0;
  let prev = besselJ(order, 1e-6);
  let x = 1e-6;
  const step = 0.04;
  const prevZeros: number[] = [];
  while (hits < s && x < 2000) {
    x += step;
    const j = besselJ(order, x);
    if (prev * j < 0) {
      let a = x - step;
      let b = x;
      for (let i = 0; i < 60; i++) {
        const mid = (a + b) / 2;
        if (besselJ(order, mid) * besselJ(order, a) <= 0) b = mid;
        else a = mid;
      }
      const zr = (a + b) / 2;
      hits++;
      prevZeros.push(zr);
      if (hits === s) return zr;
    }
    prev = j;
  }
  return (order + s) * Math.PI;
}

/** |J_m(k r)|² with k = j_{m,s} / R (drum radius R). */
export function besselRadialDensity(m: number, s: number, r: number, R: number): number {
  if (r < 0 || r > R) return 0;
  const k = besselZero(Math.abs(m), s) / R;
  const J = besselJ(Math.abs(m), k * r);
  return J * J;
}
