# docs/init-nubesdk.md

## Introducción y objetivo del documento
Este documento constituye una auditoría técnica y documentación inicial del proyecto **NubeSDK Carousel**, un widget React + NubeSDK que corre dentro de Web Workers en tiendas TiendaNube. El objetivo es describir la arquitectura, tecnologías, dependencias, scripts y convenciones del proyecto para que otros desarrolladores comprendan el entorno tecnológico y puedan trabajar de manera eficiente.

## Resumen general del proyecto
- **Tipo**: Widget NubeSDK para carruseles/banners (Web Worker).
- **Puerto**: 8080 (fijo - debe coincidir con configuración Partner Portal).
- **Funcionalidad principal**: Renderizado de carruseles y banners con productos recomendados, integración con APIs externas (BrainDW, TiendaNube), tracking de eventos y diseño configurable.
- **Arquitectura**: Ejecuta en Web Worker, sin acceso a DOM, localStorage o React hooks. Comunica vía SDK (`nube.getState()`, `nube.render()`, `nube.on()`).
- **Dependencias**: Usa `@tiendanube/nube-sdk-*` oficial, `styled-components` para estilos, y APIs REST para comunicación externa.
- **Output**: Build ESM → `dist/main.min.js` (formato requerido por NubeSDK).

## Stack tecnológico
| Categoría | Tecnologías |
|-----------|-------------|
| **Framework** | React 18.2.0 |
| **Bundler / Build** | Vite 4.4.5 |
| **Lenguaje** | TypeScript 5.0.2 (ES2020) |
| **NubeSDK** | @tiendanube/nube-sdk-types 0.100.0, @tiendanube/nube-sdk-jsx 0.22.0, @tiendanube/nube-sdk-ui 0.23.0 |
| **CSS-in-JS** | styled-components 6.4.2 |
| **Web Worker** | Web Worker API (sin DOM, sin window/document) |
| **Estado/Async Storage** | AsyncStorageService (wrapper sobre asyncLocalStorage del SDK) |
| **Build Output** | ESM (`format: 'es'`), salida: `dist/main.min.js` |
| **Testing** | No test files found; testing no directly part of this package. |
| **Lint / Quality** | ESLint 8.45.0, max-warnings 0 |

## Tecnologías y versiones
- **React**: 18.2.0
- **Vite**: 4.4.5
- **TypeScript**: 5.0.2
- **Node.js**: >=20 (según Dockerfile)
- **Yarn**: 3.2.2 (workspace manager)
- **NubeSDK**: @tiendanube/nube-sdk-types 0.100.0, nube-sdk-jsx 0.22.0, nube-sdk-ui 0.23.0
- **styled-components**: 6.4.2
- **Terser**: 5.46.0 (minificación)

## Dependencias de producción
```json
{
  "@tiendanube/nube-sdk-jsx": "^0.22.0",
  "@tiendanube/nube-sdk-types": "^0.100.0",
  "@tiendanube/nube-sdk-ui": "^0.23.0",
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "styled-components": "^6.4.2"
}
```

## Dependencias de desarrollo
```json
{
  "@types/node": "^20.0.0",
  "@types/react": "^18.2.15",
  "@types/react-dom": "^18.2.7",
  "@typescript-eslint/eslint-plugin": "^6.0.0",
  "@typescript-eslint/parser": "^6.0.0",
  "@vitejs/plugin-react": "^4.0.3",
  "eslint": "^8.45.0",
  "eslint-plugin-react-hooks": "^4.6.0",
  "eslint-plugin-react-refresh": "^0.4.3",
  "terser": "^5.46.0",
  "typescript": "^5.0.2",
  "vite": "^4.4.5"
}
```

## Scripts y comandos disponibles
| Script | Descripción |
|--------|-------------|
| `npm run dev` | Inicia el dev server de Vite (`vite`) en modo desarrollo (puerto 8080). |
| `npm run build` | Build de producción → `dist/main.min.js` (ESM, minificado con terser). |
| `npm run build:custom` | Build custom con script propio (`scripts/build.js`). |
| `npm run lint` | Linter (ESLint) con reglas estrictas (`max-warnings 0`). |
| `npm run preview` | Previsualiza la build de producción localmente. |
| `npm run copy-all` | Copia build a carpeta `public/` para servir. |
| `npm run test:params` | Muestra URL de test con parámetros de ejemplo. |
| `yarn start:frontend` | (desde raíz) Inicia el dev server del frontend admin (puerto 5173). |

