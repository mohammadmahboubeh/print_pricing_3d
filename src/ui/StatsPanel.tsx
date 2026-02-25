import { LampStats } from './types';

interface StatsPanelProps {
  stats: LampStats | null;
  busy: boolean;
  onExportStl: () => void;
  xray: boolean;
  explode: number;
  onXrayToggle: () => void;
  onExplodeChange: (value: number) => void;
}

export function StatsPanel({ stats, busy, onExportStl, xray, explode, onXrayToggle, onExplodeChange }: StatsPanelProps) {
  return (
    <aside className="panel right-panel">
      <h2>Model Stats</h2>
      <button onClick={onExportStl} disabled={!stats || busy}>
        Download STL (binary, mm)
      </button>

      <label className="inline-control">
        <input type="checkbox" checked={xray} onChange={onXrayToggle} />
        X-ray mode
      </label>

      <label className="field">
        <span>Explode View</span>
        <input type="range" min={0} max={10} step={1} value={explode} onChange={(e) => onExplodeChange(Number(e.target.value))} />
      </label>

      {busy && <p>Generating CAD...</p>}
      {!busy && stats && (
        <>
          <ul className="stats-list">
            <li>Height: {stats.outerHeightMm.toFixed(1)} mm</li>
            <li>Max Diameter: {stats.maxDiameterMm.toFixed(1)} mm</li>
            <li>Volume (est): {Math.round(stats.estimatedVolumeMm3 / 1000)} cm³</li>
            <li>Piece Count: {stats.pieceCount}</li>
          </ul>
          <h3>Validation</h3>
          <ul className="validation-list">
            {stats.validation.length === 0 && <li className="ok">No warnings</li>}
            {stats.validation.map((issue, idx) => (
              <li key={idx} className={issue.level}>
                [{issue.level}] {issue.message}
              </li>
            ))}
          </ul>
        </>
      )}
    </aside>
  );
}
