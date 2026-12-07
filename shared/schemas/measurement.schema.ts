
import { z } from "zod";

export const measurementInputSchema = z.object({
  sensorId: z.string().min(1),
  value: z.number().finite(),
  recordedAt: z.iso.datetime().optional(),
});
