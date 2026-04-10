import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SimDim, SimMode } from '../math/sampleField';
import type { OrbitalShape } from '../math/realHydrogenOrbital';
import { lForOrbitalShape } from '../math/realHydrogenOrbital';

export type SimStore = {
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
  showEquation: boolean;
  sidebarOpen: boolean;
  orbitalShape: OrbitalShape;
  cameraSnapSeq: number;
  cameraSnapAxis: 'x' | 'y' | 'z';
  setDim: (d: SimDim) => void;
  setMode: (m: SimMode) => void;
  setN: (n: number) => void;
  setL: (l: number) => void;
  setM: (m: number) => void;
  setBesselM: (v: number) => void;
  setBesselS: (v: number) => void;
  setStringN: (v: number) => void;
  setGridN: (v: number) => void;
  setProbMass: (v: number) => void;
  setSliceEnabled: (v: boolean) => void;
  setSliceZ: (v: number) => void;
  setSliceHalfThick: (v: number) => void;
  setRMaxScale: (v: number) => void;
  setStringL: (v: number) => void;
  setBesselR: (v: number) => void;
  setShowEquation: (v: boolean) => void;
  setSidebarOpen: (v: boolean) => void;
  applyChemistryOrbital: (family: 's' | 'p' | 'd', axis: 'x' | 'y' | 'z') => void;
  snapCameraTo: (axis: 'x' | 'y' | 'z') => void;
  clearOrbitalPreset: () => void;
};

function clampOrbital(n: number, l: number, m: number) {
  const nn = Math.max(1, Math.min(12, Math.round(n)));
  const ll = Math.max(0, Math.min(nn - 1, Math.round(l)));
  const mm = Math.max(-ll, Math.min(ll, Math.round(m)));
  return { n: nn, l: ll, m: mm };
}

export const useSimStore = create<SimStore>()(
  persist(
    (set, get) => ({
      // Defaults tuned for weak GPUs: 2D, modest grid, fewer points via prob. mass
      dim: 2,
      mode: 'orbital',
      n: 2,
      l: 0,
      m: 0,
      besselM: 0,
      besselS: 1,
      stringN: 2,
      gridN: 28,
      probMass: 0.88,
      sliceEnabled: false,
      sliceZ: 0,
      sliceHalfThick: 0.35,
      rMaxScale: 1,
      stringL: 8,
      besselR: 6,
      showEquation: false,
      sidebarOpen: true,
      orbitalShape: null,
      cameraSnapSeq: 0,
      cameraSnapAxis: 'z',
      setDim: (d) => set({ dim: d }),
      setMode: (mode) =>
        set({
          mode,
          ...(mode !== 'orbital' ? { orbitalShape: null as OrbitalShape } : {}),
        }),
      setN: (nRaw) => {
        const { l, m, orbitalShape } = get();
        let nn = Math.max(1, Math.min(12, Math.round(nRaw)));
        if (orbitalShape) {
          const ell = lForOrbitalShape(orbitalShape);
          nn = Math.max(ell + 1, nn);
          set({ n: nn, l: ell, m: 0 });
          return;
        }
        set(clampOrbital(nn, l, m));
      },
      setL: (l) => {
        const { n, m } = get();
        set({ orbitalShape: null, ...clampOrbital(n, l, m) });
      },
      setM: (m) => {
        const { n, l } = get();
        set({ orbitalShape: null, ...clampOrbital(n, l, m) });
      },
      setBesselM: (v) => set({ besselM: Math.max(0, Math.min(8, Math.round(v))) }),
      setBesselS: (v) => set({ besselS: Math.max(1, Math.min(10, Math.round(v))) }),
      setStringN: (v) => set({ stringN: Math.max(1, Math.min(12, Math.round(v))) }),
      setGridN: (v) => set({ gridN: Math.max(16, Math.min(128, Math.round(v))) }),
      setProbMass: (v) => set({ probMass: Math.max(0.5, Math.min(0.999, v)) }),
      setSliceEnabled: (v) => set({ sliceEnabled: v }),
      setSliceZ: (v) => set({ sliceZ: v }),
      setSliceHalfThick: (v) => set({ sliceHalfThick: Math.max(0.05, Math.min(3, v)) }),
      setRMaxScale: (v) => set({ rMaxScale: Math.max(0.4, Math.min(2, v)) }),
      setStringL: (v) => set({ stringL: Math.max(2, Math.min(20, v)) }),
      setBesselR: (v) => set({ besselR: Math.max(2, Math.min(20, v)) }),
      setShowEquation: (v) => set({ showEquation: v }),
      setSidebarOpen: (v) => set({ sidebarOpen: v }),
      applyChemistryOrbital: (family, axis) => {
        const n0 = get().n;
        if (family === 's') {
          set({
            orbitalShape: 's',
            n: Math.max(1, n0),
            l: 0,
            m: 0,
          });
          return;
        }
        if (family === 'p') {
          const ax = axis;
          const shape =
            ax === 'x' ? ('px' as const) : ax === 'y' ? ('py' as const) : ('pz' as const);
          set({
            orbitalShape: shape,
            n: Math.max(2, n0),
            l: 1,
            m: 0,
          });
          return;
        }
        const dshape =
          axis === 'x'
            ? ('dxz' as const)
            : axis === 'y'
              ? ('dyz' as const)
              : ('dz2' as const);
        set({
          orbitalShape: dshape,
          n: Math.max(3, n0),
          l: 2,
          m: 0,
        });
      },
      snapCameraTo: (axis) =>
        set((s) => ({
          cameraSnapAxis: axis,
          cameraSnapSeq: s.cameraSnapSeq + 1,
        })),
      clearOrbitalPreset: () => set({ orbitalShape: null }),
    }),
    {
      name: 'orbital-sim-ui',
      partialize: (s) => ({ showEquation: s.showEquation, sidebarOpen: s.sidebarOpen }),
    },
  ),
);
