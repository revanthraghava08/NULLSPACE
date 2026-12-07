
import type { SensorType } from "../types";

export interface SensorThreshold {
  warningMin?: number;
  warningMax?: number;
  criticalMin?: number;
  criticalMax?: number;
}

export const SENSOR_THRESHOLDS: Record<
  SensorType,
  SensorThreshold
> = {
  temperature: {
    warningMin: 16,
    warningMax: 30,
    criticalMin: 10,
    criticalMax: 35,
  },

  humidity: {
    warningMin: 30,
    warningMax: 65,
    criticalMin: 20,
    criticalMax: 80,
  },

  noise: {
    warningMax: 70,
    criticalMax: 85,
  },

  light: {
    warningMin: 100,
    warningMax: 1000,
    criticalMin: 50,
    criticalMax: 1500,
  },

  air_quality: {
    warningMax: 1000,
    criticalMax: 2000,
  },

  wifi_signal: {
    warningMin: -75,
    criticalMin: -85,
  },

  occupancy: {
    warningMax: 8,
    criticalMax: 12,
  },
};
