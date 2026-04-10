import { suggestedRMax } from './hydrogen';
import type { OrbitalShape } from './realHydrogenOrbital';
import { hydrogenOrbitalDensity } from './realHydrogenOrbital';
import { besselRadialDensity } from './bessel';
import { stringDensity1D, stringDensity2D, stringDensity3D } from './strings';
import { viridis } from './viridis';

export type SimMode = 'orbital' | 'bessel' | 'string';
export type SimDim = 1 | 2 | 3;

export type SimParams = {
  dim: SimDim;
  mode: SimMode;
  n: number;
  l: number;
  m: number;
  besselM: number;
  besselS: number;
  stringN: number;
  gridN: number;
  probMass: number;
  sliceEnabled: boolean;
  sliceZ: number;
  sliceHalfThick: number;
  rMaxScale: number;
  stringL: number;
  besselR: number;
  orbitalShape: OrbitalShape;
};

export type SampleResult = {
  positions: Float32Array;
  colors: Float32Array;
  pointCount: number;
  rhoMin: number;
  rhoMax: number;
  rMaxUsed: number;
};

function applyMassMask(rho: number[], w: number[], fraction: number): boolean[] {
  let total = 0;
  for (let i = 0; i < rho.length; i++) total += rho[i] * w[i];
  if (!(total > 0) || !Number.isFinite(total)) return rho.map(() => true);
  const target = fraction * total;
  const idx = rho.map((_, i) => i).sort((a, b) => rho[b] - rho[a]);
  const keep = new Array(rho.length).fill(false);
  let acc = 0;
  for (const i of idx) {
    acc += rho[i] * w[i];
    keep[i] = true;
    if (acc >= target) break;
  }
  return keep;
}

