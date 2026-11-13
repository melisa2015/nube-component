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
    colors: {
      enabled: false,
      background: '#ffffff',
      text: '#000000',
      border: '#FFFFFF',
    },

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
  },

  card: {
    order: ['name', 'pricedisc', 'price'],
  },

  typography: {
    titles: {
      fontFamily: 'League_Spartan',
      fontSize: 24,
      isBold: true,
    },

    texts: {
      fontFamily: 'Public Sans',
      fontSize: 16,
      isBold: false,
    },
  },
};