
import type { ID, TimestampFields } from "./common.types";

export type ProjectStatus = "active" | "archived";

export interface Project {
  _id: ID;
  name: string;
  description?: string;
  ownerId: ID;
  status: ProjectStatus;
  timestamps: TimestampFields;
}
