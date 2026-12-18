// GET/POST /slider/config — el backend solo devuelve estos tres campos
// (SliderAdminController.GetConfig); created_at/updated_at viven en la tabla
// pero no se exponen.
export interface ISliderConfig {
  store_id: number;
  hash: string;
  enabled: boolean;
}

// NEW - Multi-strategy types
export type StrategyType = "home" | "product" | "category" | "search";

// Tipos aceptados al guardar: los 4 tabs más "no-search" (Búsqueda no encontrada)
export type SliderStrategyType = StrategyType | "no-search";

export interface SliderPosition {
  slider_number: string;
  slider_id: string;
  slot: string;
}

export interface ISliderStrategySettings {
  id?: number;
  strategy_type: StrategyType;
  enabled: boolean;
  created_at: string;
  updated_at: string;
  sliders: SliderPosition[];
}

export interface ISliderStrategiesResponse {
  strategies: {
    home?: ISliderStrategySettings;
    product?: ISliderStrategySettings;
    category?: ISliderStrategySettings;
    search?: ISliderStrategySettings;
    no_search?: ISliderStrategySettings;
  };
  enabled: boolean;
}

export interface BannerPosition {
  banner_number: string;
  banner_id: string;
  slot: string;
}

export interface IBannerStrategySettings {
  id?: number;
  strategy_type: StrategyType;
  enabled: boolean;
  banners?: BannerPosition[];
  created_at: string;
  updated_at: string;
}

export interface IBannerStrategiesResponse {
  strategies: {
    home?: IBannerStrategySettings;
    product?: IBannerStrategySettings;
    category?: IBannerStrategySettings;
    search?: IBannerStrategySettings;
  };
}

export interface IModalStrategiesResponse {
  id?: number;
  enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface SliderDataProviderChildrenProps {
  strategies: ISliderStrategiesResponse | null;
  design: ISliderDesignConfigResponse | null;
  onSaveStrategy: (
    strategyType: SliderStrategyType,
    hash: string,
    enabled: boolean,
    sliders: SliderPosition[]
  ) => Promise<void>;
  isLoadingStrategies: boolean;
  onSaveDesign: (data: ISaveDesignPayloadVrein) => Promise<void>;
  isLoadingDesign: boolean;
}

// Settings banners Vrein


// Settings diseno carousels Vrein

export interface IResponsiveVrein<T> {
  desktop: T;
  mobile: T;
}

export type SizeUnitVrein = "px" | "em";

export interface ISizeVrein {
  value: number;
  unit: SizeUnitVrein;
}

export interface ICardGapVrein {
  top: ISizeVrein;
  bottom: ISizeVrein;
  between: ISizeVrein;
}

export type discountDisplay = "tag" | "infocard";

export type ColorPickerVrein = "background" | "text" | "border";

export type ColorVrein = string;

export interface IColorsVrein {
  enabled: boolean;
  background: ColorVrein;
  text: ColorVrein;
  border: ColorVrein;
}

export type TagPositionVrein =
  | "topleft"
  | "topright"
  | "bottomleft"
  | "bottomright"
  | "topcenter"
  | "bottomcenter"
  | "topleftinf"
  | "toprightinf"
  | "bottomleftinf"
  | "bottomrightinf"
  | "topcenterinf"
  | "bottomcenterinf";

export type TagIdVrein = "free_shipping" | "discount";

export type TagNameVrein = "Etiqueta de envío gratis" | "Etiqueta de descuento";

export interface ITagVrein {
  id: TagIdVrein;
  name: TagNameVrein;
  background: ColorVrein;
  text: ColorVrein;
  displaytype?: discountDisplay;
  position: TagPositionVrein;
}

export interface IColorFieldVrein {
  title: string;
  type: ColorPickerVrein;
  value: string;
  onChange: (value: string) => void;
}

export interface ICarouselSettingsVrein {
  gap: IResponsiveVrein<ISizeVrein>;
  items: IResponsiveVrein<number>;
  titleGap: IResponsiveVrein<ISizeVrein>;
  sideGap: IResponsiveVrein<ISizeVrein>;
  cardGap: IResponsiveVrein<ICardGapVrein>;
}

export type CardElementIdVrein =
  | "name"
  | "pricedisc"
  | "price"
  | "porcentage";

export interface ICardSettingsVrein {
  order: CardElementIdVrein[];
}

export interface ITypographyStyleVrein {
  fontSize: number;
  fontWeight: number;
}

export interface ITypographySettingsVrein {
  titles: ITypographyStyleVrein;
  texts: ITypographyStyleVrein;
  precios: ITypographyStyleVrein;
}

export interface ISliderDesingVrein {
  tags: ITagVrein[];
  carousel: ICarouselSettingsVrein;
  card: ICardSettingsVrein;
  typography: ITypographySettingsVrein;
}

export interface ISaveDesignPayloadVrein {
  hash: string;
  settings: ISliderDesingVrein;
}

// GET /setting/diseno — respuesta del backend (SliderAdminController.GetDesign)
export interface ISliderDesignConfigResponse {
  store_id: number;
  hash: string;
  settings: ISliderDesingVrein;
}