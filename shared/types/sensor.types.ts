
import type { ID, TimestampFields } from "./common.types";
import type { Vector3 } from "./spatial.types";

export type SensorType =
  | "temperature"
  | "humidity"
  | "noise"
  | "light"
  | "air_quality"
  | "wifi_signal"
  | "occupancy";

export type SensorStatus =
  | "active"
  | "inactive"
  | "maintenance";

export interface Sensor {
  _id: ID;
  projectId: ID;
  spaceId: ID;

  name: string;
  type: SensorType;
  status: SensorStatus;

  position: Vector3;

  unit: string;

  timestamps: TimestampFields;
}
