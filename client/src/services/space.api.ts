
import api from "./api";
import type { ApiResponse, ApiListResponse } from "./api.types";

import type {
  Space,
  SpaceType,
  Dimensions3D,
} from "@nullspace/shared";

export interface CreateSpacePayload {
  projectId: string;
  name: string;
  type: SpaceType;
  dimensions: Dimensions3D;
}

export interface UpdateSpacePayload {
  name?: string;
  type?: SpaceType;
  dimensions?: Dimensions3D;
}

export const createSpace = async (
  payload: CreateSpacePayload
): Promise<Space> => {
  const response = await api.post<ApiResponse<Space>>(
    "/spaces",
    payload
  );

  return response.data.data;
};

export const getSpacesByProject = async (
  projectId: string
): Promise<Space[]> => {
  const response = await api.get<ApiListResponse<Space>>(
    `/spaces/project/${projectId}`
  );

  return response.data.data;
};

export const getSpaceById = async (
  spaceId: string
): Promise<Space> => {
  const response = await api.get<ApiResponse<Space>>(
    `/spaces/${spaceId}`
  );

  return response.data.data;
};

export const updateSpace = async (
  spaceId: string,
  payload: UpdateSpacePayload
): Promise<Space> => {
  const response = await api.patch<ApiResponse<Space>>(
    `/spaces/${spaceId}`,
    payload
  );

  return response.data.data;
};

export const deleteSpace = async (
  spaceId: string
): Promise<void> => {
  await api.delete(`/spaces/${spaceId}`);
};
