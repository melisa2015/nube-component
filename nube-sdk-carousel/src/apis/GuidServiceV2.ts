import { apiClient } from "./apiClient";

export async function getGuidv2(currentguid = "", storeId = "") {
  try {
    const data = await apiClient.get<{ guid?: string }>(
      `/guid?currentguid=${encodeURIComponent(currentguid)}&_=${Date.now()}&store_id=${storeId}`
    );

    return data;
  } catch (error) {
    console.error(
      "[GuidService] Exception sending GuidService:",
      error
    );
    return null;
  }
}
