# Vrein Carousel - NubeSDK Implementation

Carrusel custom para Tienda Nube usando **NubeSDK Oficial** con integración de API externa.

> ⚠️ **Migración Reciente**: Actualizado para usar paquetes oficiales de `@tiendanube/nube-sdk-*`  
> Ver [`MIGRATION-STATUS.md`](MIGRATION-STATUS.md) para el estado completo de la migración.

## 🚀 Características

- ✅ **NubeSDK Oficial**: Usando paquetes `@tiendanube/nube-sdk-types`, `nube-sdk-jsx` y `nube-sdk-ui` v0.16.0
- ✅ **Navegación Dinámica**: Re-renderiza automáticamente al navegar entre páginas (Home/PDP/PLP)
- ✅ **API Externa**: Integración completa con BrainDW API
- ✅ **Responsive**: Optimizado para todas las pantallas
- ✅ **Performance**: Build optimizado (11.90 kB, gzip: 3.35 kB)
- ✅ **Multilingual**: Soporte para ES/EN/PT
- ✅ **TypeScript**: Tipado completo con tipos oficiales

## 🛠️ Desarrollo

### Instalación

```bash
npm install
```

### Desarrollo

```bash
npm run dev
```

El servidor de desarrollo correrá en `http://localhost:8080`

### Build para producción

```bash
npm run build
```

Los archivos compilados estarán en `dist/main.min.js` (11.90 kB, gzip: 3.35 kB)

## 📦 Paquetes Instalados

```json
{
  "@tiendanube/nube-sdk-types": "^0.100.0",
  "@tiendanube/nube-sdk-jsx": "^0.22.0",
  "@tiendanube/nube-sdk-ui": "^0.23.0"
}
```

## 🔧 Configuración

