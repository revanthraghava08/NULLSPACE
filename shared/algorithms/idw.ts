
import { euclideanDistance2D } from "./distance";
import type { SpatialPoint2D } from "./distance";

export interface SpatialSample extends SpatialPoint2D {
  value: number;
}

export interface IDWOptions {
  power?: number;
  maxDistance?: number;
}

export function inverseDistanceWeighting(
  target: SpatialPoint2D,
  samples: SpatialSample[],
  options: IDWOptions = {}
): number | null {
  const {
    power = 2,
    maxDistance = Infinity,
  } = options;

  if (samples.length === 0) {
    return null;
  }

  if (power <= 0) {
    throw new Error("IDW power must be greater than zero.");
  }

  let weightedSum = 0;
  let totalWeight = 0;

  for (const sample of samples) {
    const distance = euclideanDistance2D(target, sample);

    // Exact sensor location: return its actual measurement.
    if (distance < 1e-10) {
      return sample.value;
    }

    if (distance > maxDistance) {
      continue;
    }

    const weight = 1 / Math.pow(distance, power);

    weightedSum += sample.value * weight;
    totalWeight += weight;
  }

  if (totalWeight === 0) {
    return null;
  }

  return weightedSum / totalWeight;
}
