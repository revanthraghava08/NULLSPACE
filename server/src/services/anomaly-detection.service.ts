
import Measurement from "../models/Measurement.model";
import type {
  AlertSeverity,
  SensorType,
} from "@nullspace/shared";

import {
  upsertSensorAlert,
  resolveSensorAlert,
} from "./alert.service";

const MINIMUM_SAMPLES = 10;
const HISTORY_LIMIT = 30;
const Z_SCORE_THRESHOLD = 3;

interface AnomalyReadingInput {
  sensorId: string;
  projectId: string;
  spaceId: string;
  sensorName: string;
  sensorType: SensorType;
  unit: string;
  value: number;
  recordedAt: Date;
}

interface StatisticalBaseline {
  mean: number;
  standardDeviation: number;
  sampleCount: number;
}

function calculateBaseline(
  values: number[]
): StatisticalBaseline | null {
  if (values.length < MINIMUM_SAMPLES) {
    return null;
  }

  const mean =
    values.reduce((sum, value) => sum + value, 0) /
    values.length;

  const squaredDifferences = values.map(
    (value) => Math.pow(value - mean, 2)
  );

  // Sample standard deviation (n - 1).
  const variance =
    squaredDifferences.reduce((sum, value) => sum + value, 0) /
    (values.length - 1);

  const standardDeviation = Math.sqrt(variance);

  if (
    !Number.isFinite(mean) ||
    !Number.isFinite(standardDeviation) ||
    standardDeviation <= Number.EPSILON
  ) {
    return null;
  }

  return {
    mean,
    standardDeviation,
    sampleCount: values.length,
  };
}

export async function evaluateStatisticalAnomaly(
  reading: AnomalyReadingInput
) {
  if (
    !Number.isFinite(reading.value) ||
    Number.isNaN(reading.recordedAt.getTime())
  ) {
    throw new Error("Invalid reading supplied for anomaly detection");
  }

  // Only use measurements recorded before the current reading.
  const historicalMeasurements = await Measurement.find({
    sensorId: reading.sensorId,
    recordedAt: {
      $lt: reading.recordedAt,
    },
  })
    .sort({ recordedAt: -1 })
    .limit(HISTORY_LIMIT)
    .select({ value: 1, _id: 0 })
    .lean();

  const historicalValues = historicalMeasurements
    .map((measurement) => measurement.value)
    .filter(Number.isFinite);

  const baseline = calculateBaseline(historicalValues);

  if (!baseline) {
    return resolveSensorAlert(
      reading.sensorId,
      "statistical_anomaly",
      "anomaly"
    );
  }

  const zScore =
    (reading.value - baseline.mean) /
    baseline.standardDeviation;

  const isAnomaly =
    Math.abs(zScore) >= Z_SCORE_THRESHOLD;

  if (!isAnomaly) {
    return resolveSensorAlert(
      reading.sensorId,
      "statistical_anomaly",
      "anomaly"
    );
  }

  const severity: AlertSeverity =
    Math.abs(zScore) >= 5 ? "critical" : "warning";

  const direction =
    zScore > 0 ? "higher" : "lower";

  const message =
    `${reading.sensorType} reading is unusually ${direction} ` +
    `than its historical baseline. ` +
    `Observed: ${reading.value} ${reading.unit}, ` +
    `average: ${baseline.mean.toFixed(2)} ${reading.unit}, ` +
    `Z-score: ${zScore.toFixed(2)}.`;

  return upsertSensorAlert({
    sensorId: reading.sensorId,
    projectId: reading.projectId,
    spaceId: reading.spaceId,
    sensorName: reading.sensorName,
    sensorType: reading.sensorType,
    unit: reading.unit,
    type: "statistical_anomaly",
    source: "anomaly",
    severity,
    message,
    observedValue: reading.value,
  });
}