### Variables de entorno (.env)

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_DEFAULT_STORE_ID=123456  
VITE_DEFAULT_HASH=abc123def456
```

### Parámetros de script

El carrusel obtiene configuración desde el SDK state de TiendaNube y parámetros del script:

```html
<script src="https://tu-domain.com/main.min.js"></script>
```

#### Parámetros requeridos (desde SDK state):
- `state.storeId`: ID de la tienda (automático desde NubeSDK)
- `state.context.branchOffice`: Sucursal/branch (automático desde NubeSDK)
- **`braindw_hash`**: Hash único del carrusel (configurar en Partner Portal)

#### Configuración en Partner Portal:

```json
{
  "settings": {
    "braindw_hash": "abc123def456789"
  }
}
```

Este hash se usa para cargar la configuración desde BrainDW API.

## 📦 Integración con BrainDW API

El carrusel usa dos APIs:

### 1. BrainDW API - Configuraciones de carrusel

```
GET https://s2.braindw.com/api/slider-products
```

**Query params:**
- `hash`: Hash único del carrusel (desde `braindw_hash` setting)
- `branchOffice`: Sucursal de la tienda
- `whitelabel`: 'false'
- `email`: '' (vacío)
- `u`: '' (vacío)
- `storeId`: ID de la tienda

**Respuesta esperada:**

```json
{
  "SliderProducts": [
    {
      "Products": ["SKU-001", "SKU-002", "SKU-003"],
      "Title": "Productos Destacados",
      "Section": "home",
      "Type": "slider",
      "Link": "/collections/destacados"
    }
  ]
}
```

### 2. TiendaNube API - Productos

```
GET https://api.tiendanube.com/v1/{store_id}/products
```

**Query params:**
- `ids`: Lista de IDs separados por comas (ej: "123,456,789")

**Respuesta:**

```json
[
  {
    "id": 123,
    "name": {
      "es": "Producto Ejemplo",
      "en": "Example Product", 
      "pt": "Produto Exemplo"
    },
    "images": [
      {
        "id": 456,
        "src": "https://..."
      }
    ],
    "variants": [
      {
        "id": 789,
        "price": "99.99",
        "promotional_price": "79.99",
        "stock": 10
      }
    ]
  }
]
```

## 🏗️ Estructura del proyecto

```
src/
├── apis/              # Capa de comunicación HTTP con APIs
│   ├── CaptureServiceV2.ts    # Eventos de captura (product_view, category_view, add_to_cart)
│   ├── GuidService.ts         # Obtención de GUID (legacy)
│   ├── GuidServiceV2.ts       # Obtención de GUID v2
│   ├── MetricsServiceV2.ts    # Métricas (cart-add, cart-change, carouselclic, pageview)
│   ├── NubeService.ts         # Detalle de producto por ID (TiendaNube)
│   ├── PersistenceServiceV2   # Eventos de persistencia unificados (cart, category, search, etc.)
│   ├── PostGenericService.ts  # Helper genérico para POST al backend
│   ├── SettingsStoreService.ts# Configuraciones públicas (slider, banner, modal, diseño)
│   ├── TrackingBannerService.ts# Banners por estrategia
│   ├── TrackingModalService.ts# Bloques de modal por sección
│   └── TrackingService.ts     # Config de carruseles por estrategia
├── components/          # Componentes de UI funcionales (sin hooks)
│   ├── Banner.tsx           # Banner con imagen de fondo y SmartCountdown opcional
│   ├── BannerSkeleton.tsx   # Placeholder de carga para banner
│   ├── Card.tsx             # Tarjeta de producto (LinkCard, ImageCard, InfoCard)
│   ├── Carousel.tsx         # Carrusel de productos con SideScroll y tags
│   ├── CarouselSkeleton.tsx # Placeholder de carga para carrusel y banner
│   ├── DiscountTag.tsx      # Etiqueta de descuento
│   ├── FreeShippingTag.tsx  # Etiqueta de envío gratis
│   ├── LastViewedWidget.tsx # Widget "últimos vistos" con panel deslizable
│   ├── SmartCountdown.tsx   # Contador regresivo absoluto para banners
│   ├── Tags.tsx             # Componente base Tag
│   └── theme.ts             # Tokens de diseño (CSS variables)
├── config/              # Configuración de entorno
│   └── api.ts             # URL base de la API
├── constants/           # Constantes estáticas
│   └── icons.tsx          → SVG de icono envío gratis
├── debug/               # Modo debug y overrides QA (solo desarrollo)
│   ├── applyDebugHardcodes.ts     # Mapeo de IDs reales → IDs de QA
│   ├── debugMode.ts               # Resolución de ?vrein_debug, ?vrein_mock, ?vrein_override
│   ├── debugOverrides.ts          # IDs de tienda y carrusel de QA, estado de overrides
│   └── DebugSlotLabel.tsx         # Badge visual con sectionId (solo debug)
├── functions/           # Utilidades de funcionalidad
│   └── slotsenabled.ts        # Obtiene slots habilitados por estrategia
├── handlers/            # Manejadores de eventos del SDK Nube
│   ├── handleCartAdd.ts     # Evento carrito: agregar producto
│   ├── handleCartRemove.ts  # Evento carrito: remover producto
│   ├── handleCartUpdate.ts  # Evento carrito: actualizar cantidad
│   ├── handleCartView.ts    # Evento carrito: ver carrito
│   ├── handleLocationUpdate.tsx# Orquestador principal en cada navegación
│   └── handleVariantSelect.ts # Evento selección de variante de producto
├── mocks/               # Fixtures para desarrollo/QA
│   ├── bannerMock.ts        # Banners mockeados
│   └── modalBlockMock.ts    # Bloques de modal mockeados
├── render/              # Orquestación de renderizado por slot
│   ├── bannerRenderer.tsx   # Fetch de banners + construcción de items UI
│   ├── carouselRenderer.tsx # Fetch de sliders + envío de impresiones
│   ├── errorRenderer.ts     # Render de errores en before_footer
│   ├── renderAllSlots.tsx   # Renderiza carruseles + banners en slots de página
│   └── renderSlotTypeModal.tsx# Renderiza modal o dropdown según tipo de bloque
├── services/            # Lógica de negocio y orquestación
│   ├── ApisVreinService.ts    # Envía persistencia/capture/métricas por estrategia
│   ├── AsyncStorageService.ts  # Wrapper sobre asyncLocalStorage del SDK
│   ├── BrainDWService.ts      # Singleton para tracking contra s2.braindw.com
│   ├── ContextBuilder.ts      # Construye contexto por tipo de página
│   ├── CountdownService.ts    # Temporizadores SmartCountdown con deduplicación
│   ├── DesignConfigService.ts # Fetch cacheado de configuración de diseño por tienda
│   ├── index.ts               # Exports de servicios y tipos
│   └── NavigationService.ts   # Actualiza estado de navegación en storage
├── utils/               # Utilidades puras
│   ├── cardDataRender.ts    # Transformación de datos de producto para tarjetas
│   ├── countdown.ts         # Cálculo puro de cuenta regresiva
│   ├── fetchWithTimeout.ts  # Fetch con timeout y AbortController
│   ├── formatPrice.ts       # Formateo de precios (Intl es-AR, ARS)
│   ├── isObjectEmpty.ts     # Validación de objeto vacío
│   ├── positions.ts         # Mapeo de posiciones de etiquetas
│   └── tags.ts              # Extracción de configuración de tags
├── main.tsx             # Punto de entrada NubeSDK. Exporta App(nube).
├── types.ts             # Todas las interfaces TypeScript del proyecto
└── vite-env.d.ts        # Declaraciones de variables de entorno Vite
```

## 🔄 Cómo funciona la navegación dinámica

El carrusel usa el sistema de eventos de NubeSDK para detectar cambios de ruta:

```typescript
// Event listener captura TODOS los eventos del SDK
nube.on('*', (state: Readonly<NubeSDKState>, event: string) => {
  // Detecta navegación entre páginas
  if (event === 'location:updated' || event.includes(':update') || event === 'page:loaded') {
    renderCarousels(state); // Re-renderiza con nueva configuración
  }
});
```

### Ciclo de vida:

1. **Carga inicial**: `renderCarousels()` se ejecuta con estado inicial
2. **Usuario navega**: Home → PDP → PLP → etc.
3. **SDK emite evento**: `'location:updated'`
4. **App detecta**: Event listener captura el evento
5. **Re-renderiza**: Se ejecuta `renderCarousels(state)` con nuevo contexto
6. **API BrainDW**: Carga configuración para la nueva página

### Integraciones API:

```typescript
// 1. Obtener configuración BrainDW
const configs = await fetchCarouselConfigs(hash, storeId, branchOffice);
// → GET s2.braindw.com/api/slider-products?hash=...&storeId=...

