import type { StrategyType } from "../services/ContextBuilder";
import { UISlot } from "@tiendanube/nube-sdk-types";
import type { ISaveDesignPayloadVrein } from "../types";
import { apiClient } from "./apiClient";

interface ISliderSlot {
  slider_number: string;
  slider_id: string;
  slot: UISlot;
}

interface IPublicSliderConfig {
  store_id: number;
  strategy_type: StrategyType;
  hash: string;
  enabled: boolean;
  created_at: string;
  updated_at: string;
  id: number;
  sliders: ISliderSlot[];
}

export type PublicStrategyKey =
  | "home"
  | "product"
  | "category"
  | "search"
  | "noSearch";

export type PublicSliderResponse = Partial<
  Record<PublicStrategyKey, IPublicSliderConfig[]>
>;

interface BannerPosition {
  banner_id: string;
  slot: UISlot;
}

interface IBannerStrategySettings {
  store_id: number;
  strategy_type: StrategyType;
  hash: string;
  enabled: boolean;
  created_at: string;
  updated_at: string;
  id: number;
  banners: BannerPosition[];
}

export type PublicBannerResponse = Partial<
  Record<PublicStrategyKey, IBannerStrategySettings[]>
>;

// Mismo shape que IModalStrategiesResponse del panel admin y que
// ModalStrategyConfig del C# — consumido por GET /modal/configuraciones/public.
// La config de modals es GLOBAL (una por tienda), ya no por tipo de página.
// Nota: el backend puede devolver `id: null` cuando no hay configuración.
export interface IPublicModalConfig {
  id?: number | null;
  store_id: number;
  hash: string;
  enabled: boolean;
  created_at: string;
  updated_at: string;
}

export type PublicModalResponse = IPublicModalConfig;

// Caché por sección y storeId
type ConfigSection = "slider" | "banner" | "modal" | "design";
type CacheStore = { [section in ConfigSection]?: unknown };
const sectionCache: { [storeId: string]: CacheStore } = {};

/**
 * Obtiene una sección específica de la configuración pública para un storeId.
 * Si ya está en caché, la devuelve; de lo contrario, la.fetch y la.cachea.
 */
async function fetchPublicConfigSection<T>(
  storeId: string,
  section: ConfigSection
): Promise<T> {
  if (!sectionCache[storeId]) {
    sectionCache[storeId] = {};
  }

  if (sectionCache[storeId][section] !== undefined) {
    return sectionCache[storeId][section] as T;
  }

  let url: string;
  if (section === "design") {
    url = `/slider/diseno/public?store_id=${storeId}`;
  } else if (section === "modal") {
    url = `/modal/configuraciones/public?store_id=${storeId}`;
  } else {
    url = `/configuraciones/public?store_id=${storeId}&widget=${section}`;
  }

  const data = await apiClient.get<T>(url);
  sectionCache[storeId][section] = data;
  return data;
}

export async function fetchPublicSliderSettings(
  storeid: string
): Promise<PublicSliderResponse> {
  const sliderData = await fetchPublicConfigSection<PublicSliderResponse>(
    storeid,
    "slider"
  );
  return sliderData;
}

export async function fetchPublicDiseñoConfig(
  storeid: string
): Promise<ISaveDesignPayloadVrein> {
  const designData = await fetchPublicConfigSection<ISaveDesignPayloadVrein>(
    storeid,
    "design"
  );
  console.log("SETTINGS DISENO: ", designData);
  return designData;
}

export async function fetchPublicBannerSettings(
  storeid: string
): Promise<PublicBannerResponse> {
  const bannerData = await fetchPublicConfigSection<PublicBannerResponse>(
    storeid,
    "banner"
  );
  return bannerData;
}

export async function fetchPublicModalSettings(
  storeid: string
): Promise<PublicModalResponse> {
  const modalData = await fetchPublicConfigSection<PublicModalResponse>(
    storeid,
    "modal"
  );
  return modalData;
}
