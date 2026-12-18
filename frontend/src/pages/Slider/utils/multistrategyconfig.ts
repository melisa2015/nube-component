import { StrategyType } from "../slider.types";
import { ISliderDesingVrein } from "../slider.types";

export const STRATEGY_TABS: Array<{
    type: StrategyType;
    label: string;
    description: string;
}> = [
        {
            type: 'home',
            label: 'Home',
            description: 'Recomendaciones en la página principal',
        },
        {
            type: 'product',
            label: 'Producto',
            description: 'Productos relacionados en páginas de detalle',
        },
        {
            type: 'category',
            label: 'Categoría',
            description: 'Recomendaciones en listados de productos',
        },
        {
            type: 'search',
            label: 'Búsqueda',
            description: 'Resultados relacionados a búsquedas',
        },
    ];

export const DEFAULT_SLIDER_CONFIG: ISliderDesingVrein = {
  tags: [
    {
      id: 'free_shipping',
      name: 'Etiqueta de envío gratis',
      background: '#ffffff',
      text: '#000000',
      position: 'topleft',
    },
    {
      id: 'discount',
      name: 'Etiqueta de descuento',
      background: '#ffffff',
      text: '#000000',
      displaytype: 'tag',
      position: 'bottomleft',
    },
  ],

  carousel: {
    gap: {
      desktop: {
        value: 10,
        unit: 'px',
      },
      mobile: {
        value: 10,
        unit: 'px',
      },
    },

    items: {
      desktop: 4,
      mobile: 2,
    },

    titleGap: {
      desktop: {
        value: 24,
        unit: 'px',
      },
      mobile: {
        value: 16,
        unit: 'px',
      },
    },

    sideGap: {
      desktop: {
        value: 20,
        unit: 'px',
      },
      mobile: {
        value: 12,
        unit: 'px',
      },
    },

    cardGap: {
      desktop: {
        top: { value: 12, unit: 'px' },
        bottom: { value: 12, unit: 'px' },
        between: { value: 8, unit: 'px' },
      },
      mobile: {
        top: { value: 10, unit: 'px' },
        bottom: { value: 10, unit: 'px' },
        between: { value: 6, unit: 'px' },
      },
    },
  },

  card: {
    order: ['name', 'pricedisc', 'price'],
  },

  typography: {
    titles: {
      fontSize: 24,
      fontWeight: 700,
    },

    texts: {
      fontSize: 16,
      fontWeight: 400,
    },

    precios: {
      fontSize: 16,
      fontWeight: 700,
    },
  },
};