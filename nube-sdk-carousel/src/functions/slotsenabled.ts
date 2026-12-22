import { StrategyType } from "../types";
import {
  fetchPublicSliderSettings,
  fetchPublicBannerSettings
} from "../apis/SettingsStoreService";

export async function getSlotsEnabled(
  storeId: string,
  strategyType: StrategyType
) {
  const [sliderConfig, bannerConfig] = await Promise.all([
    fetchPublicSliderSettings(storeId),
    fetchPublicBannerSettings(storeId)
  ]); console.log("CONFIG: ", {sliderConfig, bannerConfig})

  const configKey = strategyType === "no-search" ? "noSearch" : strategyType;

  const enabledSliderStrategy = sliderConfig[configKey]?.find(
    (item) => item.enabled === true
  );

  const enabledBannerStrategy = bannerConfig[configKey]?.find(
    (item) => item.enabled === true
  );

  const slotsMap = new Map<
    string,
    {
      slider_ids: string[];
      banner_ids: string[];
    }
  >();

  enabledSliderStrategy?.sliders?.forEach((slider) => {
    const slotData = slotsMap.get(slider.slot) ?? {
      slider_ids: [],
      banner_ids: []
    };

    slotData.slider_ids.push(slider.slider_id);

    slotsMap.set(slider.slot, slotData);
  });

  enabledBannerStrategy?.banners?.forEach((banner) => {
    const slotData = slotsMap.get(banner.slot) ?? {
      slider_ids: [],
      banner_ids: []
    };

    slotData.banner_ids.push(banner.banner_id);

    slotsMap.set(banner.slot, slotData);
  });

  return {
    enabled: Boolean(
      enabledSliderStrategy || enabledBannerStrategy
    ),
    slots: Array.from(slotsMap.entries()).map(([slot, ids]) => ({
      slot,
      ...ids
    }))
  };
}