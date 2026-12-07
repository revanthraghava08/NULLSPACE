
import type { ID, ISODateString } from "./common.types";

export type AlertSeverity =
  | "info"
  | "warning"
  | "critical";

export type AlertStatus =
  | "active"
  | "acknowledged"
  | "resolved";

export type AlertSource =
  | "threshold"
  | "anomaly";

export type AlertType =
  | "threshold_exceeded"
  | "threshold_below"
  | "statistical_anomaly";

export interface Alert {
  _id: ID;

  projectId: ID;
  spaceId: ID;
  sensorId: ID;

  sensorName: string;
  sensorType: string;

  type: AlertType;
  source: AlertSource;
  severity: AlertSeverity;
  status: AlertStatus;

  message: string;

  observedValue: number;
  thresholdValue?: number;
  unit: string;

  triggeredAt: ISODateString;
  acknowledgedAt?: ISODateString;
  resolvedAt?: ISODateString;
}

export interface CreateAlertInput {
  sensorId: ID;
  type: AlertType;
  source: AlertSource;
  severity: AlertSeverity;
  message: string;
  observedValue: number;
  thresholdValue?: number;
}
