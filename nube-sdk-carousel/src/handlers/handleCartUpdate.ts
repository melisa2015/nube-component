import type { NubeSDKState, Customer, Cart } from "@tiendanube/nube-sdk-types";
import { AsyncStorageService } from "../services";
//import { updateNavigationState } from "./NavigationService";
//import { trackProductById } from "../apis/ProductTrackingService";
import { cartUpdatedPersistence, CartItems } from "../apis/PersistenceServiceV2";
import { cartChangeMetrics, pageViewMetrics } from "../apis/MetricsServiceV2";

export async function handleCartUpdate (state: NubeSDKState, _storageService: AsyncStorageService, guid: string) {

  if (!state?.cart) return;

  const items: CartItems[] = (state.cart as Cart).items.map(
    (item): CartItems => ({
      ProductTitle: item.name,
      ProductCode: item.product_id.toString(),
      ProductQuantity: item.quantity,
      ProductPrice: item.price,
      PriceTotal: Number(item.price) * item.quantity,
      ProductSku: item.sku || item.id?.toString() || "",
      ProductUrlImage: item.thumbnail || "",
    })
  );
    
  await cartUpdatedPersistence({
    store_id: state?.store.id,
    cartId: state.cart.id,
    items,
    url: state.location.url,
    guid,
    email: (state.customer as Customer)?.contact?.email ?? '',
  });

  await cartChangeMetrics({
    store_id: state?.store.id,
    cartId: state.cart.id,
    items,
    url: state.location.url,
    guid,
    email: (state.customer as Customer)?.contact?.email ?? '',
  });
  
  // Métrica: pageview_cart_state
  await pageViewMetrics({
    store_id: state.store.id,
    url: state.location.url,
    guid,
    email: (state.customer as Customer)?.contact?.email ?? '',
  });

}