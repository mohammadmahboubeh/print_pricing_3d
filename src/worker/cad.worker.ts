/// <reference lib="webworker" />
import { buildLampMesh } from '../cad/mesh';
import { geometryToBinaryStl } from '../cad/stl';
import { validateLamp } from '../cad/validation';
import { CadResponse, LampParams } from '../ui/types';

let openCascadeReady: Promise<unknown> | null = null;

async function ensureOpenCascadeLoaded() {
  if (!openCascadeReady) {
    openCascadeReady = import('opencascade.js' as string).catch(() => null);
  }
  return openCascadeReady;
}

self.onmessage = async (event: MessageEvent<LampParams>) => {
  const params = event.data;
  await ensureOpenCascadeLoaded();

  const geometry = buildLampMesh(params);
  const positionAttr = geometry.attributes.position.array as Float32Array;
  const indexAttr = geometry.index?.array as Uint16Array | Uint32Array;

  const vertices = new Float32Array(positionAttr);
  const indices = new Uint32Array(indexAttr ?? []);

  const estimatedVolumeMm3 = Math.PI * Math.pow(params.bottomDiameterMm * 0.5, 2) * params.heightMm * 0.12;

  const response: CadResponse = {
    vertices,
    indices,
    stlBinary: geometryToBinaryStl(geometry),
    stats: {
      outerHeightMm: params.heightMm,
      maxDiameterMm: Math.max(params.topDiameterMm, params.bottomDiameterMm),
      estimatedVolumeMm3,
      pieceCount: 1,
      validation: validateLamp(params),
    },
  };

  const transferables: Transferable[] = [response.vertices.buffer, response.indices.buffer, response.stlBinary];
  self.postMessage(response, transferables);
};
