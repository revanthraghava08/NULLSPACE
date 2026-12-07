
import type { SpaceType } from "../types";

export const SPACE_TYPES = [
  "room",
  "office",
  "warehouse",
  "custom",
] as const satisfies readonly SpaceType[];

export const DEFAULT_SPACE_DIMENSIONS = {
  width: 10,
  height: 3,
  depth: 10,
};
