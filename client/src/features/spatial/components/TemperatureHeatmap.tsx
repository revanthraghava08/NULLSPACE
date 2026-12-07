
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { Dimensions3D } from "@nullspace/shared";
import { inverseDistanceWeighting } from "@nullspace/shared";

import { useSpatialStore } from "../../../stores/spatial.store";

interface TemperatureHeatmapProps {
  dimensions: Dimensions3D;
}

const MIN_TEMP = 18;
const MAX_TEMP = 32;
const RESOLUTION = 0.5;

// Create the gradient colors once, not for every vertex.
const COLOR_STOPS = [
  new THREE.Color("#2563eb"),
  new THREE.Color("#06b6d4"),
  new THREE.Color("#22c55e"),
  new THREE.Color("#facc15"),
  new THREE.Color("#ef4444"),
];

function getTemperatureColor(
  value: number,
  target: THREE.Color
): THREE.Color {
  const normalized = THREE.MathUtils.clamp(
    (value - MIN_TEMP) / (MAX_TEMP - MIN_TEMP),
    0,
    1
  );

  const scaled = normalized * (COLOR_STOPS.length - 1);
  const index = Math.min(
    Math.floor(scaled),
    COLOR_STOPS.length - 2
  );

  return target.lerpColors(
    COLOR_STOPS[index],
    COLOR_STOPS[index + 1],
    scaled - index
  );
}

function TemperatureHeatmap({
  dimensions,
}: TemperatureHeatmapProps) {
  const sensors = useSpatialStore((state) => state.sensors);

  const temperatureSamples = useMemo(
    () =>
      sensors
        .filter(
          (sensor) =>
            sensor.type === "temperature" &&
            sensor.status === "active"
        )
        .map((sensor) => ({
          x: sensor.position.x,
          z: sensor.position.z,
          value: sensor.value,
        })),
    [sensors]
  );

  // Build the room's heatmap geometry only when dimensions change.
  const geometry = useMemo(() => {
    const columns = Math.ceil(
      dimensions.width / RESOLUTION
    );
    const rows = Math.ceil(
      dimensions.depth / RESOLUTION
    );

    const positions: number[] = [];
    const indices: number[] = [];

    for (let row = 0; row <= rows; row++) {
      for (let column = 0; column <= columns; column++) {
        const x =
          -dimensions.width / 2 +
          (column / columns) * dimensions.width;

        const z =
          -dimensions.depth / 2 +
          (row / rows) * dimensions.depth;

        positions.push(x, 0.04, z);
      }
    }

    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const a = row * (columns + 1) + column;
        const b = a + 1;
        const c = a + columns + 1;
        const d = c + 1;

        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const result = new THREE.BufferGeometry();

    result.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3)
    );

    // Allocate the color buffer once.
    result.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(
        new Float32Array(positions.length),
        3
      )
    );

    result.setIndex(indices);
    result.computeVertexNormals();

    return result;
  }, [dimensions.width, dimensions.depth]);

  // Update only vertex colors when sensor readings change.
  useEffect(() => {
    const colorAttribute = geometry.getAttribute(
      "color"
    ) as THREE.BufferAttribute;

    const positionAttribute = geometry.getAttribute(
      "position"
    ) as THREE.BufferAttribute;

    const color = new THREE.Color();

    for (
      let index = 0;
      index < positionAttribute.count;
      index++
    ) {
      const x = positionAttribute.getX(index);
      const z = positionAttribute.getZ(index);

      const temperature =
        temperatureSamples.length > 0
          ? inverseDistanceWeighting(
              { x, z },
              temperatureSamples,
              { power: 2 }
            )
          : null;

      const value = temperature ?? MIN_TEMP;

      getTemperatureColor(value, color);

      colorAttribute.setXYZ(
        index,
        color.r,
        color.g,
        color.b
      );
    }

    colorAttribute.needsUpdate = true;
  }, [geometry, temperatureSamples]);

  // Dispose geometry when the room dimensions change or the component unmounts.
  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  if (temperatureSamples.length === 0) {
    return null;
  }

  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial
        vertexColors
        side={THREE.DoubleSide}
        transparent
        opacity={0.65}
        depthWrite={false}
      />
    </mesh>
  );
}

export default TemperatureHeatmap;
