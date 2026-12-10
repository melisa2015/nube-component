import { fetchPublicDiseñoConfig } from "../apis/SettingsStoreService";
import type { ISaveDesignPayloadVrein } from "../types";

let cachedDesignConfig: ISaveDesignPayloadVrein | null = null;
let cachedStoreId = "";

/**
 * Config de diseño del slider (fetchPublicDiseñoConfig) centralizada para todos
 * los renders (slots + modal). El worker persiste entre navegaciones, así que la
 * respuesta se cachea por store durante la sesión: el segundo consumidor
 * (renderAllSlots o renderSlotTypeModal) no repite el fetch.
 *
 * Devuelve siempre la respuesta de `fetchPublicDiseñoConfig`. No hay fallback:
 * si el fetch falla, el error se propaga al llamador.
 */
export async function getDesignConfig(
  storeId: string
): Promise<ISaveDesignPayloadVrein> {
  if (cachedStoreId === storeId && cachedDesignConfig) {
    return cachedDesignConfig;
  }

  const config = await fetchPublicDiseñoConfig(storeId);
  console.log("NOOOO", config)
  cachedDesignConfig = config;
  cachedStoreId = storeId;
  return config;
}