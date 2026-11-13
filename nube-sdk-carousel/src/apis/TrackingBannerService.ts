import type { StrategyType, TrackingBanner } from "../types";
import { apiClient } from "./apiClient";

export async function fetchBannerByStrategy(
  storeId: string,
  strategyType: StrategyType,
  section_id?: string,
  guid?: string
): Promise<TrackingBanner[]> {
  try {
    const body: Record<string, unknown> = { guid, section_id };

    return await apiClient.post<TrackingBanner[]>(
      `/banner/tracking/public?store_id=${storeId}&strategy_type=${strategyType}`,
      body
    );
  } catch (error) {
    console.error("[BrainDW] Error fetching banners:", error);
    throw error;
  }
}
