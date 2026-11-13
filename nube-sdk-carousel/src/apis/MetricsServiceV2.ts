import { postBrainDW } from "./PostGenericService";
import { apiClient } from "./apiClient";
import type { ProductDetails } from "@tiendanube/nube-sdk-types";
import type { CartItems } from "../types";

export async function cartAddMetrics(payload: {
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
}) {
  return postBrainDW("/metricas", {
    store_id: payload.store_id,
    action: "cart-add",
    url: payload.url,
    email: payload.email,
    guidcartnumber: payload.guid,
    session: payload.guid,
    productData: payload.product,
  });
}

export async function cartChangeMetrics(payload: {
  store_id: number;
  cartId?: string;
  items: CartItems[];
  url: string;
  email?: string;
  guid?: string;
  clientHash?: string;
}) {
  return postBrainDW("/metricas", {
    store_id: payload.store_id,
    action: "cart-change",
    url: payload.url,
    email: payload.email,
    sessionId: payload.guid,
    guidcartnumber: payload.guid,
    clientHash: payload.clientHash,
    currency: "ARS",
    total: payload.items.reduce((acc, item) => acc + item.PriceTotal, 0),
    vrnProducts: payload.items.map((item) => ({
      productId: item.ProductCode,
      productName: item.ProductTitle,
    })),
  });
}

export async function cartRemoveMetrics(payload: {
  store_id: number;
  cartId?: string;
  productId: string;
  url: string;
  email?: string;
  guid?: string;
  clientHash?: string;
}) {
  return postBrainDW("/metricas", {
    store_id: payload.store_id,
    action: "remove-from-cart",
    url: payload.url,
    email: payload.email,
    sessionId: payload.guid,
    guidcartnumber: payload.guid,
    clientHash: payload.clientHash,
    currency: "ARS",
    vrnProducts: [{ productId: payload.productId }],
  });
}

export async function carouselClickMetrics(payload: {
  store_id: number;
  sessionId?: string;
  cartId?: string;
  email?: string;
  guid?: string;
  url: string;
  eventType: "shelfBDW" | "shelfNAT";
  shelfId: string;
  productData: {
    productId: string;
    productName?: string;
  };
  currency?: string;
}) {
  return postBrainDW("/metricas", {
    store_id: payload.store_id,
    action: "carouselclic",
    url: payload.url,
    email: payload.email,
    session: payload.sessionId ?? payload.guid,
    guidcartnumber: payload.guid,
    shelfId: payload.shelfId,
    eventType: payload.eventType,
    productData: {
      productId: payload.productData.productId,
      productName: payload.productData.productName ?? "",
    },
  });
}

interface CarouselImpressionPayload {
  storeid: string;
  guid: string;
  url: string;
  shelfId: string;
  title?: string;
  slot: string;
  strategy: string;
  products: ProductDetails[];
}

interface IABTestRenderProductRequest {
  store_id: string;
  action: "renderProduct";
  timestamp: string;
  sessionId: string;
  email: string;
  guidcartnumber: string;
  Currency: string;
  url: string;
  Source: {
    Type: string;
    Caller: string;
    Title: string;
    Endpoint: string;
  };
  renderProducts: Array<{
    productId: string;
    productName: string;
  }>;
}

function mapToBackendPayload(
  payload: CarouselImpressionPayload
): IABTestRenderProductRequest {
  return {
    store_id: payload.storeid,
    action: "renderProduct",
    timestamp: new Date().toISOString(),
    sessionId: payload.guid,
    email: "",
    guidcartnumber: "",
    Currency: "ARS",
    url: payload.url,
    Source: {
      Type: "Carousel",
      Caller: payload.shelfId,
      Title: payload.title ?? "",
      Endpoint: payload.shelfId,
    },
    renderProducts: payload.products.map((p) => ({
      productId: String(p.id),
      productName:
        p.name?.es ??
        p.name?.pt ??
        p.name?.en ??
        "",
    })),
  };
}

export async function sendCarouselImpression(
  payload: CarouselImpressionPayload
) {
  try {
    return await apiClient.post<unknown>("/metricas", mapToBackendPayload(payload));
  } catch (err) {
    console.error("[BrainDW] Error sending carousel impression:", err);
  }
}

interface IBrainDWBaseRequest {
  store_id: number;
  url: string;
  email?: string;
  guid?: string;
  clientHash?: string;
}

export async function pageViewMetrics(payload: IBrainDWBaseRequest) {
  try {
    const data = await apiClient.post<unknown>("/metricas", {
      store_id: payload.store_id,
      action: "pageview_cart_state",
      url: payload.url,
      email: payload.email,
      sessionId: payload.guid,
      guidcartnumber: payload.guid,
      clientHash: payload.clientHash,
      vrnProducts: [],
    });

    console.log("[PageViewService] PageView sent successfully:", data);
    return data;

  } catch (error) {
    console.error("[PageViewService] Exception sending PageView:", error);
  }
}

export interface IABTestAddToCartProduct {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

export interface IABTestAddToCartRequest {
  store_id: number;
  session: string;

  email?: string;
  guidcartnumber?: string;

  productData?: {
    productId: string;
    productName: string;
    price: number;
    quantity: number;
  };

  cartData?: {
    items: IABTestAddToCartProduct[];
  };
}

export async function trackABTestAddToCart(
  payload: IABTestAddToCartRequest
) {
  return postBrainDW("/metricas", {
    ...payload,
    action: "cart-add",
  });
}
