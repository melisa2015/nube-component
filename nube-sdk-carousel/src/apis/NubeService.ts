import { apiClient } from "./apiClient";

export async function fetchProductByIdv2(productId: number, storeid: number) {
  return apiClient.get(
    `/product/by-id/public?store_id=${storeid}&product_id=${productId}`
  );
}
