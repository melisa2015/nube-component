import { apiClient } from "./apiClient";

export const BRAINDW_BASE_URL = "";

export async function postBrainDW<T>(endpoint: string, body: T) {
  return apiClient.post<unknown>(endpoint, body);
}
