
import { z } from "zod";
import { createSensorSchema } from "@nullspace/shared";

export const updateSensorSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),

  type: z.enum([
    "temperature",
    "humidity",
    "noise",
    "light",
    "air_quality",
    "wifi_signal",
    "occupancy",
  ]).optional(),

  position: z.object({
    x: z.number().finite().min(0),
    y: z.number().finite().min(0),
    z: z.number().finite().min(0),
  }).optional(),

  unit: z.string().trim().min(1).max(20).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field must be provided" }
);

export { createSensorSchema };