// 2. Obtener productos desde TiendaNube
// → GET api.tiendanube.com/v1/{storeId}/products?ids={id1},{id2}

// 3. Renderizar múltiples carruseles
configs.forEach(config => {
  nube.render(`before_footer`, box({ children: [...] }));
});
```

## 🚀 Deployment

### 1. Build del proyecto

```bash
npm run build
```

### 2. Subir `dist/main.min.js` a tu servidor

### 3. Configurar en Partner Portal

1. Ir a tu aplicación en Partner Portal
2. Crear/editar script
3. ✅ **Activar "Uses Nube SDK"**
4. URL del script: `https://tu-domain.com/main.min.js`

### 4. Para desarrollo

1. ✅ **Activar "Development mode"**
2. Development URL: `http://localhost:8080/main.min.js`

## 🔍 Testing

### Desarrollo local

```bash
# Terminal 1: API existente
cd ../api
npm run dev

# Terminal 2: NubeSDK
npm run dev
```

### Testing en tienda

1. Instalar tu app en una tienda de prueba
2. El script se inyectará automáticamente
3. El carrusel aparecerá en `before_footer`

### Debug

En desarrollo, variables globales disponibles:

```javascript
// En consola del navegador
VreinCarousel.getScriptParams()
VreinCarousel.validateConfig(storeId, hash)
```

## 📱 Slots disponibles

Puedes cambiar donde aparece el carrusel modificando el slot en `main.tsx`:

```tsx
nube.send("ui:slot:set", () => ({
  ui: {
    slots: {
      // Cambiar por el slot deseado:
      before_footer: <CarouselWithData ... />,
      // header: <CarouselWithData ... />,
      // after_header: <CarouselWithData ... />,
      // before_products: <CarouselWithData ... />,
    }
  }
}))
```

## 🐛 Troubleshooting

### Script no carga

1. ✅ Verificar "Uses Nube SDK" está activado
2. ✅ URL del script es correcta
3. ✅ Cache del Partner Portal (esperar unos minutos)

### No aparecen productos

1. ✅ Store ID es correcto
2. ✅ Hash existe en tu API
3. ✅ API está funcionando: `/api/slider/products/public?store_id=X&hash=Y`
4. ✅ CORS configurado para tu dominio

### Errores en consola

En desarrollo, verificar:

```javascript
VreinCarousel.getScriptParams()
// Debe retornar: { storeId: "123", hash: "abc123", title: "..." }
```

## 📞 Soporte

Logs de debug disponibles en desarrollo:
- `[Vrein Carousel] Configuración: {...}`
- `[Vrein Carousel] App inicializada correctamente`
- Errores de validación se muestran visualmente

---

Desarrollado para Tienda Nube con ❤️