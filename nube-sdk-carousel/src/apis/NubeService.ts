import type { ProductDetails } from "@tiendanube/nube-sdk-types";
import { apiClient } from "./apiClient";
import type { CategoryProduct } from "../types";

// El backend devuelve el producto con las categorías como objetos, no como
// ids (distinto del ProductDetails nativo de TiendaNube).
export interface ProductByIdResponse {
  product: Omit<ProductDetails, "categories"> & {
    categories: CategoryProduct[];
  };
}

export async function fetchProductByIdv2(
  productId: number,
  storeid: number
): Promise<ProductByIdResponse> {
  return apiClient.get<ProductByIdResponse>(
    `/product/by-id/public?store_id=${storeid}&product_id=${productId}`
  );
}
