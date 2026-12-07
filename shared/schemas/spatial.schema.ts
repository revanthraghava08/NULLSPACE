
import { z } from "zod";

export const vector3Schema = z.object({
  x: z.number(),
  y: z.number(),
  z: z.number(),
});

export const dimensions3DSchema = z.object({
  width: z.number().positive(),
  height: z.number().positive(),
  depth: z.number().positive(),
});

export const boundingBoxSchema = z.object({
  min: vector3Schema,
  max: vector3Schema,
});
