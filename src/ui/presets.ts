import { LampParams } from './types';

export const defaultPreset: LampParams = {
  shape: 'cylinder',
  heightMm: 170,
  topDiameterMm: 120,
  bottomDiameterMm: 120,
  wallThicknessMm: 1.8,
  marginTopMm: 12,
  marginBottomMm: 12,
  patternType: 'dots',
  featureSizeMm: 3,
  spacingMm: 6,
  twistDeg: 220,
  previewQuality: 'high',
};

export const presets: Record<string, LampParams> = {
  'Soft Glow': defaultPreset,
  'Tall Spiral': {
    ...defaultPreset,
    shape: 'tapered',
    topDiameterMm: 88,
    bottomDiameterMm: 140,
    patternType: 'spiral',
    featureSizeMm: 2.2,
    spacingMm: 7,
    twistDeg: 420,
  },
  'Linear Slots': {
    ...defaultPreset,
    shape: 'tapered',
    topDiameterMm: 100,
    bottomDiameterMm: 130,
    patternType: 'slots',
    wallThicknessMm: 2.2,
    featureSizeMm: 2.5,
    spacingMm: 8,
  },
};
