
export interface SpatialPoint2D {
  x: number;
  z: number;
}

export function euclideanDistance2D(
  a: SpatialPoint2D,
  b: SpatialPoint2D
): number {
  const dx = a.x - b.x;
  const dz = a.z - b.z;

  return Math.sqrt(dx * dx + dz * dz);
}
