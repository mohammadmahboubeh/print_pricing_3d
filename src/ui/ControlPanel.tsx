import { ChangeEvent } from 'react';
import { LampParams } from './types';

interface ControlPanelProps {
  params: LampParams;
  presetNames: string[];
  onPreset: (name: string) => void;
  onChange: (next: LampParams) => void;
  onInteractionStart: () => void;
  onInteractionEnd: () => void;
}

const numberField = (
  label: string,
  key: keyof LampParams,
  min: number,
  max: number,
  step: number,
  params: LampParams,
  onInteractionStart: () => void,
  onInteractionEnd: () => void,
  onChange: (next: LampParams) => void,
) => (
  <label className="field" key={String(key)}>
    <span>{label}</span>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={params[key] as number}
      onMouseDown={onInteractionStart}
      onMouseUp={onInteractionEnd}
      onTouchStart={onInteractionStart}
      onTouchEnd={onInteractionEnd}
      onChange={(e) => onChange({ ...params, [key]: Number(e.target.value) })}
    />
    <input
      type="number"
      min={min}
      max={max}
      step={step}
      value={params[key] as number}
      onChange={(e: ChangeEvent<HTMLInputElement>) => onChange({ ...params, [key]: Number(e.target.value) })}
    />
  </label>
);

export function ControlPanel({ params, presetNames, onPreset, onChange, onInteractionStart, onInteractionEnd }: ControlPanelProps) {
  return (
    <aside className="panel left-panel">
      <h2>Lamp Controls</h2>
      <label className="field">
        <span>Presets</span>
        <select onChange={(e) => onPreset(e.target.value)}>
          <option value="">Custom</option>
          {presetNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Shape</span>
        <select value={params.shape} onChange={(e) => onChange({ ...params, shape: e.target.value as LampParams['shape'] })}>
          <option value="cylinder">Cylinder</option>
          <option value="tapered">Tapered Shade</option>
        </select>
      </label>

      {numberField('Height (mm)', 'heightMm', 80, 300, 1, params, onInteractionStart, onInteractionEnd, onChange)}
      {numberField('Top Diameter (mm)', 'topDiameterMm', 50, 200, 1, params, onInteractionStart, onInteractionEnd, onChange)}
      {numberField('Bottom Diameter (mm)', 'bottomDiameterMm', 50, 220, 1, params, onInteractionStart, onInteractionEnd, onChange)}
      {numberField('Wall Thickness (mm)', 'wallThicknessMm', 0.8, 4, 0.1, params, onInteractionStart, onInteractionEnd, onChange)}
      {numberField('Top Margin (mm)', 'marginTopMm', 4, 30, 0.5, params, onInteractionStart, onInteractionEnd, onChange)}
      {numberField('Bottom Margin (mm)', 'marginBottomMm', 4, 30, 0.5, params, onInteractionStart, onInteractionEnd, onChange)}

      <label className="field">
        <span>Pattern</span>
        <select value={params.patternType} onChange={(e) => onChange({ ...params, patternType: e.target.value as LampParams['patternType'] })}>
          <option value="dots">Dot Perforations</option>
          <option value="slots">Vertical Slots</option>
          <option value="spiral">Spiral Stacked Slots</option>
        </select>
      </label>

      {numberField('Feature Size (mm)', 'featureSizeMm', 0.6, 12, 0.1, params, onInteractionStart, onInteractionEnd, onChange)}
      {numberField('Spacing (mm)', 'spacingMm', 2, 20, 0.2, params, onInteractionStart, onInteractionEnd, onChange)}
      {numberField('Twist (deg)', 'twistDeg', 0, 720, 5, params, onInteractionStart, onInteractionEnd, onChange)}
    </aside>
  );
}
