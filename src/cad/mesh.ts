import * as THREE from 'three';
import { LampParams } from '../ui/types';

interface PatternMaskInput {
  y: number;
  angle: number;
  circumferenceMm: number;
  params: LampParams;
}

function radiusAtHeight(params: LampParams, y: number): number {
  if (params.shape === 'cylinder') {
    return params.bottomDiameterMm * 0.5;
  }
  const t = y / params.heightMm;
  const d = params.bottomDiameterMm + (params.topDiameterMm - params.bottomDiameterMm) * t;
  return d * 0.5;
}

function isPatternCut({ y, angle, circumferenceMm, params }: PatternMaskInput): boolean {
  if (y < params.marginBottomMm || y > params.heightMm - params.marginTopMm) return false;

  const arcMm = (angle / (Math.PI * 2)) * circumferenceMm;

  if (params.patternType === 'dots') {
    const gx = Math.round(arcMm / params.spacingMm);
    const gy = Math.round(y / params.spacingMm);
    const cx = gx * params.spacingMm;
    const cy = gy * params.spacingMm;
    const dx = arcMm - cx;
    const dy = y - cy;
    return Math.sqrt(dx * dx + dy * dy) <= params.featureSizeMm * 0.5;
  }

  if (params.patternType === 'slots') {
    const local = arcMm % params.spacingMm;
    return local <= params.featureSizeMm;
  }

  const spin = (y / params.heightMm) * THREE.MathUtils.degToRad(params.twistDeg);
  const localArc = (arcMm + spin * radiusAtHeight(params, y)) % params.spacingMm;
  const segmentPhase = (y % (params.spacingMm * 2)) / (params.spacingMm * 2);
  return localArc < params.featureSizeMm && segmentPhase < 0.75;
}

export function buildLampMesh(params: LampParams): THREE.BufferGeometry {
  const radialSegments = params.previewQuality === 'low' ? 40 : 96;
  const heightSegments = params.previewQuality === 'low' ? 40 : 140;

  const positions: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= heightSegments; iy += 1) {
    const y = (iy / heightSegments) * params.heightMm;
    const outerRadius = radiusAtHeight(params, y);

    for (let ir = 0; ir <= radialSegments; ir += 1) {
      const u = ir / radialSegments;
      const angle = u * Math.PI * 2;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      positions.push(outerRadius * c, y, outerRadius * s);
      const innerRadius = Math.max(outerRadius - params.wallThicknessMm, 0.2);
      positions.push(innerRadius * c, y, innerRadius * s);
    }
  }

  const ringStride = (radialSegments + 1) * 2;
  for (let iy = 0; iy < heightSegments; iy += 1) {
    const y = (iy / heightSegments) * params.heightMm;
    const circumference = Math.PI * 2 * radiusAtHeight(params, y);

    for (let ir = 0; ir < radialSegments; ir += 1) {
      const angle = (ir / radialSegments) * Math.PI * 2;
      if (isPatternCut({ y, angle, circumferenceMm: circumference, params })) {
        continue;
      }
      const a = iy * ringStride + ir * 2;
      const b = a + 2;
      const c = a + ringStride;
      const d = c + 2;

      indices.push(a, c, b, b, c, d);
      indices.push(a + 1, b + 1, c + 1, b + 1, d + 1, c + 1);
      indices.push(a, a + 1, c, c, a + 1, c + 1);
      indices.push(b, d, b + 1, b + 1, d, d + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
