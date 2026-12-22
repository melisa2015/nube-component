import { NubeComponent, ProductDetails, UISlot } from "@tiendanube/nube-sdk-types";

export interface ISliderProduct {
  id: number;
  name: {
    en: string;
    pt: string;
    es: string;
  };
  images: Array<{
    id: number;
    src: string;
  }>;
  variants: Array<{
    id: number;
    price: string;
    sku?: string;
  }>;
  handle: string;
  description?: string;
  published?: boolean;
  categories?: unknown[];
}

export interface ISliderProductsResponse {
  products: ISliderProduct[];
  count: number;
}

// New interfaces for BrainDW API integration
export interface IBrainDWCarouselItem {
  Type: string;
  Section: string;
  Title: string;
  Link: string;
  Products: string[];
  GaEventAction: string;
  GaEventCategory: string;
  GaEventLabel: string;
  Template: null;
  EndpointName: string;
}

export interface IBrainDWTrackingData {
  hash: string;
  branchOffice?: string;
  whitelabel?: boolean;
  email?: string;
  u?: string; // URL path info
  guid?: string;
  sessionId?: string;
  storeId: string;
}

export interface CarouselProps {
  products: ISliderProduct[];
  title?: string;
  storeId?: string;
  hash?: string;
  section?: string;
  link?: string;
  gaEventAction?: string;
  gaEventCategory?: string;
  gaEventLabel?: string;
  onProductClick?: (product: ISliderProduct, index: number) => void;
  onCarouselView?: (section: string) => void;
}

export interface CarouselConfig {
  autoplay?: boolean;
  autoplaySpeed?: number;
  showDots?: boolean;
  showArrows?: boolean;
  itemsPerView?: number;
  gap?: string;
  enableTracking?: boolean;
  trackingEndpoint?: string;
}

export interface BrainDWCarouselContainerProps {
  hash: string;
  storeId: string;
  branchOffice?: string;
  whitelabel?: boolean;
  email?: string;
  urlPath?: string;
  config?: CarouselConfig;
  apiBaseUrl?: string;
  trackingApiUrl?: string;
}

export interface CarouselTrackingEvent {
  action: "view" | "click" | "impression";
  section: string;
  product?: {
    id: number;
    sku: string;
    name: string;
    price: string;
  };
  index?: number;
  timestamp: number;
  sessionId: string;
  guid: string;
  storeId: string;
  hash: string;
}

export interface IProduct {
  id: number;
  name: { es?: string; pt?: string; en?: string };
  canonical_url: string;
  variants?: Array<{
    id: number;
    price: string;
    promotional_price?: string;
    stock: number;
  }>;
  images?: Array<{
    id: number;
    src: string;
    alt?: string;
  }>;
}

export interface CardData {
  image: { id: number; src: string };
  variant: { id: number; price: string | null; promotional_price?: string | null; compare_at_price?: string | null };
  name: string;
  formattedPrice: string | undefined;
  formattedPromo: string | undefined;
  formattedPercentOff: string | undefined;
  url: string;
}

export interface ISliderProductsResponsex {
  carousels: Array<{
    sectionid: string;
    title: string;
    products: ProductDetails[];
    count: number;
  }>;
}

export interface ICarousel {
  sectionid: string;
  title: string;
  products: ProductDetails[];
  count: number;
}

export interface Category {
  id: number;
}

export interface AddedProductInfo {
  ogtitle: string;
  ogimage: string;
  ogurl: string;
  ogcategoriescodes?: Category[];
  ogcodeproduct?: string;
  ogbrand?: string;
  ogcategorycode?: string;
  ogprice?: number;
  ogpriceold?: number;
  ogpricesale?: number;
  iscart?: boolean;
  isPurchase?: boolean;
}

export type StrategyType = "home" | "product" | "category" | "search" | "no-search";

// Nuevo tipo para el slot
export interface PublicSliderSlot {
  slider_number: string;
  slot: string;
}

// Configuración pública de un slider
export interface PublicSliderConfigItem {
  hash: string;
  sliders: PublicSliderSlot[];
  store_id?: number;
  strategy_type?: StrategyType;
  enabled?: boolean;
}

export interface CategoryProduct {
  id: number;
  name: {
    es: string;
  };
  parent: number | null;
  subcategories: number[];
}

export interface IThemeConfig {
  id?: number;
  store_id: number;
  hash: string;
  config: SliderConfig;
  created_at: string;
  updated_at: string;
}

export interface ICucarda {
  id: string;
  background: string;
  text: string;
  encard?: string;
  posicion: string;
}

export interface ICarouselItem {
  desktop: number;
  mobile: number;
}

export interface ICarouselConfig {
  colores: {
    enabled: boolean;
    background: string;
    text: string;
    border: string;
  };
  gap: {
    value: number;
    unit: "px" | "em";
  };
  backgroundimage: string;
  disposicion: string;
  enabledHorizontal: boolean;
  items: ICarouselItem;
}

export interface SliderConfig {
  cucardas: ICucarda[];
  carrusel: ICarouselConfig;
  csscustom: string;
}

// Settings diseno carousels Vrein

export interface IResponsiveVrein<T> {
  desktop: T;
  mobile: T;
}

export type SizeUnitVrein = "px" | "em" | "rem";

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
  position?: TagPositionVrein;
}

export interface IColorFieldVrein {
  title: string;
  type: ColorPickerVrein;
  value: string;
  onChange: (value: string) => void;
}

export interface ICarouselSettingsVrein {
  colors: IColorsVrein;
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
  id?: number;
  store_id: number;
  hash: string;
  settings: ISliderDesingVrein;
  created_at: string;
  updated_at: string;
}

// Record de estrategias
export type PublicSliderConfig = Record<StrategyType, PublicSliderConfigItem[]>;


export interface BannerImage {
  Link: string;
  UrlMobile: string;
  UrlDesktop: string;
}

export interface SmartCountdown {
  DateStart: string;
  DateEnd: string;
  FontSizeDesktop: number;
  FontSizeMobile: number;
  PositionDesktop: string;
  PositionMobile: string;
  FontColor: string;
  Enabled: boolean;
  TimeZoneOffset: number;
}

export interface TrackingBanner {
  Type: string;
  Section: string;
  Title: string;
  Link: string;
  Images: BannerImage[];
  SmartCountdown?: SmartCountdown;
}

export interface SlotRenderItem {
  slot: UISlot;
  component: NubeComponent;
}

export interface CartItems {
  ProductTitle: string;
  ProductCode: string;
  ProductQuantity: number;
  ProductPrice: string;
  PriceTotal: number;
  ProductSku: string;
  ProductUrlImage: string;
}