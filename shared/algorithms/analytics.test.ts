
import { describe, expect, it } from "vitest";

import {
  calculateStatistics,
  detectZScoreAnomalies,
  calculateSensorCoverage,
} from "./analytics";

describe("Spatial Analytics", () => {
  it("calculates descriptive statistics", () => {
    const result = calculateStatistics([10, 20, 30, 40, 50]);

    expect(result.count).toBe(5);
    expect(result.mean).toBe(30);
    expect(result.median).toBe(30);
    expect(result.min).toBe(10);
    expect(result.max).toBe(50);
  });

  it("handles an empty dataset", () => {
    const result = calculateStatistics([]);

    expect(result.count).toBe(0);
    expect(result.mean).toBeNull();
  });

  it("detects an unusual sensor reading", () => {
    const samples = [
      { id: "s1", x: 0, z: 0, value: 20 },
      { id: "s2", x: 1, z: 0, value: 21 },
      { id: "s3", x: 2, z: 0, value: 20 },
      { id: "s4", x: 3, z: 0, value: 22 },
      { id: "s5", x: 4, z: 0, value: 100 },
    ];

    const result = detectZScoreAnomalies(samples, 1.5);

    expect(result.length).toBe(1);
    expect(result[0].id).toBe("s5");
  });

  it("returns no anomalies when all readings are identical", () => {
    const samples = [
      { id: "s1", x: 0, z: 0, value: 25 },
      { id: "s2", x: 1, z: 0, value: 25 },
      { id: "s3", x: 2, z: 0, value: 25 },
    ];

    expect(detectZScoreAnomalies(samples)).toEqual([]);
  });

  it("calculates complete coverage with a sufficiently large radius", () => {
    const result = calculateSensorCoverage(
      10,
      10,
      [{ x: 0, z: 0 }],
      20
    );

    expect(result.coveragePercentage).toBe(100);
  });

  it("calculates zero coverage without sensors", () => {
    const result = calculateSensorCoverage(
      10,
      10,
      [],
      3
    );

    expect(result.coveragePercentage).toBe(0);
  });
});