## Arquitectura y organización del proyecto
- **Capas**:
  - **UI Components** (`src/components`): Componentes funcionales sin hooks (Banner, Carousel, Card, SmartCountdown, Tags).
  - **API Layer** (`src/apis`): Servicios para HTTP requests (BrainDW, TiendaNube, tracking, metrics, capture).
  - **Services** (`src/services`): Lógica de negocio (ContextBuilder, AsyncStorageService, DesignConfigService).
  - **Handlers** (`src/handlers`): Event listeners del SDK (cart, location, variant).
  - **Render** (`src/render`): Orquestadores para renderizar slots (carousel, banner, error).
  - **Utils** (`src/utils`): Funciones puras (formatPrice, countdowns, fetchWithTimeout).
  - **Config** (`src/config`): Configuración de entorno (URLs API).
  - **Constants** (`src/constants`): Constantes estáticas (iconos SVG).
  - **Mocks** (`src/mocks`): Fixtures para desarrollo/QA.
  - **Debug** (`src/debug`): Modo debug y overrides QA.
- **Patrones**:
  - **Componentes funcionales** sin hooks (Web Worker).
  - **Entry point fijo**: `src/main.tsx` exporta `App(nube: NubeSDK)`.
  - **Event-driven architecture**: SDK events → handlers → render.
- **Convenciones de carpetas**:
  - `src/apis/`: comunicación HTTP con APIs externas.
  - `src/components/`: componentes UI reutilizables.
  - `src/services/`: lógica de negocio y orquestación.
  - `src/handlers/`: eventos del SDK.
  - `src/render/`: orquestación de renderizado.
  - `src/utils/`: helpers puros.

## Estructura de directorios (árbol)
```
nube-sdk-carousel/
├─ src/
│  ├─ apis/
│  │   ├─ CaptureServiceV2.ts
│  │   ├─ GuidServiceV2.ts
│  │   ├─ MetricsServiceV2.ts
│  │   ├─ NubeService.ts
│  │   ├─ PersistenceServiceV2.ts
│  │   ├─ PostGenericService.ts
│  │   ├─ SettingsStoreService.ts
│  │   ├─ TrackingBannerService.ts
│  │   ├─ TrackingModalService.ts
│  │   └─ TrackingService.ts
│  ├─ apis/
│  │   └─ apiClient.ts
│  ├─ components/
│  │   ├─ Banner.tsx
│  │   ├─ BannerSkeleton.tsx
│  │   ├─ Card.tsx
│  │   ├─ Carousel.tsx
│  │   ├─ CarouselSkeleton.tsx
│  │   ├─ DiscountTag.tsx
│  │   ├─ FreeShippingTag.tsx
│  │   ├─ LastViewedWidget.tsx
│  │   ├─ SmartCountdown.tsx
│  │   ├─ Tags.tsx
│  │   └─ theme.ts
│  ├─ config/
│  │   └─ api.ts
│  ├─ constants/
│  │   └─ icons.tsx
│  ├─ debug/
│  │   ├─ applyDebugHardcodes.ts
│  │   ├─ debugMode.ts
│  │   ├─ debugOverrides.ts
│  │   └─ DebugSlotLabel.tsx
│  ├─ functions/
│  │   └─ slotsenabled.ts
│  ├─ handlers/
│  │   ├─ handleCartAdd.ts
│  │   ├─ handleCartRemove.ts
│  │   ├─ handleCartUpdate.ts
│  │   ├─ handleCartView.ts
│  │   ├─ handleLocationUpdate.tsx
│  │   └─ handleVariantSelect.ts
│  ├─ mocks/
│  │   ├─ bannerMock.ts
│  │   └─ modalBlockMock.ts
│  ├─ render/
│  │   ├─ bannerRenderer.tsx
│  │   ├─ carouselRenderer.tsx
│  │   ├─ errorRenderer.ts
│  │   ├─ renderAllSlots.tsx
│  │   └─ renderSlotTypeModal.tsx
│  ├─ services/
│  │   ├─ ApisVreinService.ts
│  │   ├─ AsyncStorageService.ts
│  │   ├─ BrainDWService.ts
│  │   ├─ ContextBuilder.ts
│  │   ├─ CountdownService.ts
│  │   ├─ DesignConfigService.ts
│  │   ├─ index.ts
│  │   └─ NavigationService.ts
│  ├─ utils/
│  │   ├─ cardDataRender.ts
│  │   ├─ countdown.ts
│  │   ├─ fetchWithTimeout.ts
│  │   ├─ formatPrice.ts
│  │   ├─ isObjectEmpty.ts
│  │   ├─ positions.ts
│  │   └─ tags.ts
│  ├─ main.tsx             # Entry point (exports App)
│  ├─ types.ts             # TypeScript interfaces
│  └─ vite-env.d.ts        # Type declarations
├─ public/
│  └─ main.min.js          # Compiled widget (copia del build)
├─ dist/
│  ├─ main.min.js          # Build output (ESM, minificado)
│  └─ test.html            # Página de prueba local
├─ tests/
│  ├─ bannerMock.ts
│  └─ modalBlockMock.ts
├─ .env                   # Variables de entorno locales
├─ .env.example           # Template de variables de entorno
├─ package.json
├─ tsconfig.json
├─ tsconfig.node.json
├─ vite.config.ts
├─ .eslintrc.cjs
├─ Dockerfile
├─ README.md
└─ CHANGES.md
```

