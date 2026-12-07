
import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().max(500).optional(),
});

export const projectStatusSchema = z.enum([
  "active",
  "archived",
]);
