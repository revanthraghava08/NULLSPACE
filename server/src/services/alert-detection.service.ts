
import {
  SENSOR_THRESHOLDS,
  type SensorType,
  type AlertSeverity,
  type AlertType,
} from "@nullspace/shared";

import {
  upsertSensorAlert,
  resolveSensorAlert,
} from "./alert.service";
import { evaluateStatisticalAnomaly } from "./anomaly-detection.service";

interface SensorReadingInput {
  sensorId: string;
  projectId: string;
  spaceId: string;
  sensorName: string;
  sensorType: SensorType;
  unit: string;
  value: number;
  recordedAt: Date;
}

interface ThresholdViolation {
  type: AlertType;
  severity: AlertSeverity;
  thresholdValue: number;
  message: string;
}

function detectThresholdViolation(
  sensorType: SensorType,
  value: number,
  unit: string
): ThresholdViolation | null {
  const thresholds = SENSOR_THRESHOLDS[sensorType];

  // Check critical upper limit first.
  if (
    thresholds.criticalMax !== undefined &&
    value > thresholds.criticalMax
  ) {
    return {
      type: "threshold_exceeded",
      severity: "critical",
      thresholdValue: thresholds.criticalMax,
      message: `${sensorType} reading is critically high: ${value} ${unit}`,
    };
  }

  // Check warning upper limit.
  if (
    thresholds.warningMax !== undefined &&
    value > thresholds.warningMax
  ) {
    return {
      type: "threshold_exceeded",
      severity: "warning",
      thresholdValue: thresholds.warningMax,
      message: `${sensorType} reading is above the warning limit: ${value} ${unit}`,
    };
  }

  // Check critical lower limit.
  if (
    thresholds.criticalMin !== undefined &&
    value < thresholds.criticalMin
  ) {
    return {
      type: "threshold_below",
      severity: "critical",
      thresholdValue: thresholds.criticalMin,
      message: `${sensorType} reading is critically low: ${value} ${unit}`,
    };
  }

  // Check warning lower limit.
  if (
    thresholds.warningMin !== undefined &&
    value < thresholds.warningMin
  ) {
    return {
      type: "threshold_below",
      severity: "warning",
      thresholdValue: thresholds.warningMin,
      message: `${sensorType} reading is below the warning limit: ${value} ${unit}`,
    };
  }

  return null;
}


export async function evaluateSensorReading(
  reading: SensorReadingInput
) {
  if (!Number.isFinite(reading.value)) {
    throw new Error("Sensor reading must be a finite number");
  }

  const violation = detectThresholdViolation(
    reading.sensorType,
    reading.value,
    reading.unit
  );

  let thresholdAlert = null;

  if (!violation) {
    await Promise.all([
      resolveSensorAlert(
        reading.sensorId,
        "threshold_exceeded",
        "threshold"
      ),
      resolveSensorAlert(
        reading.sensorId,
        "threshold_below",
        "threshold"
      ),
    ]);
  } else {
    const oppositeType: AlertType =
      violation.type === "threshold_exceeded"
        ? "threshold_below"
        : "threshold_exceeded";

    await resolveSensorAlert(
      reading.sensorId,
      oppositeType,
      "threshold"
    );

    thresholdAlert = await upsertSensorAlert({
      sensorId: reading.sensorId,
      projectId: reading.projectId,
      spaceId: reading.spaceId,
      sensorName: reading.sensorName,
      sensorType: reading.sensorType,
      unit: reading.unit,
      type: violation.type,
      source: "threshold",
      severity: violation.severity,
      message: violation.message,
      observedValue: reading.value,
      thresholdValue: violation.thresholdValue,
    });
  }

  const anomalyAlert = await evaluateStatisticalAnomaly(reading);

  return {
    thresholdAlert,
    anomalyAlert,
  };
}