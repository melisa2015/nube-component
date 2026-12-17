import type { NubeSDKState, Customer, Cart } from "@tiendanube/nube-sdk-types";
import { AsyncStorageService } from "../services";
import { updateNavigationState } from "../services/NavigationService";
import { cartAddCapture } from "../apis/CaptureServiceV2";
import { cartInitPersistence, cartAddPersistence, CartItems } from "../apis/PersistenceServiceV2";
import { cartAddMetrics } from "../apis/MetricsServiceV2";

export async function handleCartAdd(
  state: NubeSDKState,
  storageService: AsyncStorageService,
  guid: string
) {
  console.log("[BrainDW] CART_ADD_SUCCESS");

  const payload = state?.eventPayload;
  const item = Array.isArray(payload) ? payload[0] : payload;
  const productId = item?.product_id?.toString();
  if (!productId) return;

  // Actualizamos estado interno del storage
  const productIds = state?.cart?.items?.map(i => i.product_id.toString());
  if (productIds) await storageService.updateCartProducts(productIds);

  await updateNavigationState(state, storageService);

  // CART INIT - envía el estado completo del carrito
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

  await cartInitPersistence({
    store_id: state.store.id,
    cartId: state.cart.id,
    items: items,
    url: state.location.url,
    guid,
    email: (state.customer as Customer)?.contact?.email ?? '',
  });

  // CART ADD - evento unitario del producto agregado
  await cartAddPersistence({
    store_id: state.store.id,
    cartId: state.cart.id,
    url: state.location.url,
    guid,
    email: (state.customer as Customer)?.contact?.email ?? '',
    product: {
      productId,
      productName: item.name,
      quantity: item.quantity,
      price: item.price,
    },
  });

  await cartAddCapture({
    store_id: state.store.id.toString(),
    guid,
    product: {
      id: productId,
      title: item.name,
      image: state.location.url,
      url: state.location.url,
      price: item.price
    }
  });

  await cartAddMetrics({
    store_id: state.store.id,
    cartId: state.cart.id,
    product: {
      productId: productId,
      productName: item.name,
      quantity: item.quantity,
      price: item.price,
    },
    url: state.location.url,
    email: (state.customer as Customer)?.contact?.email ?? '',
    guid
  });

}