## Configuración de build y desarrollo
- **Vite** configurado en `vite.config.ts` con build de biblioteca (lib mode), salida ESM a `dist/main.min.js`, minificado con terser.
- **TypeScript** usa `strict: true`, `jsx: "react-jsx"`, `noEmit: true` (build manejado por Vite).
- **Target**: ES2015 para compatibilidad.
- **Variables de entorno**: `.env` contiene `VITE_API_BASE_URL`, `VITE_DEFAULT_STORE_ID`, `VITE_DEFAULT_HASH`.
- **Puerto fijo**: 8080 (cambiarlo rompe la integración con Partner Portal).
- **Build output**: Formato ESM (`format: 'es'`), nombre de archivo fijo `main.min.js`.

## Sistema de estilos y componentes visuales
- **Estilo**: CSS-in-JS con `styled-components`.
- **Componentes UI**: Usa `@tiendanube/nube-sdk-ui` (Banner, Carousel, Card, SmartCountdown, Tags, etc.).
- **Theme/Tokens**: Definidos como constantes en `src/components/theme.ts` y propiedades de tarjetas.
- **Responsive**: Soporte completo para desktop y mobile (tamaños, fuentes, posiciones diferenciados).

## Comunicación con APIs y servicios externos
- **BrainDW API**: `GET /api/slider-products` para configuraciones de carrusel por hash/store.
- **TiendaNube Product API**: `GET /{store_id}/products` para detalles de productos por ID.
- **API de Tracking**: Envío de eventos (impr, click, add_to_cart) a backend vía `CaptureServiceV2`, `MetricsServiceV2`.
- **Base URL**: Configurable vía `VITE_API_BASE_URL` o extraída del script src en producción.

## Autenticación y autorización
- **Sin auth directa**: El widget no maneja autenticación; confía en la integración del iframe TiendaNube.
- **Store Context**: `storeId` provisto por NubeSDK (`state.location.page`).
- **Branch Office**: Obtenido del contexto (`state.context.branchOffice`).
- **Hash de configuración**: Configurado manualmente en Partner Portal, se pasa como parámetro del script.

## Web Worker constraints
- **Sin DOM API**: No hay acceso a `document`, `window`, `localStorage`, `sessionStorage`.
- **Sin React hooks**: No se usan `useState`, `useEffect`, `useContext`, etc. Los componentes son funciones puras.
- **Comunicación SDK**: Únicamente vía `nube.getState()`, `nube.render()`, `nube.on()`.
- **Almacenamiento async**: Usar `AsyncStorageService` (wrapper sobre `nube.asyncLocalStorage`).

