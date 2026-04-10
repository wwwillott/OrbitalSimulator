import '@fontsource-variable/inter/wght.css';
import { useMemo } from 'react';
import { buildSamples } from './math/sampleField';
import { useSimStore } from './store/useSimStore';
import { ControlsPanel } from './components/ControlsPanel';
import { EquationPanel } from './components/EquationPanel';
import { SceneView } from './components/SceneView';
import { ColorLegend } from './components/ColorLegend';

export default function App() {
  const dim = useSimStore((s) => s.dim);
  const mode = useSimStore((s) => s.mode);
  const n = useSimStore((s) => s.n);
  const l = useSimStore((s) => s.l);
  const m = useSimStore((s) => s.m);
  const besselM = useSimStore((s) => s.besselM);
  const besselS = useSimStore((s) => s.besselS);
  const stringN = useSimStore((s) => s.stringN);
  const gridN = useSimStore((s) => s.gridN);
  const probMass = useSimStore((s) => s.probMass);
  const sliceEnabled = useSimStore((s) => s.sliceEnabled);
  const sliceZ = useSimStore((s) => s.sliceZ);
  const sliceHalfThick = useSimStore((s) => s.sliceHalfThick);
  const rMaxScale = useSimStore((s) => s.rMaxScale);
  const stringL = useSimStore((s) => s.stringL);
  const besselR = useSimStore((s) => s.besselR);
  const sidebarOpen = useSimStore((s) => s.sidebarOpen);
  const orbitalShape = useSimStore((s) => s.orbitalShape);

  const sample = useMemo(
    () =>
      buildSamples({
        dim,
        mode,
        n,
        l,
        m,
        besselM,
        besselS,
        stringN,
        gridN,
        probMass,
        sliceEnabled,
        sliceZ,
        sliceHalfThick,
        rMaxScale,
        stringL,
        besselR,
        orbitalShape,
      }),
    [
      dim,
      mode,
      n,
      l,
      m,
      besselM,
      besselS,
      stringN,
      gridN,
      probMass,
      sliceEnabled,
      sliceZ,
      sliceHalfThick,
      rMaxScale,
      stringL,
      besselR,
      orbitalShape,
    ],
  );

  return (
    <div className="app-root">
      <main
        className={
          sidebarOpen ? 'main-stage main-stage--sidebar-open' : 'main-stage main-stage--sidebar-collapsed'
        }
      >
        <SceneView
          positions={sample.positions}
          colors={sample.colors}
          pointCount={sample.pointCount}
          dim={dim}
          sliceEnabled={sliceEnabled}
          sliceZ={sliceZ}
          rMax={sample.rMaxUsed}
        />
        <ControlsPanel />
        <ColorLegend rhoMin={sample.rhoMin} rhoMax={sample.rhoMax} />
        <EquationPanel />
        <footer className="app-footer">
          Units: atomic (ℏ = m<sub>e</sub> = e = 1, <i>a</i>
          <sub>0</sub> = 1). Colors map |ψ|² (global scale before probability cut).
        </footer>
      </main>
    </div>
  );
}
