
import type {
  SensorType,
  SensorStatus,
  Vector3,
} from "@nullspace/shared";

export interface SpatialSensor {
  id: string;
  name: string;
  type: SensorType;
  status: SensorStatus;
  position: Vector3;
  value: number;
  unit: string;
}
