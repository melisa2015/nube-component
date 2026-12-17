import type { NubeSDKState, ProductDetails } from "@tiendanube/nube-sdk-types";
import { formatPrice } from "./formatPrice";

export function cardDataRender(
  product: ProductDetails,
  locale: "es" | "en" | "pt",
  initialState: NubeSDKState
) {
  const image = product.images![0];
  const variant = product.variants![0];

  const name =
    product.name?.[locale] ??
    product.name?.es ??
    product.name?.en ??
    "Producto";

  const price = Number(variant.price);
  const promo = Number(variant.promotional_price);
  const compareAt = Number(variant.compare_at_price);

  const hasPromo = variant.promotional_price && promo > 0;
  const hasCompareAt = variant.compare_at_price && compareAt > 0;

  // Precio final a mostrar: promocional si existe, si no el precio de venta.
  const finalValue = hasPromo ? promo : price;
  const finalSource = hasPromo ? variant.promotional_price : variant.price;

  // Precio de referencia (tachado): compare_at_price si existe; si no, el
  // precio de venta cuando hay una promoción activa. cost no se usa (no está
  // disponible desde el ambiente productivo de una tienda).
  let referenceSource: string | null | undefined;
  if (hasCompareAt && compareAt > finalValue) {
    referenceSource = variant.compare_at_price;
  } else if (hasPromo && price > 0 && price > promo) {
    referenceSource = variant.price;
  }

  const referenceValue = referenceSource ? Number(referenceSource) : undefined;

  const percentOff =
    referenceValue && finalValue > 0 && finalValue < referenceValue
      ? Math.round(((referenceValue - finalValue) / referenceValue) * 100)
      : undefined;

  const url = initialState?.location?.url;

  return {
    image,
    variant,
    name,
    formattedPrice: formatPrice(finalSource),
    formattedPromo: formatPrice(referenceSource),
    formattedPercentOff: percentOff
      ? `${percentOff}% OFF`
      : undefined,
    url,
  };
}