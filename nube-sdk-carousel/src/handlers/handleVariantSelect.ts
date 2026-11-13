import type { NubeSDKState } from "@tiendanube/nube-sdk-types";
import { AsyncStorageService } from "../services";
import { updateNavigationState } from "../services/NavigationService";

export async function handleVariantSelect(
  state: NubeSDKState,
  storageService: AsyncStorageService,
  guid: string
) {
  const payload = state.eventPayload;
  const sku = (payload as any)?.id;

  if (sku) {
    await storageService.updateLastSku(String(sku));
    console.log('[BrainDW] lastSku guardado:', sku);
  } else {
    console.warn('[BrainDW] No se encontró SKU en eventPayload:', payload);
  }

  await updateNavigationState(state, storageService);
}