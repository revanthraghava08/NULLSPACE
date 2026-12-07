
import type { SensorType } from "@nullspace/shared";

interface SensorSimulationConfig {
  initial: number;
  min: number;
  max: number;
  step: number;
  integer?: boolean;
}

const SENSOR_CONFIG: Record<SensorType, SensorSimulationConfig> = {
  temperature: {
    initial: 24,
    min: 18,
    max: 32,
    step: 0.5,
  },
  humidity: {
    initial: 50,
    min: 30,
    max: 70,
    step: 2,
  },
  noise: {
    initial: 40,
    min: 25,
    max: 75,
    step: 4,
  },
  light: {
    initial: 400,
    min: 100,
    max: 800,
    step: 35,
  },
  air_quality: {
    initial: 600,
    min: 400,
    max: 1500,
    step: 40,
  },
  wifi_signal: {
    initial: -55,
    min: -90,
    max: -30,
    step: 3,
  },
  occupancy: {
    initial: 2,
    min: 0,
    max: 12,
    step: 1,
    integer: true,
  },
};

export function getInitialReading(type: SensorType): number {
  return SENSOR_CONFIG[type].initial;
}

export function simulateSensorReading(
  type: SensorType,
  currentValue: number
): number {
  const config = SENSOR_CONFIG[type];

  // Generate a gradual change in either direction.
  const change = (Math.random() * 2 - 1) * config.step;

  const nextValue = Math.max(
    config.min,
    Math.min(config.max, currentValue + change)
  );

  return config.integer
    ? Math.round(nextValue)
    : Number(nextValue.toFixed(1));
}
