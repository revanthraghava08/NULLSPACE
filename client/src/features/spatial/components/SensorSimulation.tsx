
import { useEffect } from "react";
import { useSpatialStore } from "../../../stores/spatial.store";

function SensorSimulation() {
  const updateSensorReadings = useSpatialStore(
    (state) => state.updateSensorReadings
  );

  const persistSensorReadings = useSpatialStore(
    (state) => state.persistSensorReadings
  );

  useEffect(() => {
    const simulationInterval = window.setInterval(() => {
      updateSensorReadings();
    }, 2000);

    const persistenceInterval = window.setInterval(() => {
      void persistSensorReadings();
    }, 10000);

    return () => {
      window.clearInterval(simulationInterval);
      window.clearInterval(persistenceInterval);
    };
  }, [updateSensorReadings, persistSensorReadings]);

  return null;
}

export default SensorSimulation;
