
import type { Dimensions3D } from "@nullspace/shared";

interface RoomProps {
  dimensions: Dimensions3D;
}

function Room({ dimensions }: RoomProps) {
  const { width, height, depth } = dimensions;
  const wallThickness = 0.08;

  return (
    <group>
      {/* Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#172536" />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, height / 2, -depth / 2]}>
        <boxGeometry
          args={[width, height, wallThickness]}
        />
        <meshStandardMaterial
          color="#38bdf8"
          transparent
          opacity={0.16}
          roughness={0.8}
        />
      </mesh>

      {/* Front wall */}
      <mesh position={[0, height / 2, depth / 2]}>
        <boxGeometry
          args={[width, height, wallThickness]}
        />
        <meshStandardMaterial
          color="#38bdf8"
          transparent
          opacity={0.12}
          roughness={0.8}
        />
      </mesh>

      {/* Left wall */}
      <mesh position={[-width / 2, height / 2, 0]}>
        <boxGeometry
          args={[wallThickness, height, depth]}
        />
        <meshStandardMaterial
          color="#38bdf8"
          transparent
          opacity={0.16}
          roughness={0.8}
        />
      </mesh>

      {/* Right wall */}
      <mesh position={[width / 2, height / 2, 0]}>
        <boxGeometry
          args={[wallThickness, height, depth]}
        />
        <meshStandardMaterial
          color="#38bdf8"
          transparent
          opacity={0.12}
          roughness={0.8}
        />
      </mesh>
    </group>
  );
}

export default Room;
