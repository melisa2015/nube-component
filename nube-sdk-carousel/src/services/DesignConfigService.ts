import { fetchPublicDiseñoConfig } from "../apis/SettingsStoreService";
import type { ISaveDesignPayloadVrein } from "../types";

/**
 * Diseño por defecto Vrein. Único fallback del módulo para `getDesignConfig`:
 * se usa solo si el fetch falla o la respuesta no trae `settings`. Los campos
 * `store_id`/`hash` son neutros (0/"") porque lo que se consume en render es
 * únicamente `settings`.
 */
const DEFAULT_DESIGN: ISaveDesignPayloadVrein = {
  store_id: 0,
  hash: "",
  settings: {
    tags: [
      {
        id: "free_shipping",
        name: "Etiqueta de envío gratis",
        background: "#00a859",
        text: "#ffffff",
        position: "topleft"
      },
      {
        id: "discount",
        name: "Etiqueta de descuento",
        background: "#e63946",
        text: "#ffffff",
        displaytype: "tag",
        position: "topleft"
      }
    ],
    carousel: {
      colors: { enabled: false, background: "#ffffff", text: "#333333", border: "#e0e0e0" },
      gap: { desktop: { value: 16, unit: "px" }, mobile: { value: 12, unit: "px" } },
      items: { desktop: 5, mobile: 2 }
    },
    card: { order: ["name", "pricedisc", "price", "porcentage"] },
    typography: {
      titles: { fontFamily: "inherit", fontSize: 16, isBold: true },
      texts: { fontFamily: "inherit", fontSize: 14, isBold: false }
    }
  },
  created_at: "",
  updated_at: ""
};

let cachedDesignConfig: ISaveDesignPayloadVrein | null = null;
let cachedStoreId = "";

/**
 * Config de diseño del slider (fetchPublicDiseñoConfig) centralizada para todos
 * los renders (slots + modal). El worker persiste entre navegaciones, así que la
 * respuesta se cachea por store durante la sesión: el segundo consumidor
 * (renderAllSlots o renderSlotTypeModal) no repite el fetch.
 *
 * Falla cerrado: si el fetch falla o la respuesta no trae `settings`, devuelve
 * DEFAULT_DESIGN y deja la caché sin setear para reintentar en la próxima página.
 */
export async function getDesignConfig(
  storeId: string
): Promise<ISaveDesignPayloadVrein> {
  if (cachedStoreId === storeId && cachedDesignConfig) {
    return cachedDesignConfig;
  }

  try {
    const config = await fetchPublicDiseñoConfig(storeId);
    if (config?.settings) {
      cachedDesignConfig = config;
      cachedStoreId = storeId;
      return config;
    }
  } catch (error) {
    console.error("[BrainDW] Error fetching diseño:", error);
  }

  return DEFAULT_DESIGN;
}