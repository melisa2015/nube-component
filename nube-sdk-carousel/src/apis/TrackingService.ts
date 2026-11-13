import type { IStrategyContext } from "../services/ContextBuilder";
import type { ISliderProductsResponsex, StrategyType } from "../types";
import { apiClient } from "./apiClient";

export async function fetchSliderByStrategy(
  storeId: string,
  strategyType: StrategyType,
  context: IStrategyContext,
  section_id?: string,
  guid?: string
): Promise<ISliderProductsResponsex> {
  try {
    const body: Record<string, unknown> = { ...context, guid };

    if (section_id) {
      body.section_id = section_id;
    }

    const data = await apiClient.post<ISliderProductsResponsex>(
      `/slider/tracking/public?store_id=${storeId}&strategy_type=${strategyType}`,
      body
    );

    if (data?.carousels?.length > 0) {
      console.log("[BrainDW] Fetching respuesta:", data);
    }

    return data;
  } catch (error) {
    console.error("[BrainDW] Error fetching products:", error);
    return { carousels: [] };
  }
}
