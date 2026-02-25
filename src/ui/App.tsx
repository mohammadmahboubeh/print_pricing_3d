import { useEffect, useMemo, useRef, useState } from 'react';
import { CadWorkerClient } from '../cad/workerClient';
import { useDebouncedValue } from '../utils/debounce';
import { LampViewer } from '../viewer/LampViewer';
import { ControlPanel } from './ControlPanel';
import { defaultPreset, presets } from './presets';
import { CadResponse, LampParams, LampStats } from './types';
import { StatsPanel } from './StatsPanel';

export function App() {
  const [params, setParams] = useState<LampParams>(defaultPreset);
  const [busy, setBusy] = useState(false);
  const [vertices, setVertices] = useState<Float32Array | null>(null);
  const [indices, setIndices] = useState<Uint32Array | null>(null);
  const [stats, setStats] = useState<LampStats | null>(null);
  const [stlBinary, setStlBinary] = useState<ArrayBuffer | null>(null);
  const [xray, setXray] = useState(false);
  const [explode, setExplode] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const workerRef = useRef<CadWorkerClient | null>(null);
  const debounced = useDebouncedValue(params, 180);

  useEffect(() => {
    workerRef.current = new CadWorkerClient();
    return () => workerRef.current?.dispose();
  }, []);

  useEffect(() => {
    if (!workerRef.current) return;
    const request = { ...debounced, previewQuality: isDragging ? 'low' : 'high' } as LampParams;

    setBusy(true);
    workerRef.current.generate(request).then((result: CadResponse) => {
      setVertices(result.vertices);
      setIndices(result.indices);
      setStats(result.stats);
      setStlBinary(result.stlBinary);
      setBusy(false);
    });
  }, [debounced, isDragging]);

  const presetNames = useMemo(() => Object.keys(presets), []);

  const exportStl = () => {
    if (!stlBinary) return;
    const blob = new Blob([stlBinary], { type: 'model/stl' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lamp-shade-mm-binary.stl';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-shell">
      <ControlPanel
        params={params}
        presetNames={presetNames}
        onPreset={(name) => name && setParams(presets[name])}
        onChange={setParams}
        onInteractionStart={() => setIsDragging(true)}
        onInteractionEnd={() => setIsDragging(false)}
      />

      <main className="viewer-panel">
        <header>
          <h1>In-browser Parametric Lamp Designer</h1>
          <p>OpenCascade-ready worker CAD pipeline, mm units, and binary STL export.</p>
        </header>
        <LampViewer vertices={vertices} indices={indices} xray={xray} explode={explode} />
      </main>

      <StatsPanel
        stats={stats}
        busy={busy}
        onExportStl={exportStl}
        xray={xray}
        explode={explode}
        onXrayToggle={() => setXray((v) => !v)}
        onExplodeChange={setExplode}
      />
    </div>
  );
}
