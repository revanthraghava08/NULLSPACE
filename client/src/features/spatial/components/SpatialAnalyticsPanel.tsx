
import { useSpatialAnalytics } from "../hooks/useSpatialAnalytics";

import { useSpatialStore } from "../../../stores/spatial.store";

import { calculateSensorCoverage } from "@nullspace/shared";

interface Props {
  width: number;
  depth: number;
}

function SpatialAnalyticsPanel({ width, depth }: Props) {
  const analytics = useSpatialAnalytics();

  const sensors = useSpatialStore((state) => state.sensors);

  const coverage = calculateSensorCoverage(
    width,
    depth,
    sensors.map((sensor) => ({
      x: sensor.position.x,
      z: sensor.position.z,
    })),
    3
  );

  const { temperatureStats, humidityStats, anomalies } =
    analytics;

  return (
    <section className="analytics-panel">
      <h2>Spatial Analytics</h2>

      <div className="analytics-grid">
        <article className="analytics-card">
          <span>Average Temperature</span>
          <strong>
            {temperatureStats.mean?.toFixed(1) ?? "--"}°C
          </strong>
        </article>

        <article className="analytics-card">
          <span>Average Humidity</span>
          <strong>
            {humidityStats.mean?.toFixed(1) ?? "--"}%
          </strong>
        </article>

        <article className="analytics-card">
          <span>Sensor Coverage</span>
          <strong>
            {coverage.coveragePercentage.toFixed(1)}%
          </strong>
        </article>

        <article className="analytics-card">
          <span>Temperature Anomalies</span>
          <strong className={anomalies.length ? "alert-value" : ""}>
            {anomalies.length}
          </strong>
        </article>
      </div>

      <div className="analytics-details">
        <p>
          Total sensors: <strong>{analytics.totalSensors}</strong>
        </p>

        <p>
          Temperature sensors:{" "}
          <strong>{analytics.temperatureSensorCount}</strong>
        </p>

        <p>
          Humidity sensors:{" "}
          <strong>{analytics.humiditySensorCount}</strong>
        </p>

        <p>
          Temperature range:{" "}
          <strong>
            {temperatureStats.min?.toFixed(1) ?? "--"}°C
            {" – "}
            {temperatureStats.max?.toFixed(1) ?? "--"}°C
          </strong>
        </p>
      </div>

      {anomalies.length > 0 && (
        <div className="analytics-alert">
          <strong>Unusual temperature readings detected</strong>

          {anomalies.map((anomaly) => (
            <p key={anomaly.id}>
              Sensor {anomaly.id}: {anomaly.value.toFixed(1)}°C
              {" (Z-score: "}
              {anomaly.zScore.toFixed(2)}
              {")"}
            </p>
          ))}
        </div>
      )}
    </section>
  );
}

export default SpatialAnalyticsPanel;
