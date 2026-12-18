import { box } from "@tiendanube/nube-sdk-ui";
import { Carousel } from "../components/Carousel";
import { sendCarouselImpression } from "../apis/MetricsServiceV2";
import { SlotRenderItem } from "../types";

import type {
  NubeSDK,
  UISlot,
  ProductDetails
} from "@tiendanube/nube-sdk-types";

import type { ICarousel, ISaveDesignPayloadVrein } from "../types";

import type {
  IStrategyContext,
  StrategyType
} from "../services/ContextBuilder";

import { fetchSliderByStrategy } from "../apis/TrackingService";
import { getDesignConfig } from "../services/DesignConfigService";
import { resolveStoreId } from "../debug/debugOverrides";
import { DebugSlotLabel } from "../debug/DebugSlotLabel";

const renderedSlots: Record<string, Set<string>> = {};
export const sentImpressions = new Set<string>();

/**
 * Limpia la caché de slots renderizados para evitar crecimiento indefinido
 * entre navegaciones. Se invoca al inicio de cada location update.
 */
export function clearRenderedSlots(): void {
  for (const slot of Object.keys(renderedSlots)) {
    renderedSlots[slot].clear();
    delete renderedSlots[slot];
  }
}
/**
 * Cuenta cuántos carouseles se van a pedir por slot a partir de la
 * configuración ya obtenida (1 slider configurado = 1 llamada a
 * /tracking/public = 1 carousel, confirmado en TrackingService). Se usa
 * para dimensionar el skeleton antes de disparar esas llamadas.
 */
function renderCarousel(
  carousel: ICarousel,
  settings: ISaveDesignPayloadVrein,
  nube: NubeSDK
) {
  if (!carousel) {
    return box({ style: { display: "none" } });
  }

  const productos: ProductDetails[] = carousel.products;

  return (
    <DebugSlotLabel id={carousel.sectionid} key={`slider-${carousel.sectionid}`}>
      <Carousel
        products={productos}
        title={carousel.title}
        sectionId={carousel.sectionid}
        settings={settings}
        nube={nube}
      />
    </DebugSlotLabel>
  );
}

/**
 * Renderiza carruseles en un slot seguro con optimización
 */
export async function renderCarouselPorSlot(
  nube: NubeSDK,
  storeId: string,
  strategyType: StrategyType,
  context: IStrategyContext,
  guid: string,
  carouselSlots: Array<{ slot: string; slider_ids: string[] }> = []
): Promise<SlotRenderItem[]> {
  try {
    const designSettings = await getDesignConfig(storeId);

    // Tienda real vs. tienda de QA. Antes se sobrescribía el parámetro
    // `storeId` adentro del for, así que el primer carrusel de la página
    // consultaba la tienda real y los siguientes la de QA. Ahora se resuelve
    // una vez, antes de los loops, y todos los carruseles usan la misma.
    // Con ?vrein_override=0 (o debug inactivo) queda la tienda real.
    const effectiveStoreId = resolveStoreId(storeId);

    const slotRenderItems: SlotRenderItem[] = [];

    // `slider_ids` ya no se reasigna: la asignación a BDW-Home-Carrusel-5 que
    // estaba acá era inerte, porque for...of enlaza el iterable al entrar.
     for (const { slot, slider_ids } of carouselSlots) {
       const slotName = slot as UISlot;

      if (!renderedSlots[slotName]) {
        renderedSlots[slotName] = new Set();
      }
      /*
      if (renderedSlots[slotName].has(sectionId)) {
        continue;
      }*/

      for (const sectionId of slider_ids) {
        const productsxc = await fetchSliderByStrategy(
          effectiveStoreId,
          strategyType,
          context,
          sectionId,
          guid
        );

        const carousel = productsxc?.carousels?.[0];

        if (!carousel?.products?.length) {
          continue;
        }

        const impressionKey = `${slotName}-${sectionId}-${strategyType}-${guid}`;

        const url = nube.getState().location.url;
        if (!sentImpressions.has(impressionKey)) {/*
          console.log("[BrainDW] Enviando impresión de carrusel:", {
            storeid: effectiveStoreId,
            guid,
            url,
            shelfId: sectionId,
            title: carousel.title,
            slot: slotName,
            strategy: strategyType,
            products: carousel.products
          });*/

          const impressionResponse = await sendCarouselImpression({
            storeid: effectiveStoreId,
            guid,
            url,
            shelfId: sectionId,
            title: carousel.title,
            slot: slotName,
            strategy: strategyType,
            products: carousel.products
          });

          console.log("[BrainDW] Respuesta impresión de carrusel:", impressionResponse);

          sentImpressions.add(impressionKey);
        }

        slotRenderItems.push({
          slot: slotName,
          component: box({
            style: {
              display: "flex",
              flexDirection: "column",
              gap: "20px"
            },
            children: [renderCarousel(carousel, designSettings, nube)]
          })
        });

        renderedSlots[slotName].add(sectionId);
      }
    }
    return slotRenderItems;
  } catch (error) {
    // No dejamos que un fallo puntual (config/diseño/productos) tumbe
    // también los banners y el resto del render de la página.
    console.error("[BrainDW] Error renderizando carruseles:", error);
    return [];
  }
}
