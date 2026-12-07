
import api from "./api";

export interface HealthResponse {
  success: boolean;
  message: string;
  service: string;
  timestamp: string;
}

export const checkApiHealth = async (): Promise<HealthResponse> => {
  const response = await api.get<HealthResponse>("/health");
  return response.data;
};
