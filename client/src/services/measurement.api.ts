
import api from "./api";
import type { ApiResponse, ApiListResponse } from "./api.types";

import type {
  Measurement,
  MeasurementInput,
} from "@nullspace/shared";

export const createMeasurement = async (
  payload: MeasurementInput
): Promise<Measurement> => {
  const response = await api.post<ApiResponse<Measurement>>(
    "/measurements",
    payload
  );

  return response.data.data;
};

export const getMeasurementsBySensor = async (
  sensorId: string,
  limit = 100
): Promise<Measurement[]> => {
  const response = await api.get<ApiListResponse<Measurement>>(
    `/measurements/sensor/${sensorId}`,
    {
      params: { limit },
    }
  );

  return response.data.data;
};

export const getMeasurementsByProject = async (
  projectId: string,
  limit = 100
): Promise<Measurement[]> => {
  const response = await api.get<ApiListResponse<Measurement>>(
    `/measurements/project/${projectId}`,
    {
      params: { limit },
    }
  );

  return response.data.data;
};
