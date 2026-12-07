
import { z } from "zod";
import { dimensions3DSchema } from "./spatial.schema";

export const spaceTypeSchema = z.enum([
  "room",
  "office",
  "warehouse",
  "custom",
]);

export const createSpaceSchema = z.object({
  projectId: z.string().min(1),
  name: z.string().trim().min(2).max(100),
  type: spaceTypeSchema,
  dimensions: dimensions3DSchema,
});
