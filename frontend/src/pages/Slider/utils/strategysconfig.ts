import { StrategyType } from "../slider.types";

// Opciones del primer select (elementos individuales)
const generateCarouselOptions = (prefix: string, ids: number[]) => [
  { label: 'Seleccionar', value: '' },
  ...ids.map((id) => ({
    label: `${prefix}-${id}`,
    value: String(id),
  })),
];

export const idCarouselOptions: Record<
  StrategyType | "nosearch",
  { label: string; value: string }[]
> = {
  home: generateCarouselOptions('BDW-Home-Carrusel', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
  product: generateCarouselOptions('BDW-PDP-Carrusel', [1, 2, 3]),
  category: generateCarouselOptions('BDW-PLP-Carrusel', [1]),
  search: generateCarouselOptions('BDW-SR-Carrusel', [1, 2]),
  nosearch: generateCarouselOptions('BDW-SNR-Carrusel', [1, 2]),
};

// Opciones del segundo select (ubicación del carrusel)
export const slotCarouselOptions: Record<StrategyType, { label: string; value: string }[]> = {
  home: [
    { label: 'Seleccionar ubicación', value: '' },
    { label: 'Debajo del header', value: 'after_header' },
    { label: 'Antes del footer', value: 'before_footer' },
    { label: 'Antes de contenido principal', value: 'before_main_content' },
    { label: 'Debajo de product grid', value: 'after_product_grid_item_name' },
  ],
  product: [
    { label: 'Seleccionar ubicación', value: '' },
    { label: 'Debajo del header', value: 'after_header' },
    { label: 'Antes del footer', value: 'before_footer' },
  ],
  category: [
    { label: 'Seleccionar ubicación', value: '' },
    { label: 'Debajo del header', value: 'after_header' },
    { label: 'Antes del footer', value: 'before_footer' },
  ],
  search: [
    { label: 'Seleccionar ubicación', value: '' },
    { label: 'Debajo del header', value: 'after_header' },
    { label: 'Antes del footer', value: 'before_footer' },
  ],
};

export const idBannerOptions: Record<
  StrategyType,
  { label: string; value: string }[]
> = {
  home: generateCarouselOptions('BDW-HOME-IMAGES', [1, 7]),
  product: generateCarouselOptions('BDW-PDP-IMAGES', [1, 4, 9]),
  category: generateCarouselOptions('BDW-PLP-IMAGES', [2, 6]),
  search: generateCarouselOptions('BDW-SR-IMAGES', [3, 8]),
};

// Opciones del segundo select (ubicación del carrusel)
export const slotBannerOptions: Record<StrategyType, { label: string; value: string }[]> = {
  home: [
    { label: 'Seleccionar ubicación', value: '' },
    { label: 'Debajo del header', value: 'after_header' },
    { label: 'Antes del footer', value: 'before_footer' },
    { label: 'Antes de contenido principal', value: 'before_main_content' },
    { label: 'Debajo de product grid', value: 'after_product_grid_item_name' },
  ],
  product: [
    { label: 'Seleccionar ubicación', value: '' },
    { label: 'Debajo del header', value: 'after_header' },
    { label: 'Antes del footer', value: 'before_footer' },
  ],
  category: [
    { label: 'Seleccionar ubicación', value: '' },
    { label: 'Debajo del header', value: 'after_header' },
    { label: 'Antes del footer', value: 'before_footer' },
  ],
  search: [
    { label: 'Seleccionar ubicación', value: '' },
    { label: 'Debajo del header', value: 'after_header' },
    { label: 'Antes del footer', value: 'before_footer' },
  ],
};