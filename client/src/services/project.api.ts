
import api from "./api";
import type { ApiResponse, ApiListResponse } from "./api.types";

import type {
  Project,
  ProjectStatus,
} from "@nullspace/shared";

export interface CreateProjectPayload {
  name: string;
  description?: string;
}

export interface UpdateProjectPayload {
  name?: string;
  description?: string;
  status?: ProjectStatus;
}

export const createProject = async (
  payload: CreateProjectPayload
): Promise<Project> => {
  const response = await api.post<ApiResponse<Project>>(
    "/projects",
    payload
  );

  return response.data.data;
};

export const getProjects = async (): Promise<Project[]> => {
  const response = await api.get<ApiListResponse<Project>>(
    "/projects"
  );

  return response.data.data;
};

export const getProjectById = async (
  projectId: string
): Promise<Project> => {
  const response = await api.get<ApiResponse<Project>>(
    `/projects/${projectId}`
  );

  return response.data.data;
};

export const updateProject = async (
  projectId: string,
  payload: UpdateProjectPayload
): Promise<Project> => {
  const response = await api.patch<ApiResponse<Project>>(
    `/projects/${projectId}`,
    payload
  );

  return response.data.data;
};

export const archiveProject = async (
  projectId: string
): Promise<Project> => {
  const response = await api.patch<ApiResponse<Project>>(
    `/projects/${projectId}/archive`
  );

  return response.data.data;
};
