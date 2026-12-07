
import type { SensorType } from "../types";

export const SENSOR_TYPES = [
  "temperature",
  "humidity",
  "noise",
  "light",
  "air_quality",
  "wifi_signal",
  "occupancy",
] as const satisfies readonly SensorType[];

export const SENSOR_UNITS: Record<SensorType, string> = {
  temperature: "°C",
  humidity: "%",
  noise: "dB",
  light: "lux",
  air_quality: "ppm",
  wifi_signal: "dBm",
  occupancy: "people",
};

export const SENSOR_LABELS: Record<SensorType, string> = {
  temperature: "Temperature",
  humidity: "Humidity",
  noise: "Noise",
  light: "Light Intensity",
  air_quality: "Air Quality",
  wifi_signal: "Wi-Fi Signal",
  occupancy: "Occupancy",
};
