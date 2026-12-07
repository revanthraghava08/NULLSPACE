import { z } from "zod";
import { createSpaceSchema } from "@nullspace/shared";

export const updateSpaceSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),

  type: z.enum([
    "room",
    "office",
    "warehouse",
    "custom",
  ]).optional(),

  dimensions: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
    depth: z.number().positive(),
  }).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field must be provided" }
);

export { createSpaceSchema };