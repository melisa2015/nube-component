import { postBrainDW } from "./PostGenericService";
import type { CartItems } from "../types";

export type { CartItems } from "../types";

export type CategoryViewedPayload = {
  store_id: number;
  categoryId: number;
  categoryName: string;
  url: string;
  email?: string;
  guid?: string;
};

export type ProductViewedPayload = {
  store_id: number;
  productId: string;
  productName: string | undefined;
  price?: string | null;
  brand?: string | null;
  categoryName?: string;
  categoryId?: string;
  imageUrl?: string;
  productUrl?: string;
  url: string;
  email?: string;
  guid?: string;
};

export type CartInitPayload = {
  store_id: number;
  cartId?: string;
  items?: CartItems[];
  url: string;
  email?: string;
  guid?: string;
};

export type CartAddPayload = {
  store_id: number;
  cartId?: string;
  product: {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
  };
  url: string;
  email?: string;
  guid?: string;
};

export type CartUpdatedPayload = CartInitPayload;

export type CartRemovePayload = {
  store_id: number;
  cartId?: string;
  productId: string;
  url: string;
  email?: string;
  guid?: string;
};

export type SearchEmptyPayload = {
  store_id: number;
  query: string;
  url: string;
  email?: string;
  guid?: string;
};

export type SearchResultsPayload = {
  store_id: number;
  query: string;
  url: string;
  email?: string;
  guid?: string;
  results: number;
};

export type CartViewPayload = {
  store_id: number;
  cartId?: string;
  items: CartItems[];
  url: string;
  email?: string;
  guid?: string;
};

/**
 * Internal helper to map specific payloads to the generic persistence event shape.
 */
function buildPersistencePayload(
  eventType: string,
  payload: Record<string, unknown>
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    store_id: payload.store_id,
    url: payload.url,
    email: payload.email,
    guid: payload.guid,
  };

  switch (eventType) {
    case "category_view":
      return {
        ...base,
        categoryId: String(payload.categoryId),
        categoryName: payload.categoryName,
      };
    case "product_view":
      return {
        ...base,
        productId: payload.productId,
        productName: payload.productName,
        price: payload.price != null ? parseFloat(payload.price as string) : null,
        brand: payload.brand,
        category: payload.categoryName, // use categoryName as category
        imageUrl: payload.imageUrl,
        productUrl: payload.productUrl,
      };
    case "cart_init":
      return {
        ...base,
        cartId: payload.cartId,
        items:
          (payload.items as CartItems[] | undefined)?.map((item) => ({
            productId: item.ProductCode, // or ProductSku? We'll use ProductCode as product id
            productName: item.ProductTitle,
            quantity: item.ProductQuantity,
            price: parseFloat(item.ProductPrice),
          })) ?? null,
      };
    case "cart_add":
      return {
        ...base,
        cartId: payload.cartId,
        product: {
          productId: (payload.product as CartAddPayload["product"]).productId,
          productName: (payload.product as CartAddPayload["product"]).productName,
          quantity: (payload.product as CartAddPayload["product"]).quantity,
          price: (payload.product as CartAddPayload["product"]).price,
        },
      };
    case "cart_remove":
      return {
        ...base,
        cartId: payload.cartId,
        productId: payload.productId,
      };
    case "cart_update":
      // same as cart_init
      return {
        ...base,
        cartId: payload.cartId,
        items:
          (payload.items as CartItems[] | undefined)?.map((item) => ({
            productId: item.ProductCode,
            productName: item.ProductTitle,
            quantity: item.ProductQuantity,
            price: parseFloat(item.ProductPrice),
          })) ?? null,
      };
    case "cart_view":
      return {
        ...base,
        cartId: payload.cartId,
      };
    case "cart_closed":
      return {
        ...base,
        cartId: payload.cartId,
      };
    case "search_empty":
      return {
        ...base,
        query: payload.query,
      };
    case "search_results":
      return {
        ...base,
        query: payload.query,
        results: payload.results,
      };
    default:
      throw new Error(`Unknown persistence event type: ${eventType}`);
  }
}

/**
 * Nombre del evento tal como lo espera el endpoint unificado del backend
 * (POST {apiBaseUrl}/persistencia). PersistenceController valida event_type con
 * Enum.TryParse<PersistenceEventType>(body.EventType, ignoreCase: true), así que
 * el valor debe coincidir con el miembro PascalCase del enum — no con la clave
 * interna snake_case que usa buildPersistencePayload.
 */
const EVENT_TYPE_NAMES: Record<string, string> = {
  category_view: "CategoryView",
  product_view: "ProductView",
  cart_init: "CartInit",
  cart_add: "CartAdd",
  cart_remove: "CartRemove",
  cart_update: "CartUpdate",
  cart_closed: "CartClosed",
  cart_view: "CartView",
  search_empty: "SearchEmpty",
  search_results: "SearchResults",
};

/**
 * Sends a persistence event to the unified endpoint.
 */
async function sendPersistenceEvent(
  eventType: string,
  payload: Record<string, unknown>
) {
  const event_type = EVENT_TYPE_NAMES[eventType];
  if (!event_type) {
    throw new Error(`Unknown persistence event type: ${eventType}`);
  }

  const body = {
    ...buildPersistencePayload(eventType, payload),
    event_type,
  };
  return postBrainDW("/persistencia", body);
}

// Exported API functions (keep same signatures for backward compatibility)

export async function categoryViewedPersistence(payload: CategoryViewedPayload) {
  return sendPersistenceEvent("category_view", payload);
}

export async function productViewedPersistence(payload: ProductViewedPayload) {
  return sendPersistenceEvent("product_view", payload);
}

export async function cartInitPersistence(payload: CartInitPayload) {
  return sendPersistenceEvent("cart_init", payload);
}

export async function cartAddPersistence(payload: CartAddPayload) {
  return sendPersistenceEvent("cart_add", payload);
}

export async function cartUpdatedPersistence(payload: CartUpdatedPayload) {
  return sendPersistenceEvent("cart_update", payload);
}

export async function cartRemovePersistence(payload: CartRemovePayload) {
  return sendPersistenceEvent("cart_remove", payload);
}

export async function searchEmptyPersistence(payload: SearchEmptyPayload) {
  return sendPersistenceEvent("search_empty", payload);
}

export async function searchResultsPersistence(payload: SearchResultsPayload) {
  return sendPersistenceEvent("search_results", payload);
}

export async function cartViewPersistence(payload: CartViewPayload) {
  return sendPersistenceEvent("cart_view", payload);
}

export type CartClosedPayload = {
  store_id: number;
  cartId?: string;
  url: string;
  email?: string;
  guid?: string;
};

export async function trackCartClosed(payload: CartClosedPayload) {
  return sendPersistenceEvent("cart_closed", payload);
}