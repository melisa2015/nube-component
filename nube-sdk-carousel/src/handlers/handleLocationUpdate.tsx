import type {
  NubeSDK,
  NubeSDKState,
  UISlot
} from "@tiendanube/nube-sdk-types";
import AsyncStorageService from "../services/AsyncStorageService";
import ContextBuilder from "../services/ContextBuilder";
import {
  renderError
} from "../render/errorRenderer";
import {
  sentImpressions,
  clearRenderedSlots
} from "../render/carouselRenderer";
import { updateNavigationState } from "../services/NavigationService";
import { sendApisVrein } from "../services/ApisVreinService";
import { renderAllSlots } from "../render/renderAllSlots";
import { renderSlotTypeModal } from "../render/renderSlotTypeModal";

export async function handleLocationUpdate(
  nube: NubeSDK,
  state: NubeSDKState,
  storeId: string,
  contextBuilder: ContextBuilder,
  storageService: AsyncStorageService,
  guid: string
) {
  const url = state.location.url;
  const lastUrl = await storageService.getlastUrl();

  if (lastUrl === undefined) {
    console.log("[BrainDW] Load...");
  } else if (lastUrl === url) {
    console.log("[BrainDW] Reload...");
  } else {
    console.log("[BrainDW] Hashchange...");
  }

   // limpiar siempre
   const slots = state.ui.slots;
   for (const slotName of Object.keys(slots)) {
     nube.clearSlot(slotName as UISlot);
   }

   sentImpressions.clear();
   clearRenderedSlots();

  try {
    let { strategyType, context } = await contextBuilder.buildContext(state);

    await renderSlotTypeModal(nube, storeId, strategyType, context, guid, storageService);

    await renderAllSlots(nube, storeId, strategyType, context, guid);

    await updateNavigationState(state, storageService);

    try {
      await sendApisVrein({
        strategyType,
        state,
        guid,
        storeId,
        context,
        lastUrl,
        url,
        nube
      });
    } catch (error) {
      console.error("[BrainDW] Error en sendApisVrein:", error);
    }

  } catch (error) {
    console.error("[BrainDW] Error in location update:", error);
    renderError(nube, "Error actualizando navegación");
  } finally {
    // Por ahora setea lastUrl sin contemplar si algun fetch bdw anteior falla
    try {
      await storageService.updatelastUrl(url);
    } catch (storageError) {
      console.error("[BrainDW] Error al guardar lastUrl:", storageError);
    }
  }
}
