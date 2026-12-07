
import { describe, expect, it } from "vitest";

import {
  inverseDistanceWeighting,
} from "./idw";

const samples = [
  { x: -3, z: -2, value: 22 },
  { x: 3, z: -2, value: 28 },
  { x: 0, z: 3, value: 25 },
];

describe("Inverse Distance Weighting", () => {
  it("returns the exact measurement at a sensor location", () => {
    const result = inverseDistanceWeighting(
      { x: -3, z: -2 },
      samples
    );

    expect(result).toBe(22);
  });

  it("estimates a value between nearby measurements", () => {
    const result = inverseDistanceWeighting(
      { x: 0, z: 0 },
      samples
    );

    expect(result).not.toBeNull();
    expect(result!).toBeGreaterThanOrEqual(22);
    expect(result!).toBeLessThanOrEqual(28);
  });

  it("returns null when there are no samples", () => {
    expect(
      inverseDistanceWeighting({ x: 0, z: 0 }, [])
    ).toBeNull();
  });

  it("returns null when every sample is outside max distance", () => {
    expect(
      inverseDistanceWeighting(
        { x: 100, z: 100 },
        samples,
        { maxDistance: 1 }
      )
    ).toBeNull();
  });
});
