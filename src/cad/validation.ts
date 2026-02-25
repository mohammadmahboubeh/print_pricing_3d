import { LampParams, ValidationIssue } from '../ui/types';

const MIN_WALL_MM = 1.2;
const MIN_FEATURE_MM = 1.0;

export function validateLamp(params: LampParams): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (params.wallThicknessMm < MIN_WALL_MM) {
    issues.push({
      level: 'error',
      message: `Wall thickness ${params.wallThicknessMm.toFixed(2)}mm is below ${MIN_WALL_MM}mm`,
    });
  }

  if (params.featureSizeMm < MIN_FEATURE_MM) {
    issues.push({
      level: 'error',
      message: `Feature size ${params.featureSizeMm.toFixed(2)}mm is below ${MIN_FEATURE_MM}mm`,
    });
  }

  const minMargin = params.featureSizeMm * 1.5;
  if (params.marginTopMm < minMargin || params.marginBottomMm < minMargin) {
    issues.push({
      level: 'warning',
      message: `Margins should be at least ${minMargin.toFixed(1)}mm for the selected pattern density`,
    });
  }

  if (params.spacingMm < params.featureSizeMm * 0.6) {
    issues.push({
      level: 'warning',
      message: 'Spacing is very tight and may fuse during printing',
    });
  }

  if (params.shape === 'tapered' && Math.abs(params.topDiameterMm - params.bottomDiameterMm) < 4) {
    issues.push({
      level: 'warning',
      message: 'Tapered shape is nearly cylindrical; consider increasing diameter difference.',
    });
  }

  return issues;
}
