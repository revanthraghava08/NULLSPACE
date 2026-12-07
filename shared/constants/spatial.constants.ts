
export const SPATIAL_CONFIG = {
  DEFAULT_GRID_RESOLUTION: 0.5,
  DEFAULT_INTERPOLATION_POWER: 2,
  DEFAULT_SENSOR_HEIGHT: 1.5,
  MIN_GRID_RESOLUTION: 0.1,
  MAX_GRID_RESOLUTION: 2,
} as const;

export const COORDINATE_SYSTEM = {
  X: "width",
  Y: "height",
  Z: "depth",
  FLOOR_LEVEL: 0,
} as const;
