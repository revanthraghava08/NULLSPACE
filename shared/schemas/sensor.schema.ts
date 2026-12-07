
import { z } from "zod";
import { vector3Schema } from "./spatial.schema";

export const sensorTypeSchema = z.enum([
  "temperature",
  "humidity",
  "noise",
  "light",
  "air_quality",
  "wifi_signal",
  "occupancy",
]);

export const sensorStatusSchema = z.enum([
  "active",
  "inactive",
  "maintenance",
]);

export const createSensorSchema = z.object({
  projectId: z.string().min(1),
  spaceId: z.string().min(1),
  name: z.string().trim().min(2).max(100),
  type: sensorTypeSchema,
  position: vector3Schema,
  unit: z.string().min(1).max(20),
});
