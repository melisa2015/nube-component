import type { ProductDetails } from "@tiendanube/nube-sdk-types";
import type { IStrategyContext } from "../services/ContextBuilder";
import type { ISliderProductsResponsex, StrategyType } from "../types";
import { apiClient } from "./apiClient";
import { fetchProductByIdv2, type ProductByIdResponse } from "./NubeService";

const DEFAULT_PRODUCT_IDS = [386714805, 386714929, 386715050, 386797931, 386798088, 386798010, 386797715, 386798010];
const DEFAULT_FALLBACK_SECTION_ID = "BDW-SNR-Carrusel-1";
const FALLBACK_STRATEGIES: StrategyType[] = ["no-search", "product", "category"];

async function fetchDefaultProducts(storeId: string): Promise<ProductDetails[]> {
  const results = await Promise.allSettled(
    DEFAULT_PRODUCT_IDS.map((id) => fetchProductByIdv2(id, Number(storeId)))
  );

  // El producto del endpoint trae categories como objetos; el resto
  // del flujo lo consume como ProductDetails (no lee categories).
  return results
    .filter(
      (result): result is PromiseFulfilledResult<ProductByIdResponse> =>
        result.status === "fulfilled" && result.value?.product != null
    )
    .map((result) => result.value.product as unknown as ProductDetails);
}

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
        if ((carousel.products?.length ?? 0) === 0) {
          const defaultProducts = await fetchDefaultProducts(storeId);
          if (defaultProducts.length > 0) {
            carousel.products = defaultProducts;
            carousel.count = defaultProducts.length;
          }
        }
      }
    } else if (FALLBACK_STRATEGIES.includes(strategyType)) {
      const defaultProducts = await fetchDefaultProducts(storeId);

      if (defaultProducts.length > 0) {
        const fallback: ISliderProductsResponsex = {
          carousels: [
            {
              sectionid: section_id ?? DEFAULT_FALLBACK_SECTION_ID,
              title: "",
              products: defaultProducts,
              count: defaultProducts.length
            }
          ]
        };

        console.log("DATA SLIDER TRACKING: ", fallback);
        return fallback;
      }
    }

    console.log("DATA SLIDER TRACKING: ", data);
    return data;
  } catch (error) {
    console.error("[BrainDW] Error fetching products:", error);
    return { carousels: [] };
  }
}
