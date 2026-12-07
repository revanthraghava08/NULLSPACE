
import { Html } from "@react-three/drei";
import type { SpatialSensor } from "../types/sensor-ui.types";
import { useSpatialStore } from "../../../stores/spatial.store";

interface SensorMarkerProps {
  sensor: SpatialSensor;
}

function SensorMarker({ sensor }: SensorMarkerProps) {
  const selectedSensorId = useSpatialStore(
    (state) => state.selectedSensorId
  );

  const selectSensor = useSpatialStore(
    (state) => state.selectSensor
  );

  const selected = selectedSensorId === sensor.id;

  return (
    <group
      position={[
        sensor.position.x,
        sensor.position.y,
        sensor.position.z,
      ]}
    >
      <mesh
        onClick={(event) => {
          event.stopPropagation();
          selectSensor(sensor.id);
        }}
      >
        <sphereGeometry args={[selected ? 0.18 : 0.13, 24, 24]} />
        <meshStandardMaterial
          color={selected ? "#ffffff" : "#22d3ee"}
          emissive="#0891b2"
          emissiveIntensity={selected ? 2.5 : 1.5}
        />
      </mesh>

      {selected && (
        <Html center distanceFactor={12}>
          <div
            style={{
              background: "#0b1726",
              color: "#67e8f9",
              border: "1px solid #0891b2",
              padding: "5px 9px",
              borderRadius: "6px",
              whiteSpace: "nowrap",
              fontSize: "11px",
              pointerEvents: "none",
            }}
          >
            {sensor.name}
          </div>
        </Html>
      )}
    </group>
  );
}

export default SensorMarker;
