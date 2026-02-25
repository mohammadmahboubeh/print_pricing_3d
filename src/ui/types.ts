export type LampShape = 'cylinder' | 'tapered';
export type PatternType = 'dots' | 'slots' | 'spiral';

export interface LampParams {
  shape: LampShape;
  heightMm: number;
  topDiameterMm: number;
  bottomDiameterMm: number;
  wallThicknessMm: number;
  marginTopMm: number;
  marginBottomMm: number;
  patternType: PatternType;
  featureSizeMm: number;
  spacingMm: number;
  twistDeg: number;
  previewQuality: 'low' | 'high';
}

export interface ValidationIssue {
  level: 'warning' | 'error';
  message: string;
}

export interface LampStats {
  outerHeightMm: number;
  maxDiameterMm: number;
  estimatedVolumeMm3: number;
  pieceCount: number;
  validation: ValidationIssue[];
}

export interface CadResponse {
  vertices: Float32Array;
  indices: Uint32Array;
  stlBinary: ArrayBuffer;
  stats: LampStats;
}
