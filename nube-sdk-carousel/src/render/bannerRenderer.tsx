import { box } from "@tiendanube/nube-sdk-ui";
import type { NubeSDK, UISlot } from "@tiendanube/nube-sdk-types";
import { Banner } from "../components/Banner";
import { fetchBannerByStrategy } from "../apis/TrackingBannerService";
import { SlotRenderItem, TrackingBanner } from "../types";
// Mock deshabilitado: ?vrein_mock ya no carga banners desde el fixture.
// import { bannerSettings, mockBannerResponse } from "../mocks/bannerMock";
import { StrategyType } from "../services";
// import { isMockEnabled } from "../debug/debugOverrides";
import { DebugSlotLabel } from "../debug/DebugSlotLabel";

// Caché de la última respuesta de la API para poder re-renderizar cada
// segundo sin peticiones HTTP. storeId/guid son constantes durante toda la
// sesión, así que la identidad se resuelve con cacheKey (incluye la URL).
let cachedResponse: TrackingBanner[] | null = null;
let cachedSlots: Array<{ slot: UISlot; response: TrackingBanner[] }> | null =
  null;
let cachedKey = "";



// Fase 1: datos. Fetch (o caché) de banners y detección de los slots que
// tienen countdown habilitado. No genera JSX.
export async function getBannerData(
  storeId: string,
  strategyType: string,
  guid: string,
  bannerSlots: Array<{ slot: string; banner_ids: string[] }> = [],
  cacheKey = ""
): Promise<{ bannerData: TrackingBanner[]; countdownSlots: UISlot[] }> {
  try {
    let response = cachedResponse;
    let slots = cachedSlots;

    // Fetch solo si no hay caché o si la página (url) cambió.
    if (!cachedResponse || !cachedSlots || cachedKey !== cacheKey) {
      response = [];
      slots = [];

      // Mock deshabilitado: ?vrein_mock ya no reemplaza los slots reales.
      // Se usan siempre los banner_ids reales que llegan desde la API.
      // Con mock activo (?vrein_mock, default en debug) se tomaba el slot del
      // config mockeado porque el backend puede no tener banner_ids
      // habilitados todavía. Con ?vrein_mock=0 se usaban los banner_ids reales.
      // const slotsSource = isMockEnabled()
      //   ? (bannerSettings[strategyType as keyof typeof bannerSettings] ?? [])
      //       .flatMap((config) =>
      //         (config.banners ?? []).map((banner) => ({
      //           slot: banner.slot,
      //           banner_ids: [banner.banner_id]
      //         }))
      //       )
      //   : bannerSlots;
      const slotsSource = bannerSlots;

       for (const { slot, banner_ids } of slotsSource) {
         const slotName = slot as UISlot;
         const slotResponse: TrackingBanner[] = [];

        for (const banner_id of banner_ids) {
          // Mock deshabilitado: ?vrein_mock ya no sirve datos mock; se consulta
          // siempre la API real.
          // const banners = isMockEnabled()
          //   ? mockBannerResponse
          //   : await fetchBannerByStrategy(
          //       storeId,
          //       strategyType as StrategyType,
          //       banner_id,
          //       guid
          //     );
          const banners = await fetchBannerByStrategy(
            storeId,
            strategyType as StrategyType,
            banner_id,
            guid
          );

          slotResponse.push(...banners);
        }

        if (slotResponse.length) {
          slots.push({ slot: slotName, response: slotResponse });
          response.push(...slotResponse);
        }
      }

      cachedResponse = response;
      cachedSlots = slots;
      cachedKey = cacheKey;
    }

    // Slots cuyo banner tiene countdown habilitado: son los únicos que deben
    // re-renderizarse en cada tick del contador.
     const countdownSlots: UISlot[] = (slots ?? [])
       .filter(({ response: slotResponse }) =>
         slotResponse.some((banner) => banner.SmartCountdown?.Enabled === true)
       )
       .map(({ slot }) => slot);

    return { bannerData: response ?? [], countdownSlots };
  } catch (error) {
    console.error("[BrainDW] Error cargando banners:", error);
    return { bannerData: [], countdownSlots: [] };
  }
}

// Fase 2: UI. Construye los items de banner a partir de la caché de datos.
// Recibe el texto del countdown para que cada render (el primero y cada tick)
// lleve el texto vigente; recién al vencer se pasa texto vacío para ocultarlo.
export function buildBannerItems(
  nube: NubeSDK,
  countdownText?: string
): SlotRenderItem[] {
  try {
    return (cachedSlots ?? []).map(
      ({ slot, response: slotResponse }) => {
        const children = slotResponse.map(
          (banner: TrackingBanner, index: number) => (
            <DebugSlotLabel
              id={banner.Section}
              key={`banner-${banner.Section}-${index}`}
            >
              <Banner
                sectionId={banner.Section}
                title={banner.Title}
                images={banner.Images}
                smartCountdown={banner.SmartCountdown}
                nube={nube}
                currentText={countdownText}
              />
            </DebugSlotLabel>
          )
        );

        return {
          slot,
          component: box({
            style: {
              display: "flex",
              flexDirection: "column",
              gap: "16px"
            },
            children
          })
        };
      }
    );
  } catch (error) {
    console.error("[BrainDW] Error construyendo items de banner:", error);
    return [];
  }
}