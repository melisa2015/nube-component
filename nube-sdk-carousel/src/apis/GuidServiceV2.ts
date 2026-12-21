import { apiClient } from "./apiClient";

export interface GuidResponse {
  guid?: string;
}

export async function getGuidv2(currentguid = "", storeId = ""): Promise<GuidResponse | null> {
  try {
    const raw = await apiClient.getText(
      `/guid?currentguid=${encodeURIComponent(currentguid)}&_=${Date.now()}&store_id=${storeId}`
    );

    const text = raw.trim();

    if (text.startsWith("{")) {
      try {
        const parsed = JSON.parse(text) as GuidResponse;
        if (parsed && typeof parsed === "object") {
          return parsed;
        }
      } catch {
        // No es JSON válido: se trata como texto plano.
      }
    }

    return text ? { guid: text } : null;
  } catch (error) {
    console.error(
      "[GuidService] Exception sending GuidService:",
      error
    );
    return null;
  }
}
