
import api from "./api";
import type { ApiResponse, ApiListResponse } from "./api.types";

import type {
  Sensor,
  SensorType,
  SensorStatus,
  Vector3,
} from "@nullspace/shared";

export interface CreateSensorPayload {
  projectId: string;
  spaceId: string;
  name: string;
  type: SensorType;
  position: Vector3;
  unit: string;
}

export interface UpdateSensorPayload {
  name?: string;
  type?: SensorType;
  position?: Vector3;
  unit?: string;
}

export const createSensor = async (
  payload: CreateSensorPayload
): Promise<Sensor> => {
  const response = await api.post<ApiResponse<Sensor>>(
    "/sensors",
    payload
  );

  return response.data.data;
};

export const getSensorsByProject = async (
  projectId: string
): Promise<Sensor[]> => {
  const response = await api.get<ApiListResponse<Sensor>>(
    `/sensors/project/${projectId}`
  );

  return response.data.data;
};

export const getSensorsBySpace = async (
  spaceId: string
): Promise<Sensor[]> => {
  const response = await api.get<ApiListResponse<Sensor>>(
    `/sensors/space/${spaceId}`
  );

  return response.data.data;
};

export const getSensorById = async (
  sensorId: string
): Promise<Sensor> => {
  const response = await api.get<ApiResponse<Sensor>>(
    `/sensors/${sensorId}`
  );

  return response.data.data;
};

export const updateSensor = async (
  sensorId: string,
  payload: UpdateSensorPayload
): Promise<Sensor> => {
  const response = await api.patch<ApiResponse<Sensor>>(
    `/sensors/${sensorId}`,
    payload
  );

  return response.data.data;
};

export const updateSensorStatus = async (
  sensorId: string,
  status: SensorStatus
): Promise<Sensor> => {
  const response = await api.patch<ApiResponse<Sensor>>(
    `/sensors/${sensorId}/status`,
    { status }
  );

  return response.data.data;
};

export const deleteSensor = async (
  sensorId: string
): Promise<void> => {
  await api.delete(`/sensors/${sensorId}`);
};
