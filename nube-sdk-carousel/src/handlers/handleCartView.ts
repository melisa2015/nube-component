import type { NubeSDKState, Customer, Cart } from "@tiendanube/nube-sdk-types";
import { cartViewPersistence, CartItems } from "../apis/PersistenceServiceV2";

export async function handleCartView(state: NubeSDKState, guid: string) {
  console.log('[BrainDW] CART VIEW');
  if (!state.cart.items.length) return;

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

  await cartViewPersistence({
    store_id: state.store.id,
    cartId: state.cart.id,
    items,
    url: state.location.url,
    guid,
    email: (state.customer as Customer)?.contact?.email ?? '',
  });
}