import type {
  NubeComponent,
  NubeSDK,
  UISlot
} from "@tiendanube/nube-sdk-types";
import { Box } from "@tiendanube/nube-sdk-jsx";
import { applyDebugHardcodes } from "../debug/applyDebugHardcodes";
import { isObjectEmpty } from "../utils/isObjectEmpty";
import { renderCarouselPorSlot } from "../render/carouselRenderer";
import {
  getBannerData,
  buildBannerItems
} from "../render/bannerRenderer";
import { StrategyType, SlotRenderItem } from "../types";
import { IStrategyContext } from "../services/ContextBuilder";
import {
  startCountdown,
  stopCountdown
} from "../services/CountdownService";
import { CarouselSkeleton } from "../components/CarouselSkeleton";
import { getSlotsEnabled } from "../functions/slotsenabled";
import { DebugSlotLabel } from "../debug/DebugSlotLabel";

let cachedCarouselItems: { slot: string; component: NubeComponent }[] | null =
  null;
let carouselCacheKey = "";
let renderEpoch = 0;

export async function renderAllSlots(
  nube: NubeSDK,
  storeId: string,
  strategyType: StrategyType,
  context: IStrategyContext,
  guid: string
) {
  // El worker persiste entre navegaciones: un countdown de una página anterior
  // no debe quedar corriendo ni hacer que los banners reaparezcan de caché en
  // la página nueva.
  //
  // El corte va acá y no al final a propósito: si esta navegación termina
  // volviendo antes (estrategia deshabilitada, error), o no llega a registrar
  // contador porque ningún banner lo tiene, el timer viejo seguiría pintando
  // los slots de la página anterior.
  stopCountdown("slots");

  // Marca esta renderización como la vigente. Una llamada previa que aún esté
  // pendiente de un await al llegar aquí queda obsoleta: si se registrara su
  // contador después de este stopCountdown, sustituiría el de la navegación
  // que sí está viva.
  const epoch = ++renderEpoch;
  const isCurrent = () => epoch === renderEpoch;
  
  const { enabled, slots } = await getSlotsEnabled(storeId, strategyType);
  console.log("[BrainDW] Listado de ids de sliders y banners por slot", slots);
  
  if (!enabled) {
    console.log(
      `[BrainDW] Estrategia ${strategyType} deshabilitada. No se renderiza nada.`
    );

    return;
  }

  const watchedSlots = slots.map((item) => item.slot as UISlot);
  const carouselSlots = slots
    .filter(({ slider_ids }) => slider_ids.length > 0)
    .map(({ slot, slider_ids }) => ({ slot, slider_ids }));
  const bannerSlots = slots
    .filter(({ banner_ids }) => banner_ids.length > 0)
    .map(({ slot, banner_ids }) => ({ slot, banner_ids }));

  for (const { slot, slider_ids, banner_ids } of slots) {
    try {
      const skeletons = [
        ...slider_ids.map((slider_id, i) => (
          <DebugSlotLabel id={`${slider_id}-${i}`} key={`${slider_id}-${i}`}>
            <CarouselSkeleton
              key={slider_id}
              nube={nube}
              sectionId={slider_id}
              variant="carousel"
            />
          </DebugSlotLabel>
        )),
        ...banner_ids.map((banner_id, i) => (
          <DebugSlotLabel id={`${banner_id}-${i}`} key={`${banner_id}-${i}`}>
            <CarouselSkeleton
              key={banner_id}
              nube={nube}
              sectionId={banner_id}
              variant="carousel"
            />
          </DebugSlotLabel>
        ))
      ];

       nube.render(slot as UISlot, () => [
         <Box
           key={`skeleton-${slot}`}
           style={{
             display: "flex",
             flexDirection: "column",
             gap: "20px"
           }}
          children={skeletons as any}
        />
      ]);
    } catch (error) {
      console.error("[BrainDW] Error mostrando skeleton:", error);
    }
  }

  try {
    if (isObjectEmpty(context) /*&& storeId === "5971871"*/) {
      //context = applyDebugHardcodes(context);
    }

    // storeId/guid son constantes durante toda la sesión; la URL es lo único
    // que identifica la página renderizada. Sin ella, el caché de carruseles
    // serviría datos de la página anterior.
    const currentCacheKey = `${storeId}-${strategyType}-${guid}-${nube.getState().location.url}`;

    // El carrusel sólo se genera una vez por (store, estrategia, página)
    if (!cachedCarouselItems || carouselCacheKey !== currentCacheKey) {
      cachedCarouselItems = await renderCarouselPorSlot(
        nube,
        storeId,
        strategyType,
        context,
        guid,
        carouselSlots
      );

      carouselCacheKey = currentCacheKey;
    }

    // Datos de banners + detección de slots con countdown, sin renderizar
    // todavía: el texto del contador debe estar presente desde el primer
    // render y ocultarse recién al vencer.
    const { bannerData, countdownSlots: cdSlots } = await getBannerData(
      storeId,
      strategyType,
      guid,
      bannerSlots,
      currentCacheKey
    );

    // Config del primer banner con contador habilitado. El texto y el timer
    // los lleva CountdownService (una instancia propia, "slots"); acá solo
    // queda el string para las pinturas. Vencido o inexistente, el handle
    // devuelve "" y no hay timer: banner sin número.
    const countdownConfig = bannerData.find(
      (banner) => banner.SmartCountdown?.Enabled === true
    )?.SmartCountdown;

    let countdownText = "";

    const buildSlotsGroup = (bannerItems: SlotRenderItem[]) => {
      const allComponents = [
        ...(cachedCarouselItems ?? []),
        ...bannerItems
      ];
      const slotsGroup: Record<string, NubeComponent[]> = {};

      for (const { slot, component } of allComponents) {
        if (!slotsGroup[slot]) {
          slotsGroup[slot] = [];
        }

        slotsGroup[slot].push(component);
      }

      return slotsGroup;
    };

     const renderSlot = (slot: string, components: NubeComponent[]) => {
       nube.render(slot as UISlot, () => [
         <Box
           key={`container-${slot}`}
           style={{
             display: "flex",
             flexDirection: "column",
             gap: "20px"
           }}
          children={components as any}
        />
      ]);
    };

    // Render completo de la página: carruseles + banners, con el texto del
    // countdown ya incluido en el primer paint.
    const renderFullSlots = () => {
      const bannerItems = buildBannerItems(
        nube,
        countdownText
      );
      const slotsGroup = buildSlotsGroup(bannerItems);

      for (const slot in slotsGroup) {
        renderSlot(slot, slotsGroup[slot]);
      }

      for (const slotName of watchedSlots) {
        if (!slotsGroup[slotName]) {
          nube.clearSlot(slotName);
        }
      }
    };

    // Cada tick re-renderiza SOLO los slots con countdown (con el texto
    // actualizado); carruseles y banners sin contador se quedan intactos.
    const renderCountdownSlots = () => {
      const bannerItems = buildBannerItems(
        nube,
        countdownText
      );
      const slotsGroup = buildSlotsGroup(bannerItems);

      for (const slot of cdSlots) {
        if (slotsGroup[slot]) {
          renderSlot(slot, slotsGroup[slot]);
        }
      }
    };

    // Primer render con el texto vigente. Si otra navegación ya renderizó
    // mientras esperábamos un await, esta ruta ya no es la vigente: no tocar
    // los slots ni registrar el contador, que sustituiría el de la navegación
    // que sí está viva.
    if (!isCurrent()) {
      return;
    }

    const countdown = countdownConfig
      ? startCountdown("slots", countdownConfig, (text) => {
        countdownText = text;
        renderCountdownSlots();
      })
      : null;

    // El texto vigente sale del handle, no del primer tick: la primera
    // pintura ya lleva el número correcto sin esperar un segundo.
    countdownText = countdown?.getText() ?? "";

    renderFullSlots();
  } catch (error) {
    console.error("[BrainDW] Error renderizando slots:", error);

    if (!isCurrent()) {
      return;
    }

    for (const slot of watchedSlots) {
      nube.clearSlot(slot);
    }
  }
}