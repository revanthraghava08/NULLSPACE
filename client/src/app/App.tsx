import { useCallback, useEffect, useState } from "react";

import {
  DEFAULT_SPACE_DIMENSIONS,
  SENSOR_TYPES,
  SENSOR_LABELS,
} from "@nullspace/shared";

import type { Alert, Space } from "@nullspace/shared";

import RoomScene from "../features/spatial/components/RoomScene";
import SensorSimulation from "../features/spatial/components/SensorSimulation";
import SpatialAnalyticsPanel from "../features/spatial/components/SpatialAnalyticsPanel";
import WorkspaceSelector from "../features/spatial/components/WorkspaceSelector";
import SensorHistoryPanel from "../features/spatial/components/SensorHistoryPanel";
import AlertPanel from "../features/spatial/components/AlertPanel";

import ApiConnectionStatus from "../components/ApiConnectionStatus";

import {
  useSpatialStore,
  type SpatialState,
} from "../stores/spatial.store";

import {
  connectSocket,
  joinProjectRoom,
  leaveProjectRoom,
} from "../services/socket";

import "../App.css";

function App() {
  const [dimensions, setDimensions] = useState({
    ...DEFAULT_SPACE_DIMENSIONS,
  });
  const [selectedSpace, setSelectedSpace] = useState<Space | null>(null);
  const upsertAlert = useSpatialStore(
  (state: SpatialState) => state.upsertAlert
);

useEffect(() => {
  const projectId = selectedSpace?.projectId;

  if (!projectId) return;

  const socket = connectSocket();

  const handleConnect = () => {
    joinProjectRoom(projectId);
  };

  const handleAlertUpdate = (alert: Alert) => {
    upsertAlert(alert);
  };

  socket.on("connect", handleConnect);
  socket.on("alert:updated", handleAlertUpdate);

  if (socket.connected) {
    handleConnect();
  }

  return () => {
    socket.off("connect", handleConnect);
    socket.off("alert:updated", handleAlertUpdate);
    leaveProjectRoom(projectId);
  };
}, [selectedSpace?.projectId, upsertAlert]);
  const [editedSensorName, setEditedSensorName] = useState("");
  const loadSensors = useSpatialStore((state) => state.loadSensors);
  const clearSensors = useSpatialStore((state) => state.clearSensors);
  const loadAlerts = useSpatialStore(
  (state) => state.loadAlerts
);

const clearAlerts = useSpatialStore(
  (state) => state.clearAlerts
);
  useEffect(() => {
    if (!selectedSpace) {
      clearSensors();
      return;
    }

    void loadSensors(selectedSpace._id, dimensions);
  }, [selectedSpace, dimensions, loadSensors, clearSensors]);
  useEffect(() => {
  if (!selectedSpace) {
    clearAlerts();
    return;
  }

  void loadAlerts(selectedSpace._id);
}, [selectedSpace?._id, loadAlerts, clearAlerts]);

  const handleSpaceSelected = useCallback((space: Space | null) => {
    setSelectedSpace(space);
    setDimensions(
      space
        ? { ...space.dimensions }
        : { ...DEFAULT_SPACE_DIMENSIONS }
    );
  }, []);

  const sensors = useSpatialStore((state) => state.sensors);
  const selectedSensorId = useSpatialStore(
    (state) => state.selectedSensorId
  );
  const activeSensorType = useSpatialStore(
    (state) => state.activeSensorType
  );

  const setActiveSensorType = useSpatialStore(
    (state) => state.setActiveSensorType
  );
  const selectSensor = useSpatialStore(
    (state) => state.selectSensor
  );
  const editSensor = useSpatialStore(
  (state) => state.editSensor
  );

  const changeSensorStatus = useSpatialStore(
    (state) => state.changeSensorStatus
  );

  const removeSensor = useSpatialStore(
    (state) => state.removeSensor
  );

  const isUpdatingSensor = useSpatialStore(
    (state) => state.isUpdatingSensor
  );

  const isDeletingSensor = useSpatialStore(
    (state) => state.isDeletingSensor
  );

  const sensorError = useSpatialStore(
    (state) => state.sensorError
  );

  const sensorSuccess = useSpatialStore(
    (state) => state.sensorSuccess
  );

  const selectedSensor = sensors.find(
    (sensor) => sensor.id === selectedSensorId
  );
  useEffect(() => {
    setEditedSensorName(selectedSensor?.name ?? "");
  }, [selectedSensor?.id, selectedSensor?.name]);

  return (
    <main className="spatial-editor">
      <SensorSimulation />
      <header className="editor-header">
        <div>
          <h1>NULLSPACE</h1>
          <span>Spatial Intelligence Platform</span>
        </div>

        <div className="editor-status">
          <span className="status-dot" />
          3D Environment
          <ApiConnectionStatus />
        </div>
      </header>

      <section className="editor-workspace">
        <aside className="editor-sidebar">
          <WorkspaceSelector onSpaceSelected={handleSpaceSelected} />

          <div className="sidebar-divider" />

          <h2>Environment</h2>

          {(
            ["width", "height", "depth"] as const
          ).map((dimension) => (
            <label key={dimension}>
              Room {dimension.charAt(0).toUpperCase() + dimension.slice(1)} (m)
              <input
                type="number"
                min="1"
                value={dimensions[dimension]}
                onChange={(event) => {
                  const value = Number(event.target.value);

                  setDimensions((previous) => ({
                    ...previous,
                    [dimension]: Math.max(1, value || 1),
                  }));
                }}
              />
            </label>
          ))}

          <div className="sidebar-divider" />

          <h2>Sensor Placement</h2>
          <p className="sidebar-hint">
            Select a sensor, then click on the room floor.
          </p>

          <div className="sensor-types">
            {SENSOR_TYPES.map((type) => (
              <button
                key={type}
                className={
                  activeSensorType === type
                    ? "sensor-type active"
                    : "sensor-type"
                }
                onClick={() => setActiveSensorType(type)}
              >
                {SENSOR_LABELS[type]}
              </button>
            ))}
          </div>

          <div className="sidebar-divider" />

          <div className="sensor-heading">
            <h2>Placed Sensors</h2>
            <span>{sensors.length}</span>
          </div>

          <div className="sensor-list">
            {sensors.map((sensor) => (
              <button
                key={sensor.id}
                className={
                  selectedSensorId === sensor.id
                    ? "sensor-list-item selected"
                    : "sensor-list-item"
                }
                onClick={() => selectSensor(sensor.id)}
              >
                <span>{sensor.name}</span>

                <small>
                  {sensor.type === "occupancy"
                    ? sensor.value
                    : sensor.value.toFixed(1)}{" "}
                  {sensor.unit}
                </small>
              </button>
            ))}

            {sensors.length === 0 && (
              <p className="sidebar-hint">
                No sensors placed yet.
              </p>
            )}
          </div>

          <SpatialAnalyticsPanel
            width={dimensions.width}
            depth={dimensions.depth}
          />
          <AlertPanel />
        </aside>

        <div className="scene-container">
          {(sensorSuccess || sensorError) && (
            <div
              className={`sensor-feedback ${
                sensorError ? "error" : "success"
              }`}
              role="status"
            >
                {sensorError || sensorSuccess}
            </div>
          )}
          <RoomScene dimensions={dimensions}
          space={selectedSpace}
        />

          <div className="scene-label">
            {dimensions.width} × {dimensions.height} × {dimensions.depth} m
          </div>
          <div className="heatmap-legend">
            <strong>Temperature Heatmap</strong>

            <div className="heatmap-gradient" />

            <div className="heatmap-scale">
              <span>18°C</span>
              <span>25°C</span>
              <span>32°C</span>
            </div>
          </div>

          {selectedSensor && (
  <div className="sensor-details sensor-management">
    <div className="sensor-details-header">
      <strong>Sensor Management</strong>
      <button onClick={() => selectSensor(null)}>×</button>
    </div>

    <div className="sensor-management-content">
      <label>
        Sensor Name
        <input
          type="text"
          value={editedSensorName}
          onChange={(event) =>
            setEditedSensorName(event.target.value)
          }
          maxLength={100}
        />
      </label>

      <button
        className="management-button primary"
        disabled={
          isUpdatingSensor ||
          editedSensorName.trim().length < 2 ||
          editedSensorName.trim() === selectedSensor.name
        }
        onClick={() => {
          void editSensor(selectedSensor.id, {
            name: editedSensorName.trim(),
          });
        }}
      >
        {isUpdatingSensor ? "Saving..." : "Save Changes"}
      </button>

      <div className="sensor-management-info">
        <p>
          <strong>Type:</strong>{" "}
          {SENSOR_LABELS[selectedSensor.type]}
        </p>

        <p>
          <strong>Position:</strong>{" "}
          {selectedSensor.position.x.toFixed(2)},{" "}
          {selectedSensor.position.y.toFixed(2)},{" "}
          {selectedSensor.position.z.toFixed(2)}
        </p>

        <p>
          <strong>Reading:</strong>{" "}
          {selectedSensor.value.toFixed(1)} {selectedSensor.unit}
        </p>

        <p>
          <strong>Status:</strong>{" "}
          <span className={`sensor-status ${selectedSensor.status}`}>
            {selectedSensor.status}
          </span>
        </p>
      </div>

      <label>
        Sensor Status
        <select
          value={selectedSensor.status}
          disabled={isUpdatingSensor}
          onChange={(event) => {
            void changeSensorStatus(
              selectedSensor.id,
              event.target.value as
                | "active"
                | "inactive"
                | "maintenance"
            );
          }}
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="maintenance">Maintenance</option>
        </select>
      </label>

      {sensorError && (
        <p className="sensor-management-error">
          {sensorError}
        </p>
      )}

      <button
        className="management-button danger"
        disabled={isDeletingSensor}
        onClick={() => {
          if (
            window.confirm(
              "Delete this sensor and all its historical measurements?"
            )
          ) {
            void removeSensor(selectedSensor.id);
          }
        }}
      >
        {isDeletingSensor ? "Deleting..." : "Delete Sensor"}
      </button>
    </div>
  </div>
)}
          {selectedSensor && (
            <SensorHistoryPanel
              sensorId={selectedSensor.id}
              sensorName={selectedSensor.name}
              unit={selectedSensor.unit}
            />
          )}
        </div>
      </section>
    </main>
  );
}

export default App;
