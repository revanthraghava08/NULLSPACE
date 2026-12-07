
import { create } from "zustand";

import type {
  Dimensions3D,
  Sensor,
  SensorType,
  Vector3,
  Alert,
} from "@nullspace/shared";

import { SENSOR_UNITS } from "@nullspace/shared";

import type { SpatialSensor } from "../features/spatial/types/sensor-ui.types";

import {
  getInitialReading,
  simulateSensorReading,
} from "../features/spatial/utils/sensor-simulation";

import {
  createSensor,
  getSensorsBySpace,
  updateSensor as updateSensorApi,
  updateSensorStatus as updateSensorStatusApi,
  deleteSensor as deleteSensorApi,
} from "../services/sensor.api";

import { createMeasurement } from "../services/measurement.api";
import type { UpdateSensorPayload } from "../services/sensor.api";

import {
  getAlertsBySpace,
  acknowledgeAlert as acknowledgeAlertApi,
} from "../services/alert.api";

export interface SpatialState {
  sensors: SpatialSensor[];
  selectedSensorId: string | null;
  activeSensorType: SensorType;

  isLoadingSensors: boolean;
  isCreatingSensor: boolean;
  sensorError: string | null;
  sensorSuccess: string | null;

  isPersistingMeasurements: boolean;
  measurementError: string | null;
  alerts: Alert[];
  isLoadingAlerts: boolean;
  isAcknowledgingAlert: boolean;
  alertError: string | null;

  loadAlerts: (spaceId: string) => Promise<void>;
  acknowledgeAlert: (alertId: string) => Promise<void>;
  upsertAlert: (alert: Alert) => void;
  clearAlerts: () => void;

  persistSensorReadings: () => Promise<void>;

  updateSensorReadings: () => void;
  setActiveSensorType: (type: SensorType) => void;
  loadSensors: (spaceId: string, dimensions: Dimensions3D) => Promise<void>;
  addSensor: (
    position: Vector3,
    projectId: string,
    spaceId: string,
    dimensions: Dimensions3D
  ) => Promise<void>;
  selectSensor: (id: string | null) => void;
  clearSensors: () => void;
  isUpdatingSensor: boolean;
  isDeletingSensor: boolean;

  editSensor: (
    sensorId: string,
    payload: UpdateSensorPayload
  ) => Promise<void>;

  changeSensorStatus: (
    sensorId: string,
    status: Sensor["status"]
  ) => Promise<void>;

  removeSensor: (sensorId: string) => Promise<void>;
}

let sensorLoadRequestId = 0;

// Convert a MongoDB sensor into the frontend sensor format.
const mapSensorToSpatialSensor = (sensor: Sensor): SpatialSensor => ({
  id: sensor._id,
  name: sensor.name,
  type: sensor.type,
  status: sensor.status,
  position: sensor.position,
  value: getInitialReading(sensor.type),
  unit: sensor.unit,
});

// Convert centered Three.js coordinates into backend coordinates.
const toBackendPosition = (
  position: Vector3,
  dimensions: Dimensions3D
): Vector3 => ({
  x: position.x + dimensions.width / 2,
  y: position.y,
  z: position.z + dimensions.depth / 2,
});

// Convert backend coordinates into centered Three.js coordinates.
const toScenePosition = (
  position: Vector3,
  dimensions: Dimensions3D
): Vector3 => ({
  x: position.x - dimensions.width / 2,
  y: position.y,
  z: position.z - dimensions.depth / 2,
});

const initialState = {
  sensors: [],
  selectedSensorId: null,
  activeSensorType: "temperature" as SensorType,
  isLoadingSensors: false,
  isCreatingSensor: false,
  sensorError: null,
  sensorSuccess: null,

  isPersistingMeasurements: false,
  measurementError: null,
  isUpdatingSensor: false,
  isDeletingSensor: false,
  alerts: [],
  isLoadingAlerts: false,
  isAcknowledgingAlert: false,
  alertError: null,
};
let alertLoadRequestId = 0;

