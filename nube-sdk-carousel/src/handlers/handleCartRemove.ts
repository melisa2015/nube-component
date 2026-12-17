import type { NubeSDKState, Customer } from "@tiendanube/nube-sdk-types";
import { AsyncStorageService } from "../services";
import { cartRemovePersistence } from "../apis/PersistenceServiceV2";
import { cartRemoveMetrics } from "../apis/MetricsServiceV2";

export async function handleCartRemove(
  state: NubeSDKState,
  _storageService: AsyncStorageService,
  guid: string
) {
  const payload = state.eventPayload;
  const item = Array.isArray(payload) ? payload[0] : payload;

  const productId = item?.product_id?.toString();

  if (!productId) return;

  await cartRemovePersistence({
    store_id: state.store.id,
    cartId: state.cart.id,
    productId,
    url: state.location.url,
    guid,
    email: (state.customer as Customer)?.contact?.email ?? '',
  });

  await cartRemoveMetrics({
    store_id: state.store.id,
    cartId: state.cart.id,
    productId,
    url: state.location.url,
    guid,
    email: (state.customer as Customer)?.contact?.email ?? '',
  });

}