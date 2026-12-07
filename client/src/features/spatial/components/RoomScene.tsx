
import { useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

import Room from "./Room";
import FloorGrid from "./FloorGrid";
import SensorPlacementLayer from "./SensorPlacementLayer";
import TemperatureHeatmap from "./TemperatureHeatmap";

import type { Dimensions3D, Space } from "@nullspace/shared";

interface RoomSceneProps {
  dimensions: Dimensions3D;
  space: Space | null;
}

interface CameraControllerProps {
  dimensions: Dimensions3D;
}

function CameraController({
  dimensions,
}: CameraControllerProps) {
  const camera = useThree((state) => state.camera);
  const aspect = useThree((state) => state.size.width / state.size.height);

  useEffect(() => {
    const perspectiveCamera =
      camera as THREE.PerspectiveCamera;

    const target = new THREE.Vector3(
      0,
      dimensions.height / 2,
      0
    );

    const verticalFov =
      THREE.MathUtils.degToRad(perspectiveCamera.fov);

    const horizontalFov =
      2 * Math.atan(
        Math.tan(verticalFov / 2) * Math.max(aspect, 0.1)
      );

    const verticalDistance =
      (dimensions.depth / 2) /
      Math.tan(verticalFov / 2);

    const horizontalDistance =
      (dimensions.width / 2) /
      Math.tan(horizontalFov / 2);

    const heightDistance =
      (dimensions.height / 2) /
      Math.tan(verticalFov / 2);

    const distance =
      Math.max(
        verticalDistance,
        horizontalDistance,
        heightDistance
      ) * 1.5;

    const direction = new THREE.Vector3(1, 0.75, 1)
      .normalize();

    camera.position
      .copy(direction.multiplyScalar(distance).add(target));

    camera.lookAt(target);
    camera.updateProjectionMatrix();
  }, [
    camera,
    aspect,
    dimensions.width,
    dimensions.height,
    dimensions.depth,
  ]);

  return null;
}

function RoomScene({
  dimensions,
  space,
}: RoomSceneProps) {
  const maxDimension = Math.max(
    dimensions.width,
    dimensions.height,
    dimensions.depth
  );

  const verticalFov = THREE.MathUtils.degToRad(50);
  const estimatedDistance =
    (maxDimension / 2 / Math.tan(verticalFov / 2)) * 1.5;

  return (
    <Canvas
      shadows
      camera={{
        position: [12, 10, 14],
        fov: 50,
        near: 0.1,
        far: Math.max(1000, estimatedDistance * 5),
      }}
    >
      <color attach="background" args={["#07111f"]} />

      <ambientLight intensity={1.2} />

      <directionalLight
        position={[8, 12, 8]}
        intensity={2}
        castShadow
      />

      <CameraController dimensions={dimensions} />

      <Room dimensions={dimensions} />

      <TemperatureHeatmap dimensions={dimensions} />

      <FloorGrid
        width={dimensions.width}
        depth={dimensions.depth}
      />

      <SensorPlacementLayer
        dimensions={dimensions}
        space={space}
      />

      <axesHelper args={[2]} />

      <OrbitControls
        makeDefault
        target={[0, dimensions.height / 2, 0]}
        enableDamping
        dampingFactor={0.08}
        minDistance={Math.max(1, estimatedDistance * 0.15)}
        maxDistance={Math.max(40, estimatedDistance * 3)}
        maxPolarAngle={Math.PI / 2}
      />
    </Canvas>
  );
}

export default RoomScene;
