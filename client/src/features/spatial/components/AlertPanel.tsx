
import { useState } from "react";
import type { Alert, AlertStatus } from "@nullspace/shared";
import { useSpatialStore } from "../../../stores/spatial.store";
import "./AlertPanel.css";

type AlertFilter = "all" | AlertStatus;

function formatAlertTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown time";
  }

  return date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function AlertPanel() {
  const [filter, setFilter] = useState<AlertFilter>("all");

  const alerts = useSpatialStore((state) => state.alerts);
  const isLoading = useSpatialStore((state) => state.isLoadingAlerts);
  const isAcknowledging = useSpatialStore(
    (state) => state.isAcknowledgingAlert
  );
  const error = useSpatialStore((state) => state.alertError);
  const acknowledgeAlert = useSpatialStore(
    (state) => state.acknowledgeAlert
  );

  const activeCount = alerts.filter(
    (alert) => alert.status === "active"
  ).length;

  const criticalCount = alerts.filter(
    (alert) =>
      alert.status !== "resolved" &&
      alert.severity === "critical"
  ).length;

  const filteredAlerts =
    filter === "all"
      ? alerts
      : alerts.filter((alert) => alert.status === filter);

  const handleAcknowledge = (alert: Alert) => {
    void acknowledgeAlert(alert._id);
  };

  return (
    <section className="alert-panel">
      <div className="alert-panel-header">
        <div>
          <h2>Alert Center</h2>
          <p>Spatial environment monitoring</p>
        </div>

        <span className="alert-total">{alerts.length}</span>
      </div>

      <div className="alert-summary">
        <div className="alert-summary-card">
          <span>Active</span>
          <strong>{activeCount}</strong>
        </div>

        <div className="alert-summary-card critical">
          <span>Critical</span>
          <strong>{criticalCount}</strong>
        </div>
      </div>

      <div className="alert-filters">
        {(["all", "active", "acknowledged", "resolved"] as const).map(
          (status) => (
            <button
              key={status}
              type="button"
              className={filter === status ? "selected" : ""}
              onClick={() => setFilter(status)}
            >
              {status === "all"
                ? "All"
                : status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          )
        )}
      </div>

      {error && (
        <p className="alert-error" role="alert">
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="alert-empty">Loading alerts...</p>
      ) : filteredAlerts.length === 0 ? (
        <div className="alert-empty">
          <span className="alert-empty-icon">✓</span>
          <strong>No alerts found</strong>
          <p>
            {filter === "active"
              ? "Your environment has no active alerts."
              : "There are no alerts in this category."}
          </p>
        </div>
      ) : (
        <div className="alert-list">
          {filteredAlerts.map((alert) => (
            <article
              className={`alert-item severity-${alert.severity}`}
              key={alert._id}
            >
              <div className="alert-item-top">
                <span className={`alert-severity ${alert.severity}`}>
                  {alert.severity}
                </span>

                <span className={`alert-status ${alert.status}`}>
                  {alert.status}
                </span>
              </div>

              <strong className="alert-sensor-name">
                {alert.sensorName}
              </strong>

              <p className="alert-message">{alert.message}</p>

              <div className="alert-reading">
                <span>Observed reading</span>
                <strong>
                  {alert.observedValue} {alert.unit}
                </strong>
              </div>

              {alert.thresholdValue !== undefined && (
                <div className="alert-reading">
                  <span>Threshold</span>
                  <strong>
                    {alert.thresholdValue} {alert.unit}
                  </strong>
                </div>
              )}

              <div className="alert-item-footer">
                <span>{formatAlertTime(alert.triggeredAt)}</span>

                {alert.status === "active" && (
                  <button
                    type="button"
                    disabled={isAcknowledging}
                    onClick={() => handleAcknowledge(alert)}
                  >
                    {isAcknowledging ? "Updating..." : "Acknowledge"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default AlertPanel;
