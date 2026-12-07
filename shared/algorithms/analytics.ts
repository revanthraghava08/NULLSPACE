
import { euclideanDistance2D } from "./distance";
import type { SpatialPoint2D } from "./distance";

export interface AnalyticsSample extends SpatialPoint2D {
  id: string;
  value: number;
}

export interface StatisticalSummary {
  count: number;
  mean: number | null;
  median: number | null;
  min: number | null;
  max: number | null;
  standardDeviation: number | null;
}

export interface AnomalyResult {
  id: string;
  value: number;
  zScore: number;
}

export interface CoverageResult {
  totalPoints: number;
  coveredPoints: number;
  coveragePercentage: number;
}

// 1. Descriptive statistics
export function calculateStatistics(
  values: number[]
): StatisticalSummary {
  if (values.length === 0) {
    return {
      count: 0,
      mean: null,
      median: null,
      min: null,
      max: null,
      standardDeviation: null,
    };
  }

  if (!values.every(Number.isFinite)) {
    throw new Error("All values must be finite numbers.");
  }

  const sorted = [...values].sort((a, b) => a - b);

  const mean =
    values.reduce((sum, value) => sum + value, 0) /
    values.length;

  const middle = Math.floor(sorted.length / 2);

  const median =
    sorted.length % 2 === 0
      ? (sorted[middle - 1] + sorted[middle]) / 2
      : sorted[middle];

  const variance =
    values.reduce(
      (sum, value) => sum + Math.pow(value - mean, 2),
      0
    ) / values.length;

  return {
    count: values.length,
    mean,
    median,
    min: sorted[0],
    max: sorted[sorted.length - 1],
    standardDeviation: Math.sqrt(variance),
  };
}

// 2. Z-score anomaly detection
export function detectZScoreAnomalies(
  samples: AnalyticsSample[],
  threshold = 2
): AnomalyResult[] {
  if (threshold <= 0) {
    throw new Error("Threshold must be greater than zero.");
  }

  if (samples.length < 2) {
    return [];
  }

  const values = samples.map((sample) => sample.value);

  if (!values.every(Number.isFinite)) {
    throw new Error("Sample values must be finite numbers.");
  }

  const statistics = calculateStatistics(values);

  if (
    statistics.mean === null ||
    statistics.standardDeviation === null ||
    statistics.standardDeviation === 0
  ) {
    return [];
  }

  return samples
    .map((sample) => ({
      id: sample.id,
      value: sample.value,
      zScore:
        (sample.value - statistics.mean!) /
        statistics.standardDeviation!,
    }))
    .filter((result) => Math.abs(result.zScore) >= threshold);
}

// 3. Estimate floor sensor coverage
export function calculateSensorCoverage(
  width: number,
  depth: number,
  sensors: SpatialPoint2D[],
  coverageRadius: number,
  gridSpacing = 0.5
): CoverageResult {
  if (
    width <= 0 ||
    depth <= 0 ||
    coverageRadius < 0 ||
    gridSpacing <= 0
  ) {
    throw new Error("Invalid room or coverage dimensions.");
  }

  const columns = Math.ceil(width / gridSpacing);
  const rows = Math.ceil(depth / gridSpacing);

  let totalPoints = 0;
  let coveredPoints = 0;

  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const x =
        -width / 2 + (column / columns) * width;

      const z =
        -depth / 2 + (row / rows) * depth;

      totalPoints++;

      const isCovered = sensors.some((sensor) => {
        return (
          euclideanDistance2D({ x, z }, sensor) <=
          coverageRadius
        );
      });

      if (isCovered) {
        coveredPoints++;
      }
    }
  }

  return {
    totalPoints,
    coveredPoints,
    coveragePercentage:
      (coveredPoints / totalPoints) * 100,
  };
}
