import type { ProductDetails } from "@tiendanube/nube-sdk-types";
import type { IStrategyContext } from "../services/ContextBuilder";
import type { ISliderProductsResponsex, StrategyType } from "../types";
import { apiClient } from "./apiClient";
import { fetchProductByIdv2 } from "./NubeService";

const DEFAULT_PRODUCT_IDS = [386714805, 386714929, 386715050, 386797931, 386798088, 386798010, 386797715, 386798010];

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
      console.log("[BrainDW] Fetching respuesta slider:", data);

      for (const carousel of data.carousels) {
        if (carousel.products?.length === 0) {
          const fetched = await Promise.all(
            DEFAULT_PRODUCT_IDS.map((id) => fetchProductByIdv2(id, Number(storeId)))
          );
          // El producto del endpoint trae categories como objetos; el resto
          // del flujo lo consume como ProductDetails (no lee categories).
          carousel.products = fetched.map((r) => r.product) as unknown as ProductDetails[];
          carousel.count = carousel.products.length;
        }
      }
    }

    console.log("DATA SLIDER TRACKING: ", data);
    return data;
  } catch (error) {
    console.error("[BrainDW] Error fetching products:", error);
    return { carousels: [] };
  }
}
