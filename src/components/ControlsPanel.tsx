import { useSimStore } from '../store/useSimStore';
import type { OrbitalShape } from '../math/realHydrogenOrbital';

function chemFamily(shape: OrbitalShape): 's' | 'p' | 'd' | null {
  if (shape === null) return null;
  if (shape === 's') return 's';
  if (shape === 'px' || shape === 'py' || shape === 'pz') return 'p';
  return 'd';
}

function familyActive(fam: 's' | 'p' | 'd', shape: OrbitalShape): boolean {
  return chemFamily(shape) === fam;
}

function axisActive(ax: 'x' | 'y' | 'z', shape: OrbitalShape): boolean {
  if (shape === 'px' && ax === 'x') return true;
  if (shape === 'py' && ax === 'y') return true;
  if (shape === 'pz' && ax === 'z') return true;
  if (shape === 'dxz' && ax === 'x') return true;
  if (shape === 'dyz' && ax === 'y') return true;
  if (shape === 'dz2' && ax === 'z') return true;
  return false;
}

export function ControlsPanel() {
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
  const showEquation = useSimStore((s) => s.showEquation);
  const sidebarOpen = useSimStore((s) => s.sidebarOpen);
  const orbitalShape = useSimStore((s) => s.orbitalShape);
  const actions = useSimStore();
  const presetLocked = mode === 'orbital' && orbitalShape !== null;
  const family = chemFamily(orbitalShape);
  const axisDisabled = family === 's';

  const onAxis = (ax: 'x' | 'y' | 'z') => {
    if (family === 's') return;
    const fam = family ?? 'p';
    actions.applyChemistryOrbital(fam, ax);
  };

  return (
    <div className={sidebarOpen ? 'sidebar-shell' : 'sidebar-shell sidebar-shell--collapsed'}>
      <aside
        className="controls controls-drawer"
        id="controls-drawer"
        aria-hidden={!sidebarOpen}
      >
        <header className="controls-header">
          <div className="controls-header-row">
            <h1 className="title">Orbital lab</h1>
            <button
              type="button"
              className="sidebar-collapse-btn"
              onClick={() => actions.setSidebarOpen(false)}
              aria-label="Collapse controls panel"
            >
              ‹
            </button>
          </div>
          <label className="toggle-eq">
            <input
              type="checkbox"
              checked={showEquation}
              onChange={(e) => actions.setShowEquation(e.target.checked)}
            />
            Show equation
          </label>
        </header>

        <section className="control-section">
          <h2>Dimension</h2>
          <div className="chip-row">
            {([1, 2, 3] as const).map((d) => (
              <button
                key={d}
                type="button"
                className={`chip ${dim === d ? 'chip-active' : ''}`}
                onClick={() => actions.setDim(d)}
              >
                {d}D
              </button>
            ))}
          </div>
        </section>

        <section className="control-section">
          <h2>Mode</h2>
          <div className="chip-row">
            {(['orbital', 'bessel', 'string'] as const).map((mo) => (
              <button
                key={mo}
                type="button"
                className={`chip ${mode === mo ? 'chip-active' : ''}`}
                onClick={() => actions.setMode(mo)}
              >
                {mo}
              </button>
            ))}
          </div>
        </section>

        {mode === 'orbital' && (
          <section className="control-section">
            <h2>Chemistry orbitals</h2>
            <p className="control-hint">
              Real Cartesian factors × radial R<sub>nℓ</sub>. Choose axis for p/d; s is spherical. For p<sub>z</sub> in
              profile, switch to <strong>3D</strong>.
            </p>
            <div className="chip-row">
              <button
                type="button"
                className={`chip ${orbitalShape === null ? 'chip-active' : ''}`}
                onClick={() => actions.clearOrbitalPreset()}
              >
                Manual&nbsp;Y<sub>ℓ</sub>
                <sup>m</sup>
              </button>
            </div>
            <div className="chip-row">
              {(['s', 'p', 'd'] as const).map((fam) => (
                <button
                  key={fam}
                  type="button"
                  className={`chip ${familyActive(fam, orbitalShape) ? 'chip-active' : ''}`}
                  onClick={() => actions.applyChemistryOrbital(fam, 'z')}
                >
                  {fam === 's' ? 's' : fam === 'p' ? 'p' : 'd'}
                </button>
              ))}
            </div>
            <div className="chip-row">
              {(['x', 'y', 'z'] as const).map((ax) => (
                <button
                  key={ax}
                  type="button"
                  className={`chip ${axisActive(ax, orbitalShape) ? 'chip-active' : ''}`}
                  disabled={axisDisabled}
                  title={
                    family === 'd'
                      ? ax === 'z'
                        ? 'd_z²'
                        : ax === 'x'
                          ? 'd_xz'
                          : 'd_yz'
                      : `p_${ax}`
                  }
                  onClick={() => onAxis(ax)}
                >
                  {ax}
                </button>
              ))}
            </div>
            {family === 'd' && (
              <p className="control-hint">d directions: z → d<sub>z²</sub>, x → d<sub>xz</sub>, y → d<sub>yz</sub>.</p>
            )}
          </section>
        )}

        {mode === 'orbital' && (
          <section className="control-section">
            <h2>Quantum numbers</h2>
            {presetLocked && (
              <p className="control-hint">ℓ and m follow the chemistry preset (radial R<sub>nℓ</sub> only).</p>
            )}
            <SliderRow label="n" value={n} min={1} max={10} step={1} onChange={actions.setN} />
            <SliderRow
              label="ℓ"
              value={l}
              min={0}
              max={Math.max(0, n - 1)}
              step={1}
              onChange={actions.setL}
              disabled={presetLocked}
            />
            <SliderRow
              label="m"
              value={m}
              min={-l}
              max={l}
              step={1}
              onChange={actions.setM}
              disabled={presetLocked}
            />
            <SliderRow
              label="rMax ×"
              value={rMaxScale}
              min={0.4}
              max={2}
              step={0.05}
              fmt={(v) => v.toFixed(2)}
              onChange={actions.setRMaxScale}
            />
          </section>
        )}

        {dim === 3 && (
          <section className="control-section">
            <h2>Camera</h2>
            <p className="control-hint">Snap view along +X, +Y, or +Z toward the origin.</p>
            <div className="chip-row">
              {(['x', 'y', 'z'] as const).map((ax) => (
                <button key={ax} type="button" className="chip" onClick={() => actions.snapCameraTo(ax)}>
                  +{ax.toUpperCase()}
                </button>
              ))}
            </div>
          </section>
        )}

        {mode === 'bessel' && (
          <section className="control-section">
            <h2>Bessel drum</h2>
            <SliderRow label="m" value={besselM} min={0} max={8} step={1} onChange={actions.setBesselM} />
            <SliderRow label="s (zero #)" value={besselS} min={1} max={8} step={1} onChange={actions.setBesselS} />
            <SliderRow label="R" value={besselR} min={2} max={16} step={0.5} onChange={actions.setBesselR} />
          </section>
        )}

        {mode === 'string' && (
          <section className="control-section">
            <h2>String / box modes</h2>
            <SliderRow label="n" value={stringN} min={1} max={10} step={1} onChange={actions.setStringN} />
            <SliderRow label="L" value={stringL} min={2} max={16} step={0.5} onChange={actions.setStringL} />
          </section>
        )}

        <section className="control-section">
          <h2>Sampling</h2>
          <SliderRow label="Grid N" value={gridN} min={16} max={128} step={4} onChange={actions.setGridN} />
          <SliderRow
            label="Prob. mass"
            value={probMass}
            min={0.75}
            max={0.999}
            step={0.005}
            fmt={(v) => `${(v * 100).toFixed(1)}%`}
            onChange={actions.setProbMass}
          />
        </section>

        {dim === 3 && (
          <section className="control-section">
            <h2>Slice (3D)</h2>
            <label className="toggle-eq">
              <input
                type="checkbox"
                checked={sliceEnabled}
                onChange={(e) => actions.setSliceEnabled(e.target.checked)}
              />
              Enable z-slab
            </label>
            <SliderRow label="z plane" value={sliceZ} min={-12} max={12} step={0.1} onChange={actions.setSliceZ} />
            <SliderRow
              label="Half-thickness"
              value={sliceHalfThick}
              min={0.05}
              max={2}
              step={0.05}
              onChange={actions.setSliceHalfThick}
            />
          </section>
        )}
      </aside>

      {!sidebarOpen && (
        <button
          type="button"
          className="sidebar-reopen"
          onClick={() => actions.setSidebarOpen(true)}
          aria-label="Open controls panel"
          aria-expanded={false}
          aria-controls="controls-drawer"
        >
          <span className="sidebar-reopen-chevron" aria-hidden>
            ›
          </span>
          <span className="sidebar-reopen-label">Controls</span>
        </button>
      )}
    </div>
  );
}

function SliderRow(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  fmt?: (v: number) => string;
  disabled?: boolean;
}) {
  const { label, value, min, max, step, onChange, fmt, disabled } = props;
  const text = fmt ? fmt(value) : String(value);
  return (
    <label className={`slider-row${disabled ? ' slider-row-disabled' : ''}`}>
      <span className="slider-label">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span className="slider-value tabular-nums">{text}</span>
    </label>
  );
}
