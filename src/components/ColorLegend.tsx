type Props = {
  rhoMin: number;
  rhoMax: number;
};

export function ColorLegend({ rhoMin, rhoMax }: Props) {
  return (
    <div className="color-legend">
      <span className="legend-cap">|ψ|²</span>
      <div className="legend-bar" />
      <div className="legend-ticks">
        <span className="tabular-nums">{rhoMin.toExponential(2)}</span>
        <span className="tabular-nums">{rhoMax.toExponential(2)}</span>
      </div>
    </div>
  );
}