export const useSpatialStore = create<SpatialState>((set, get) => ({
  ...initialState,

  updateSensorReadings: () => {
    set((state) => ({
      sensors: state.sensors.map((sensor) => ({
        ...sensor,
        value: simulateSensorReading(sensor.type, sensor.value),
      })),
    }));
  },
  persistSensorReadings: async () => {
  const { sensors, isPersistingMeasurements } = get();

  // Prevent overlapping database requests.
  if (isPersistingMeasurements) return;

  // Only active sensors should produce measurements.
  const activeSensors = sensors.filter(
    (sensor) => sensor.status === "active"
  );

  if (activeSensors.length === 0) return;

  set({
    isPersistingMeasurements: true,
    measurementError: null,
  });

  try {
    const results = await Promise.allSettled(
      activeSensors.map((sensor) =>
        createMeasurement({
          sensorId: sensor.id,
          value: sensor.value,
        })
      )
    );

    const hasFailures = results.some(
      (result) => result.status === "rejected"
    );

    set({
      measurementError: hasFailures
        ? "Some sensor measurements could not be saved."
        : null,
    });
  } catch {
    set({
      measurementError: "Unable to save sensor measurements.",
    });
  } finally {
    set({
      isPersistingMeasurements: false,
    });
  }
},

  setActiveSensorType: (type) => {
    set({ activeSensorType: type });
  },

  selectSensor: (id) => {
    set({ selectedSensorId: id });
  },

  loadSensors: async (spaceId, dimensions) => {
    const requestId = ++sensorLoadRequestId;

    set({
      sensors: [],
      selectedSensorId: null,
      isLoadingSensors: true,
      sensorError: null,
    });

    try {
      const savedSensors = await getSensorsBySpace(spaceId);

      // Ignore an older response if the user has switched spaces.
      if (requestId !== sensorLoadRequestId) return;

      const spatialSensors = savedSensors.map((sensor) => ({
        ...mapSensorToSpatialSensor(sensor),
        position: toScenePosition(sensor.position, dimensions),
      }));

      set({
        sensors: spatialSensors,
        isLoadingSensors: false,
      });
    } catch {
      if (requestId !== sensorLoadRequestId) return;

      set({
        sensors: [],
        isLoadingSensors: false,
        sensorError: "Unable to load sensors for this space.",
      });
    }
  },

  clearSensors: () => {
  ++sensorLoadRequestId;
  ++alertLoadRequestId;

  set({
    sensors: [],
    selectedSensorId: null,
    isLoadingSensors: false,
    sensorError: null,

    alerts: [],
    isLoadingAlerts: false,
    alertError: null,
  });
},

  addSensor: async (position, projectId, spaceId, dimensions) => {
    const { sensors, activeSensorType } = get();

    if (get().isCreatingSensor) return;

    set({
      isCreatingSensor: true,
      sensorError: null,
    });

    try {
      const backendPosition = toBackendPosition(position, dimensions);

      const createdSensor = await createSensor({
        projectId,
        spaceId,
        name: `${activeSensorType.replace("_", " ")} ${sensors.length + 1}`,
        type: activeSensorType,
        position: backendPosition,
        unit: SENSOR_UNITS[activeSensorType],
      });

      const spatialSensor: SpatialSensor = {
        ...mapSensorToSpatialSensor(createdSensor),
        position: toScenePosition(createdSensor.position, dimensions),
      };

      set((state) => ({
        sensors: [...state.sensors, spatialSensor],
        selectedSensorId: spatialSensor.id,
        isCreatingSensor: false,
      }));
    } catch {
      set({
        isCreatingSensor: false,
        sensorError: "Unable to save sensor. Please try again.",
      });
    }
  },
  editSensor: async (sensorId, payload) => {
  const currentSensor = get().sensors.find(
    (sensor) => sensor.id === sensorId
  );

  if (!currentSensor || get().isUpdatingSensor) return;

  set({
    isUpdatingSensor: true,
    sensorError: null,
    sensorSuccess: null,
  });

  try {
    const updatedSensor = await updateSensorApi(sensorId, payload);

    set((state) => ({
      sensors: state.sensors.map((sensor) =>
        sensor.id === sensorId
          ? {
              ...sensor,
              name: updatedSensor.name,
              type: updatedSensor.type,
              unit: updatedSensor.unit,
              status: updatedSensor.status,
            }
          : sensor
      ),
      isUpdatingSensor: false,
      sensorSuccess: "Sensor details updated successfully.",
    }));
  } catch {
    set({
      isUpdatingSensor: false,
      sensorError: "Unable to update sensor.",
    });
  }
},

changeSensorStatus: async (sensorId, status) => {
  const currentSensor = get().sensors.find(
    (sensor) => sensor.id === sensorId
  );

  if (!currentSensor || get().isUpdatingSensor) return;

  set({
    isUpdatingSensor: true,
    sensorError: null,
    sensorSuccess: null,
  });

  try {
    const updatedSensor = await updateSensorStatusApi(
      sensorId,
      status
    );

    set((state) => ({
      sensors: state.sensors.map((sensor) =>
        sensor.id === sensorId
          ? {
              ...sensor,
              status: updatedSensor.status,
            }
          : sensor
      ),
      isUpdatingSensor: false,
      sensorSuccess: `Sensor status changed to ${updatedSensor.status}.`,
    }));
  } catch {
    set({
      isUpdatingSensor: false,
      sensorError: "Unable to update sensor status.",
    });
  }
},

removeSensor: async (sensorId) => {
  if (get().isDeletingSensor) return;

  set({
    isDeletingSensor: true,
    sensorError: null,
    sensorSuccess: null,
  });

  try {
    await deleteSensorApi(sensorId);

    set((state) => ({
      sensors: state.sensors.filter(
        (sensor) => sensor.id !== sensorId
      ),
      selectedSensorId:
        state.selectedSensorId === sensorId
          ? null
          : state.selectedSensorId,
      isDeletingSensor: false,
      sensorSuccess: "Sensor deleted successfully.",
    }));
  } catch {
    set({
      isDeletingSensor: false,
      sensorError: "Unable to delete sensor.",
    });
  }
},
upsertAlert: (alert) => {
  set((state) => {
    const exists = state.alerts.some(
      (item) => item._id === alert._id
    );

    const alerts = exists
      ? state.alerts.map((item) =>
          item._id === alert._id ? alert : item
        )
      : [alert, ...state.alerts];

    return {
      alerts: alerts.sort(
        (a, b) =>
          new Date(b.triggeredAt).getTime() -
          new Date(a.triggeredAt).getTime()
      ),
    };
  });
},
loadAlerts: async (spaceId) => {
  const requestId = ++alertLoadRequestId;

  set({
    alerts: [],
    isLoadingAlerts: true,
    alertError: null,
  });

  try {
    const alerts = await getAlertsBySpace(spaceId);

    // Ignore stale responses after switching spaces.
    if (requestId !== alertLoadRequestId) return;

    set({
      alerts,
      isLoadingAlerts: false,
    });
  } catch {
    if (requestId !== alertLoadRequestId) return;

    set({
      alerts: [],
      isLoadingAlerts: false,
      alertError: "Unable to load alerts for this space.",
    });
  }
},

acknowledgeAlert: async (alertId) => {
  if (get().isAcknowledgingAlert) return;

  set({
    isAcknowledgingAlert: true,
    alertError: null,
  });

  try {
    const updatedAlert = await acknowledgeAlertApi(alertId);

    set((state) => ({
      alerts: state.alerts.map((alert) =>
        alert._id === alertId ? updatedAlert : alert
      ),
      isAcknowledgingAlert: false,
    }));
  } catch {
    set({
      isAcknowledgingAlert: false,
      alertError: "Unable to acknowledge this alert.",
    });
  }
},

clearAlerts: () => {
  ++alertLoadRequestId;

  set({
    alerts: [],
    isLoadingAlerts: false,
    alertError: null,
  });
},
}));