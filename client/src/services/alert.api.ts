
import api from "./api";
import type { ApiResponse, ApiListResponse } from "./api.types";

import type { Alert } from "@nullspace/shared";

export const getAlertsBySpace = async (
  spaceId: string,
  limit = 100
): Promise<Alert[]> => {
  const response = await api.get<ApiListResponse<Alert>>(
    `/alerts/space/${spaceId}`,
    {
      params: { limit },
    }
  );

  return response.data.data;
};

export const acknowledgeAlert = async (
  alertId: string
): Promise<Alert> => {
  const response = await api.patch<ApiResponse<Alert>>(
    `/alerts/${alertId}/acknowledge`
  );

  return response.data.data;
};
