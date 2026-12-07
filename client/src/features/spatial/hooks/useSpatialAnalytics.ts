
import { useMemo } from "react";

import {
  calculateStatistics,
  detectZScoreAnomalies,
} from "@nullspace/shared";

import { useSpatialStore } from "../../../stores/spatial.store";

export function useSpatialAnalytics() {
  const sensors = useSpatialStore((state) => state.sensors);

  return useMemo(() => {
    const temperatureSensors = sensors.filter(
      (sensor) => sensor.type === "temperature"
    );

    const humiditySensors = sensors.filter(
      (sensor) => sensor.type === "humidity"
    );

    const temperatureStats = calculateStatistics(
      temperatureSensors.map((sensor) => sensor.value)
    );

    const humidityStats = calculateStatistics(
      humiditySensors.map((sensor) => sensor.value)
    );

    const anomalies = detectZScoreAnomalies(
      temperatureSensors.map((sensor) => ({
        id: sensor.id,
        x: sensor.position.x,
        z: sensor.position.z,
        value: sensor.value,
      }))
    );

    return {
      temperatureStats,
      humidityStats,
      anomalies,
      totalSensors: sensors.length,
      temperatureSensorCount: temperatureSensors.length,
      humiditySensorCount: humiditySensors.length,
    };
  }, [sensors]);
}