## Calidad de código y herramientas de desarrollo
- **Tipado**: TypeScript estricto (`strict: true`), reglas de lint activas.
- **Lint**: `eslint` con plugins `react-hooks`, `react-refresh`; `max-warnings 0`.
- **Formato**: No se utiliza Prettier explícitamente; ESLint maneja formateo.
- **Minificación**: Terser configurable (`drop_console: false` para debugging).

## Testing
- **Cobertura**: No se encontraron archivos de pruebas (`*.test.*`) dentro de `src/`.
- **Entorno de prueba**: HTML de prueba en `public/test.html` y `dist/test.html`.
- **Parámetros de test**: `npm run test:params` muestra URL con store_id y hash de prueba.

## Variables de entorno y configuración
- **Archivo**: `.env` en la raíz del paquete `nube-sdk-carousel/`.
- **Variables**:
  - `VITE_API_BASE_URL`: URL base de la API externa (ej. `http://localhost:3000/api/tiendanube`).
  - `VITE_DEFAULT_STORE_ID`: ID de tienda para desarrollo local.
  - `VITE_DEFAULT_HASH`: Hash de carrusel para pruebas locales.

## Convenciones y patrones identificados
- **Nomenclatura de carpetas**: `PascalCase` para componentes, `camelCase` para hooks/utils y servicios.
- **Componentes UI**: Funcionales, sin estado, con props interfaces tipadas.
- **Servicios API**: Singleton con métodos estáticos o instancia única.
- **Handlers de eventos**: Funciones async que reciben el estado del SDK.
- **Render pipeline**: Fetch de config → transformación de datos → render con `nube.render()`.
- **Debug mode**: Activado vía query params (`?vrein_debug=1`, `?vrein_mock=1`, `?vrein_override=1`).

## Consideraciones técnicas relevantes
- **Entry point SDK**: `App(nube: NubeSDK)` debe ser exportado como named export.
- **Build para producción**: El archivo resultante `main.min.js` debe ser subido al servidor y configurado en Partner Portal.
- **Puerto 8080**: Fijo por requisito del Partner Portal.
- **Formato ESM**: Obligatorio para consumo en Web Worker vía NubeSDK.
- **Sin console en prod**: Terser mantiene `console.log` habilitado (`drop_console: false`).
- **Integración iframe**: La app se inyecta automáticamente cuando la tienda instala la app desde el Partner Portal.
- **Debug mode**: Solo disponible en modo Development del Partner Portal o con `?vrein_debug=1` en query params.

## Estructura de eventos del SDK
- **`location:updated`**: Detecta navegación entre páginas (Home → PDP → PLP).
- **`product:variant_selected`**: Selección de variante de producto.
- **`cart:add:success`**: Producto agregado al carrito.
- **`cart:update`**: Actualización de cantidad en carrito.
- **`cart:remove:success`**: Producto removido del carrito.
- **`cart:view`**: Usuario ve el carrito.
- **`*`**: Catch-all para debugging (recomendado solo en desarrollo).

## Resumen final del entorno tecnológico
- **Framework**: React 18.2.0 + Vite 4.4.5.
- **Lenguaje**: TypeScript 5.0.2 (ES2020).
- **SDK**: @tiendanube/nube-sdk-* (types, jsx, ui).
- **CSS**: styled-components 6.4.2.
- **Build**: ESM → dist/main.min.js (11.90 kB, gzip: 3.35 kB).
- **Estado**: Web Worker + AsyncStorageService (SDK asyncLocalStorage).
- **Eventos**: Event-driven con listeners SDK nativos.
- **Testing**: Ausente en este paquete.
- **Calidad**: ESLint estricto, TypeScript strict, sin Prettier explícito.
- **Despliegue**: Build con Vite → dist/main.min.js; subir a servidor; configurar Partner Portal.

---
*Documento generado el 2025-11-09. Información basada en archivos `package.json`, `vite.config.ts`, `tsconfig.json`, `.env`, `.eslintrc.cjs`, `README.md` y código fuente visible en el repositorio.*