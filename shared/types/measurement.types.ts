
import type { ID, ISODateString } from "./common.types";

export interface Measurement {
  _id: ID;

  sensorId: ID;
  projectId: ID;
  spaceId: ID;

  value: number;
  unit: string;

  recordedAt: ISODateString;
}

export interface MeasurementInput {
  sensorId: ID;
  value: number;
  recordedAt?: ISODateString;
}
