import type { ISaveDesignPayloadVrein } from "../types";
import { getValoresPosicion, isInfoPosition } from "./positions";

type Tag = ISaveDesignPayloadVrein["settings"]["tags"][number];

export function getCardTags(tags: Tag[]) {
  const tagMap = tags.reduce<Record<string, Tag>>((acc, tag) => {
    acc[tag.id] = tag;
    return acc;
  }, {});

  const freeShippingTag = tagMap.free_shipping;
  const discountTag = tagMap.discount;

  return {
    freeShippingTag,
    discountTag,
    shippingPosition: getValoresPosicion(freeShippingTag?.position),
    discountPosition: getValoresPosicion(discountTag?.position),
    discountPositionName: discountTag?.position,
    discountIsInfoPosition: isInfoPosition(discountTag?.position),
    discountDisplay: discountTag?.displaytype ?? "tag"
  };
}