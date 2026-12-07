
import type { ID, TimestampFields } from "./common.types";
import type { Dimensions3D } from "./spatial.types";

export type SpaceType = "room" | "office" | "warehouse" | "custom";

export interface Space {
  _id: ID;
  projectId: ID;
  name: string;
  type: SpaceType;
  dimensions: Dimensions3D;
  timestamps: TimestampFields;
}
