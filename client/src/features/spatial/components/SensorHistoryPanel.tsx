
import { useEffect, useMemo, useState } from "react";
import type { Measurement } from "@nullspace/shared";
import { getMeasurementsBySensor } from "../../../services/measurement.api";

interface Props {
  sensorId: string;
  sensorName: string;
  unit: string;
}

function SensorHistoryPanel({ sensorId, sensorName, unit }: Props) {
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const fetchHistory = async () => {
      try {
        const data = await getMeasurementsBySensor(sensorId, 100);

        if (active) {
          setMeasurements(data);
          setError(null);
          setIsLoading(false);
        }
      } catch {
        if (active) {
          setError("Unable to load measurement history.");
          setIsLoading(false);
        }
      }
    };

    setMeasurements([]);
    setIsLoading(true);
    setError(null);

    void fetchHistory();

    const intervalId = window.setInterval(() => {
      void fetchHistory();
    }, 10000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [sensorId]);

  const history = useMemo(
    () =>
      [...measurements].sort(
        (a, b) =>
          new Date(a.recordedAt).getTime() -
          new Date(b.recordedAt).getTime()
      ),
    [measurements]
  );

  const statistics = useMemo(() => {
    const values = history.map((item) => item.value);

    if (values.length === 0) {
      return { min: null, max: null, average: null };
    }

    return {
      min: Math.min(...values),
      max: Math.max(...values),
      average:
        values.reduce((sum, value) => sum + value, 0) /
        values.length,
    };
  }, [history]);

  const chartPoints = useMemo(() => {
    if (history.length === 0) return [];

    const values = history.map((item) => item.value);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const range = maxValue - minValue || 1;

    return history.map((item, index) => {
      const x =
        history.length === 1
          ? 300
          : 35 + (index / (history.length - 1)) * 530;

      const y =
        180 - ((item.value - minValue) / range) * 150;

      return { x, y, value: item.value };
    });
  }, [history]);

  const linePoints = chartPoints
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  return (
    <section className="sensor-history">
      <div className="sensor-history-header">
        <div>
          <h3>Measurement History</h3>
          <p>{sensorName}</p>
        </div>
        <span>{history.length} records</span>
      </div>

      {isLoading ? (
        <p className="history-message">Loading measurements...</p>
      ) : error ? (
        <p className="history-error">{error}</p>
      ) : history.length === 0 ? (
        <p className="history-message">
          No historical measurements available yet.
        </p>
      ) : (
        <>
          <div className="history-chart">
            <svg
              viewBox="0 0 600 220"
              role="img"
              aria-label={`Measurement history chart for ${sensorName}`}
            >
              {[30, 80, 130, 180].map((y) => (
                <line
                  key={y}
                  x1="35"
                  y1={y}
                  x2="565"
                  y2={y}
                  className="chart-grid-line"
                />
              ))}

              <polyline
                points={linePoints}
                className="chart-line"
              />

              {chartPoints.map((point, index) => (
                <circle
                  key={index}
                  cx={point.x}
                  cy={point.y}
                  r="3"
                  className="chart-point"
                >
                  <title>
                    {point.value.toFixed(2)} {unit}
                  </title>
                </circle>
              ))}
            </svg>
          </div>

          <div className="history-chart-labels">
            <span>
              {new Date(history[0].recordedAt).toLocaleTimeString()}
            </span>
            <span>
              {new Date(
                history[history.length - 1].recordedAt
              ).toLocaleTimeString()}
            </span>
          </div>

          <div className="history-statistics">
            <article>
              <span>Minimum</span>
              <strong>
                {statistics.min?.toFixed(2)} {unit}
              </strong>
            </article>

            <article>
              <span>Maximum</span>
              <strong>
                {statistics.max?.toFixed(2)} {unit}
              </strong>
            </article>

            <article>
              <span>Average</span>
              <strong>
                {statistics.average?.toFixed(2)} {unit}
              </strong>
            </article>
          </div>
        </>
      )}
    </section>
  );
}

export default SensorHistoryPanel;