export function buildSamples(p: SimParams): SampleResult {
  const N = Math.max(10, Math.min(120, Math.round(p.gridN)));
  const rho: number[] = [];
  const weight: number[] = [];
  const px: number[] = [];
  const py: number[] = [];
  const pz: number[] = [];

  let rMaxUsed = 12;

  const push = (x: number, y: number, z: number, r: number, wt: number) => {
    let w = wt;
    if (p.sliceEnabled && p.dim === 3 && Math.abs(z - p.sliceZ) > p.sliceHalfThick) w = 0;
    if (w === 0) return;
    rho.push(r);
    weight.push(w);
    px.push(x);
    py.push(y);
    pz.push(z);
  };

  if (p.mode === 'orbital') {
    rMaxUsed = suggestedRMax(p.n) * p.rMaxScale;
    if (p.dim === 3) {
      for (let i = 0; i < N; i++) {
        const r = rMaxUsed * ((i + 0.5) / N);
        for (let j = 0; j < N; j++) {
          const theta = Math.PI * ((j + 0.5) / N);
          for (let k = 0; k < N; k++) {
            const phi = (2 * Math.PI * k) / N;
            const x = r * Math.sin(theta) * Math.cos(phi);
            const y = r * Math.sin(theta) * Math.sin(phi);
            const z = r * Math.cos(theta);
            const dens = hydrogenOrbitalDensity(p.n, p.l, p.m, r, theta, phi, p.orbitalShape);
            push(x, y, z, dens, r * r * Math.sin(theta));
          }
        }
      }
    } else if (p.dim === 2) {
      for (let i = 0; i < N; i++) {
        const r = rMaxUsed * ((i + 0.5) / N);
        for (let k = 0; k < N; k++) {
          const phi = (2 * Math.PI * k) / N;
          const x = r * Math.cos(phi);
          const y = r * Math.sin(phi);
          const z = 0;
          const theta = Math.PI / 2;
          const dens = hydrogenOrbitalDensity(p.n, p.l, p.m, r, theta, phi, p.orbitalShape);
          push(x, y, z, dens, r);
        }
      }
    } else {
      for (let i = 0; i < N; i++) {
        const r = rMaxUsed * ((i + 0.5) / N);
        const theta = Math.PI / 2;
        const dens = hydrogenOrbitalDensity(p.n, p.l, p.m, r, theta, 0, p.orbitalShape);
        push(r, 0, 0, dens, r * r);
      }
    }
  } else if (p.mode === 'bessel') {
    const R = p.besselR;
    rMaxUsed = R;
    const bm = p.besselM;
    const bs = Math.max(1, Math.round(p.besselS));
    if (p.dim === 3) {
      for (let i = 0; i < N; i++) {
        const rc = R * ((i + 0.5) / N);
        for (let k = 0; k < N; k++) {
          const phi = (2 * Math.PI * k) / N;
          for (let iz = 0; iz < Math.ceil(N / 3); iz++) {
            const z = (-R + (2 * R * (iz + 0.5)) / Math.ceil(N / 3)) * 0.25;
            const x = rc * Math.cos(phi);
            const y = rc * Math.sin(phi);
            const dens = besselRadialDensity(bm, bs, rc, R);
            push(x, y, z, dens, rc);
          }
        }
      }
    } else if (p.dim === 2) {
      for (let i = 0; i < N; i++) {
        const rc = R * ((i + 0.5) / N);
        for (let k = 0; k < N; k++) {
          const phi = (2 * Math.PI * k) / N;
          const x = rc * Math.cos(phi);
          const y = rc * Math.sin(phi);
          const z = 0;
          const dens = besselRadialDensity(bm, bs, rc, R);
          push(x, y, z, dens, rc);
        }
      }
    } else {
      for (let i = 0; i < N; i++) {
        const x = R * ((i + 0.5) / N);
        const dens = besselRadialDensity(bm, bs, x, R);
        push(x, 0, 0, dens, 1);
      }
    }
  } else {
    const L = p.stringL;
    rMaxUsed = L;
    const sn = Math.max(1, Math.round(p.stringN));
    if (p.dim === 3) {
      for (let i = 0; i < N; i++) {
        const x = (L * (i + 0.5)) / N;
        for (let j = 0; j < N; j++) {
          const y = (L * (j + 0.5)) / N;
          for (let k = 0; k < N; k++) {
            const z = (L * (k + 0.5)) / N;
            const dens = stringDensity3D(sn, x, y, z, L);
            push(x - L / 2, y - L / 2, z - L / 2, dens, 1);
          }
        }
      }
    } else if (p.dim === 2) {
      for (let i = 0; i < N; i++) {
        const x = (L * (i + 0.5)) / N;
        for (let j = 0; j < N; j++) {
          const y = (L * (j + 0.5)) / N;
          const dens = stringDensity2D(sn, x, y, L);
          push(x - L / 2, y - L / 2, 0, dens, 1);
        }
      }
    } else {
      for (let i = 0; i < N; i++) {
        const x = (L * (i + 0.5)) / N;
        const dens = stringDensity1D(sn, x, L);
        push(x - L / 2, 0, 0, dens, 1);
      }
    }
  }

  if (rho.length === 0) {
    return {
      positions: new Float32Array([0, 0, 0]),
      colors: new Float32Array([0.2, 0.2, 0.25]),
      pointCount: 1,
      rhoMin: 0,
      rhoMax: 1,
      rMaxUsed,
    };
  }

  let rhoMin = Infinity;
  let rhoMax = -Infinity;
  for (let i = 0; i < rho.length; i++) {
    if (weight[i] <= 0) continue;
    const val = rho[i];
    if (val < rhoMin) rhoMin = val;
    if (val > rhoMax) rhoMax = val;
  }
  if (!Number.isFinite(rhoMin) || rhoMin === rhoMax) {
    rhoMin = 0;
    rhoMax = rhoMax || 1;
  }

  const massKeep = applyMassMask(rho, weight, p.probMass);
  const verts: number[] = [];
  const cols: number[] = [];
  for (let i = 0; i < rho.length; i++) {
    if (!massKeep[i]) continue;
    const t = (rho[i] - rhoMin) / (rhoMax - rhoMin || 1);
    const [cr, cg, cb] = viridis(t);
    verts.push(px[i], py[i], pz[i]);
    cols.push(cr, cg, cb);
  }

  return {
    positions: new Float32Array(verts),
    colors: new Float32Array(cols),
    pointCount: verts.length / 3,
    rhoMin,
    rhoMax,
    rMaxUsed,
  };
}
