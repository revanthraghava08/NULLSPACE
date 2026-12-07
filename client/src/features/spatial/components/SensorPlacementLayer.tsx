
import type { ThreeEvent } from "@react-three/fiber";
import type { Dimensions3D, Space } from "@nullspace/shared";

import { useSpatialStore } from "../../../stores/spatial.store";
import SensorMarker from "./SensorMarker";


interface SensorPlacementLayerProps {
  dimensions: Dimensions3D;
  space: Space | null;
}

function SensorPlacementLayer({
  dimensions,
  space,
}: SensorPlacementLayerProps) {
  const sensors = useSpatialStore((state) => state.sensors);
  const addSensor = useSpatialStore((state) => state.addSensor);

  const handlePlacement = (event: ThreeEvent<PointerEvent>) => {
    if (!space) return;
    event.stopPropagation();

    const x = Math.max(
      -dimensions.width / 2,
      Math.min(dimensions.width / 2, event.point.x)
    );

    const z = Math.max(
      -dimensions.depth / 2,
      Math.min(dimensions.depth / 2, event.point.z)
    );

    const y = Math.min(1.5, dimensions.height);

    if (!space) return;

    void addSensor(
      { x, y, z },
      space.projectId,
      space._id,
      dimensions
    );
  };

  return (
    <>
      {/* Invisible interaction surface */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.025, 0]}
        onPointerDown={handlePlacement}
      >
        <planeGeometry
          args={[dimensions.width, dimensions.depth]}
        />
        <meshBasicMaterial
          transparent
          opacity={0}
          depthWrite={false}
          side={2}
        />
      </mesh>

      {/* Render placed sensors */}
      {sensors.map((sensor) => (
        <SensorMarker key={sensor.id} sensor={sensor} />
      ))}
    </>
  );
}

export default SensorPlacementLayer;
