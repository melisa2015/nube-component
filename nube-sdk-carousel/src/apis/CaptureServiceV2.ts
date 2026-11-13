import { postBrainDW } from "./PostGenericService";

export enum NubeCaptureEventType {
  PRODUCT_VIEW = "product_view",
  CATEGORY_VIEW = "category_view",
  ADD_TO_CART = "add_to_cart",
}

export interface NubeCapturePayload {
  store_id: string;
  guid?: string;
  eventType: NubeCaptureEventType;

  product?: {
    id?: string;
    title?: string;
    image?: string;
    url?: string;

    brand?: string | null;
    categoryCode?: string;
    categoryCodes?: string[];

    price?: string | null;
    priceOld?: number;
    priceSale?: number;
  };

  category?: {
    categoryCode?: string;
  };
}

export async function sendCapture(payload: NubeCapturePayload) {
  return postBrainDW("/tracking/capture", payload);
}

export const NubeCapture = {
  send: async (payload: NubeCapturePayload) => {
    return sendCapture(payload);
  },
};

export function productViewCapture(data: {
  store_id: string;
  guid?: string;
  product: NubeCapturePayload["product"];
}) {
  return NubeCapture.send({
    eventType: NubeCaptureEventType.PRODUCT_VIEW,
    store_id: data.store_id,
    guid: data.guid,
    product: data.product,
  });
}

export function categoryViewCapture(data: {
  store_id: string;
  guid?: string;
  categoryCode: string;
}) {
  return NubeCapture.send({
    eventType: NubeCaptureEventType.CATEGORY_VIEW,
    store_id: data.store_id,
    guid: data.guid,
    category: {
      categoryCode: data.categoryCode,
    },
  });
}

export function cartAddCapture(data: {
  store_id: string;
  guid?: string;
  product: NubeCapturePayload["product"];
}) {
  return NubeCapture.send({
    eventType: NubeCaptureEventType.ADD_TO_CART,
    store_id: data.store_id,
    guid: data.guid,
    product: data.product,
  });
}