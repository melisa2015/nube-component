# Auditoría 4 — Funcionalidad, lógica de negocio y flujos de eventos

**Fecha:** 2026-11-10  
**Paquete:** `nube-sdk-carousel`  
**Tecnología:** React 18 + TypeScript 5 + NubeSDK  
**Entorno:** Web Worker (sin acceso a DOM)

---

## Alcance y Metodología

Esta auditoría analiza la funcionalidad, lógica de negocio, procesamiento de datos e interacciones del proyecto NubeSDK Carousel. El objetivo es verificar:

- Correcta implementación de funcionalidades
- Coherencia de flujos de ejecución
- Integraciones con NubeSDK, TiendaNube y BrainDW
- Manejo de estados, errores y casos excepcionales
- Cumplimiento de objetivos de negocio (tracking, renderizado, persistencia)

La auditoría se basa en:

- Revisión exhaustiva del código fuente en `nube-sdk-carousel/src/`
- Análisis de flujos de datos entre módulos
- Verificación de integración con APIs externas
- Evaluación de restricciones Web Worker y NubeSDK

---

## Inventario de Funcionalidades Identificadas

### 1. Renderizado de Carruseles

| Aspecto | Detalle |
|---------|---------|
| **Punto de entrada** | `src/render/carouselRenderer.tsx:renderCarouselPorSlot()` |
| **Componentes involucrados** | `Carousel.tsx`, `Card.tsx`, `CardItem`, `LastViewedWidget.tsx` |
| **Servicios utilizados** | `DesignConfigService.ts`, `CountdownService.ts`, `ContextBuilder.ts` |
| **APIs relacionadas** | `TrackingService.ts:fetchSliderByStrategy()`, `MetricsServiceV2.ts:sendCarouselImpression()` |
| **Eventos que intervienen** | `location:updated`, `product:variant_selected` |
| **Datos de entrada** | `storeId`, `strategyType`, `context`, `guid`, `carouselSlots` |
| **Datos de salida** | `SlotRenderItem[]` con componentes NubeComponent |
| **Comportamiento esperado** | Fetch de configuración, obtención de productos, renderizado con tracking de impresiones |

### 2. Renderizado de Banners

| Aspecto | Detalle |
|---------|---------|
| **Punto de entrada** | `src/render/bannerRenderer.tsx:getBannerData()`, `buildBannerItems()` |
| **Componentes involucrados** | `Banner.tsx`, `SmartCountdown.tsx` |
| **Servicios utilizados** | `CountdownService.ts`, `DesignConfigService.ts` |
| **APIs relacionadas** | `TrackingBannerService.ts:fetchBannerByStrategy()` |
| **Eventos que intervienen** | `location:updated` |
| **Datos de entrada** | `storeId`, `strategyType`, `guid`, `bannerSlots` |
| **Datos de salida** | `SlotRenderItem[]` con componentes Banner |
| **Comportamiento esperado** | Fetch de banners, detección de countdowns, renderizado con tracking |

### 3. Visualización de Productos Recomendados

| Aspecto | Detalle |
|---------|---------|
| **Punto de entrada** | `ContextBuilder.ts:buildProductContext()`, `buildCategoryContext()`, `buildSearchContext()` |
| **Componentes involucrados** | `Carousel.tsx`, `Card.tsx` |
| **Servicios utilizados** | `AsyncStorageService.ts` |
| **APIs relacionadas** | `TrackingService.ts`, `NubeService.ts` |
| **Eventos** | `location:updated`, `variant_selected` |
| **Datos de entrada** | Información de producto/categoría del estado SDK |
| **Datos de salida** | Contexto estructurado para envío a BrainDW |
| **Comportamiento esperado** | Extracción de IDs, categorías y estado del carrito, persistencia de navegación |

### 4. Últimos Productos Visualizados (LastViewedWidget)

| Aspecto | Detalle |
|---------|---------|
| **Punto de entrada** | `renderSlotTypeModal.tsx` (variant "slider") |
| **Componentes involucrados** | `LastViewedWidget.tsx`, `Card.tsx` |
| **Servicios utilizados** | `AsyncStorageService.ts`, `NavigationService.ts` |
| **APIs** | `TrackingService.ts` |
| **Eventos** | `location:updated` |
| **Comportamiento esperado** | Muestra los últimos 15 productos vistos con paginación vertical |

### 5. Etiquetas de Descuento y Envío Gratis

| Aspecto | Detalle |
|---------|---------|
| **Punto de entrada** | `Card.tsx`, `tags.ts` |
| **Componentes involucrados** | `ProductTag.tsx`, `Tags.tsx`, `DiscountTag.tsx` (no existe) |
| **Servicios utilizados** | `DesignConfigService.ts` |
| **Configuración** | `ISaveDesignPayloadVrein.settings.tags` |
| **Comportamiento esperado** | Renderizado de etiquetas según posición y tipo configurado |

### 6. Contadores y SmartCountdown

| Aspecto | Detalle |
|---------|---------|
| **Punto de entrada** | `CountdownService.ts:startCountdown()`, `SmartCountdown.tsx` |
| **Componentes involucrados** | `SmartCountdown.tsx`, `Banner.tsx`, `Carousel.tsx` |
| **Servicios utilizados** | `utils/countdown.ts:calculateCountdown()` |
| **Tipo de datos** | `SmartCountdown` con `DateStart`, `DateEnd`, `PositionDesktop`, `PositionMobile`, `Enabled` |
| **Comportamiento esperado** | Countdown visual en tiempo real, sincronizado con re-renders |

### 7. Configuración Dinámica de Diseños

| Aspecto | Detalle |
|---------|---------|
| **Punto de entrada** | `DesignConfigService.ts:getDesignConfig()` |
| **APIs** | `SettingsStoreService.ts:fetchPublicDiseñoConfig()` |
| **Datos de salida** | `ISaveDesignPayloadVrein` con colores, gap, tags, tipografía |
| **Cache** | Por storeId, sesión del worker |
| **Fallback** | `DEFAULT_DESIGN` cuando falla el fetch |

### 8. Tracking de Impresiones y Clics

| Aspecto | Detalle |
|---------|---------|
| **Impresiones carrusel** | `carouselRenderer.tsx:sendCarouselImpression()` al primer render |
| **Clics** | `ApisVreinService.ts:carouselClickMetrics()` cuando `productId` está en URL |
| **Métricas** | `MetricsServiceV2.ts` para cart-add, cart-change, cart-remove, cart-view |
| **Captura** | `CaptureServiceV2.ts` para eventos de negocio (product_view, category_view, add_to_cart) |
| **Persistencia** | `PersistenceServiceV2.ts` para eventos a largo plazo |

### 9. Tracking de Interacciones con el Carrito

| Evento | Handler | Servicios |
|--------|---------|-----------|
| `cart:add:success` | `handleCartAdd.ts` | `CaptureServiceV2`, `PersistenceServiceV2`, `MetricsServiceV2` |
| `cart:update` | `handleCartUpdate.ts` | `PersistenceServiceV2`, `MetricsServiceV2`, `pageViewMetrics` |
| `cart:remove:success` | `handleCartRemove.ts` | `PersistenceServiceV2`, `cartRemoveMetrics` |
| `cart:view` | `handleCartView.ts` | `cartViewPersistence` |

### 10. Persistencia de Información

| Servicio | Datos persistidos | Método |
|----------|---------------------|--------|
| `AsyncStorageService.ts` | `guid`, `sessionId`, `lastCategory`, `lastProducts`, `cartProducts`, `searchTerm`, `lastSku`, `lastUrl`, `modalShown`, `debugMode`, `mockMode`, `overrideMode` | `getItem/K`, `setItem` |
| `Storage key` | `braindw_data` | `STORAGE_KEY` |

### 11. Gestión de Slots

| Servicio | Función | Propósito |
|----------|---------|-----------|
| `functions/slotsenabled.ts` | `getSlotsEnabled()` | Obtiene sliders y banners habilitados por store y estrategia |
| `renderAllSlots.tsx` | Limpieza y re-renderizado | `nube.clearSlot()` al inicio de cada actualización |
| `renderSlotTypeModal.tsx` | Modal slots | `modal_content`, `edge_right_center` |

### 12. Modo Debug y Mocks

| Archivo | Activación | Propósito |
|---------|------------|-----------|
| `debug/debugMode.ts` | `?vrein_debug=1` | Activar/desactivar widget |
| `debug/debugOverrides.ts` | `?vrein_mock=1`, `?vrein_override=1` | Mocks de banners, IDs de QA |
| `mocks/bannerMock.ts` | Fixture de banners | Datos de prueba |
| `mocks/modalBlockMock.ts` | Fixture de modales | Datos de prueba |

---

## Evaluación General del Comportamiento Funcional

### Estado General: **CRÍTICO - El widget NO funciona en producción**

**Hallazgo P0-FUNC-001: El widget está diseñado solo para modo debug**

- **Ubicación:** `src/main.tsx:77-80`
- **Evidencia:** Código comentado:
  ```
  // El plugin (carruseles, banners, skeletons) solo opera para usuarios con
  // el modo debug activo (?vrein_debug=1). En producción no se registra
  // ningún listener, ni se llama a la API de guid, ni se loguea nada.
  ```
- **Comportamiento actual:** Cuando `debug` es `false`, la función retorna inmediatamente sin registrar listeners ni renderizar nada
- **Comportamiento esperado:** El widget debe funcionar en producción con listeners registrados
- **Impacto:** El widget NO es funcional en entornos reales de TiendaNube
- **Causa raíz:** Diseño inicial para QA sin migración a producción
- **Riesgo de regresión:** ALTO - cualquier intento de "activar" el widget en producción requiere cambios fundamentales

---

## Análisis del Flujo Principal de Ejecución

### Ruta de Ejecución desde `main.tsx`

```
main.tsx (entrada)
  │
  ├── Línea 77-80: CHECK DEBUG MODE
  │   ├── Si debug = false → RETORNO INMEDIATO (NINGÚN RENDER)
  │   └── Si debug = true → Continúa
  │
  ├── Línea 88: Obtención del GUID
  │   └── storageService.getApiGuidv2(storeId)
  │
  ├── Línea 90: handleLocationUpdate()
  │   │
  │   ├── Línea 40-43: Limpieza de slots
  │   │   └── nube.clearSlot() para todos los slots
  │   │
  │   ├── Línea 49: ContextBuilder.buildContext()
  │   │   ├── detectPageType() → StrategyType
  │   │   ├── buildHomeContext() | buildProductContext() | buildCategoryContext() | buildSearchContext()
  │   │   └── Actualización de lastUrl, lastProducts, etc.
  │   │
  │   ├── Línea 51: renderSlotTypeModal()
  │   │   ├── Fetch de modal config y block
  │   │   ├── Verificación de ShowOnce, Expiración
  │   │   ├── Fetch paralelo de slider/banner
  │   │   └── Render con LastViewedWidget o Carousel
  │   │
  │   ├── Línea 53: renderAllSlots()
  │   │   ├── getSlotsEnabled() → slots configurados
  │   │   ├── Skeletons iniciales
  │   │   ├── renderCarouselPorSlot() → carruseles
  │   │   ├── getBannerData() → banners
  │   │   └── buildSlotsGroup() + render() → slots finales
  │   │
  │   └── Línea 58-70: sendApisVrein() → Tracking adicional
  │
  ├── Línea 95-117: Registro de listeners (SOLO si debug = true)
  │   ├── location:updated → renderLocationIfDebug()
  │   ├── product:variant_selected → handleVariantSelect()
  │   ├── cart:add:success → handleCartAdd()
  │   ├── cart:update → handleCartUpdate()
  │   ├── cart:remove:success → handleCartRemove()
  │   └── cart:view → handleCartView()
```

### Problemas Identificados en el Flujo

#### P1-FUNC-002: Orden de operaciones en renderAllSlots.tsx

- **Ubicación:** `src/render/renderAllSlots.tsx`
- **Problema:** Los skeletons se renderizan (líneas 72-111), luego se limpia el caché de countdowns (línea 44), y luego se hace fetch de datos. El skeleton puede quedar visible más tiempo del necesario.
- **Impacto:** UX degradado, posible flicker visual

#### P1-FUNC-003: Cache global susceptible a condiciones de carrera

- **Ubicación:** `src/render/renderAllSlots.tsx:24-26`, `src/render/bannerRenderer.tsx:14-17`
- **Problema:** Variables `cachedCarouselItems`, `carouselCacheKey`, `renderEpoch`, `cachedResponse`, `cachedSlots`, `cachedKey` son globales. En un Worker que persiste entre navegaciones, si dos navegaciones ocurren rápidamente, el caché podría ser inconsistente.
- **Impacto:** Render incorrecto en navegaciones rápidas

#### P2-FUNC-004: Manejo de skeleton con variant="carousel" para banners

- **Ubicación:** `src/render/renderAllSlots.tsx:91`
- **Código:**
  ```typescript
  <CarouselSkeleton
    key={banner_id}
    nube={nube}
    sectionId={banner_id}
    variant="carousel"  // <-- INCONSISTENTE
  />
  ```
- **Problema:** Los banners usan `variant="carousel"` en el skeleton, aunque deberían usar `variant="banner"` (existe en la interfaz pero no se usa)
- **Impacto:** UI inconsistente, skeleton de banner diferente al real

---

## Evaluación de Eventos NubeSDK

### Lista de Eventos Registrados

| Evento | Handler | Condición | Estado |
|--------|---------|-----------|--------|
| `location:updated` | `handleLocationUpdate()` | Siempre (solo debug) | ❌ NO EN PRODUCCIÓN |
| `product:variant_selected` | `handleVariantSelect()` | Siempre (solo debug) | ❌ NO EN PRODUCCIÓN |
| `cart:add:success` | `handleCartAdd()` | Siempre (solo debug) | ❌ NO EN PRODUCCIÓN |
| `cart:update` | `handleCartUpdate()` | Siempre (solo debug) | ❌ NO EN PRODUCCIÓN |
| `cart:remove:success` | `handleCartRemove()` | Siempre (solo debug) | ❌ NO EN PRODUCCIÓN |
| `cart:view` | `handleCartView()` | Siempre (solo debug) | ❌ NO EN PRODUCCIÓN |

### Análisis por Evento

#### P0-EVENT-001: Todos los listeners solo se registran en modo debug

- **Ubicación:** `src/main.tsx:95-117`
- **Problema:** El código de registro de listeners está DESPUÉS del retorno anticipado en línea 79
- **Comportamiento actual:** Los listeners nunca se registran en producción
- **Comportamiento esperado:** Los listeners deben registrarse sin importar el modo debug
- **Impacto:** El widget no responde a navegaciones ni eventos del carrito en producción

#### P1-EVENT-002: handleCartRemove recibe parámetro sin usar

- **Ubicación:** `src/handlers/handleCartRemove.ts:7`
- **Código:**
  ```typescript
  export async function handleCartRemove(
    state: NubeSDKState,
    storageService: any,  // NUNCA USADO
    guid: string
  )
  ```
- **Problema:** `storageService` es recibido pero nunca utilizado
- **Impacto:** API inconsistente, posible futuro problema si se agrega funcionalidad

#### P1-EVENT-003: handleVariantSelect usa `any` para acceder al payload

- **Ubicación:** `src/handlers/handleVariantSelect.ts:11`
- **Código:**
  ```typescript
  const sku = (payload as any)?.id;
  ```
- **Problema:** Cast a `any` pierde type safety
- **Impacto:** Si el payload cambia de estructura, el error no se detecta en tiempo de compilación

---

## Análisis de Carruseles y Banners

### Flujo de Obtención de Configuraciones

1. `getSlotsEnabled(storeId, strategyType)` → Obtiene `slider_ids` y `banner_ids` configurados
2. Para cada `slider_id`: `fetchSliderByStrategy()` → Obtención de productos
3. Para cada `banner_id`: `fetchBannerByStrategy()` → Obtención de banners

### Selección de Slots

- **Origen:** `fetchPublicSliderSettings()`, `fetchPublicBannerSettings()` en `SettingsStoreService.ts`
- **Cache:** `sectionCache` en memoria (líneas 63-65)
- **Lógica:** Busca primer elemento con `enabled === true` en la estrategia correspondiente

### Construcción de Tarjetas

- **Componente:** `Card.tsx` → `CardItem()`
- **Datos:** `ProductDetails` con `images`, `variants`, `name` multilingüe
- **Transformación:** `cardDataRender.ts` para cálculo de precios, descuentos, URLs

### Obtención de Información de Productos

- **API:** `TrackingService.ts` usa el endpoint `/slider/tracking/public`
- **Formato respuesta:** `ISliderProductsResponsex.carousels[]` con `sectionid`, `title`, `products[]`
- **Observación:** `ISliderProduct` (types.ts:3) tiene `categories?: any[]` (debería estar tipado)

### Problemas Identificados

#### P1-BANNER-001: Diferencia entre banners y carruseles no se refleja en skeletons

- **Ubicación:** `src/render/renderAllSlots.tsx:85-94`
- **Problema:** Los skeletons de banners usan `variant="carousel"` en lugar de `variant="banner"`
- **Impacto:** Skeleton visualmente incorrecto para banners

#### P2-BANNER-002: Mock banners se sirven incondicionalmente con `?vrein_mock=1`

- **Ubicación:** `src/render/bannerRenderer.tsx:42-50`
- **Comportamiento:** Cuando `isMockEnabled()` es true, se usan `bannerSettings` y `mockBannerResponse` sin verificar si existen `banner_ids` reales
- **Impacto:** Puede mostrarse contenido mock aunque el backend tenga configuraciones

---

## Integración con BrainDW y APIs Externas

### Servicios de Comunicación

| Servicio | Ubicación | Propósito | Estado |
|----------|-----------|-----------|--------|
| `apiClient.ts` | `src/apis/` | Cliente HTTP genérico con timeout | ✅ Implementado |
| `fetchWithTimeout.ts` | `src/utils/` | Fetch con abort controller | ✅ Implementado |
| `TrackingService.ts` | `src/apis/` | Fetch de sliders por estrategia | ✅ Implementado |
| `TrackingBannerService.ts` | `src/apis/` | Fetch de banners | ✅ Implementado |
| `TrackingModalService.ts` | `src/apis/` | Fetch de bloques de modal | ✅ Implementado |
| `NubeService.ts` | `src/apis/` | Fetch de productos por ID | ✅ Implementado |
| `BrainDWService.ts` | `src/services/` | Clase singleton con tracking | ⚠️ NO USADO DIRECTAMENTE |
| `GuidanceServiceV2.ts` | `src/apis/` | GUID generation | ✅ Implementado |
| `CaptureServiceV2.ts` | `src/apis/` | Envío de eventos de captura | ✅ Implementado |
| `MetricsServiceV2.ts` | `src/apis/` | Envío de métricas | ✅ Implementado |
| `PersistenceServiceV2.ts` | `src/apis/` | Persistencia de eventos | ✅ Implementado |
| `PostGenericService.ts` | `src/apis/` | Wrapper POST genérico | ✅ Implementado |
| `SettingsStoreService.ts` | `src/apis/` | Configuraciones públicas | ✅ Implementado |
| `ApisVreinService.ts` | `src/services/` | Orquestación de tracking | ✅ Implementado |

### Análisis de Comunicación

#### P0-API-001: BrainDWService.ts no se usa directamente

- **Ubicación:** `src/services/BrainDWService.ts`
- **Problema:** Existe una clase `BrainDWService` con métodos `fetchCarouselConfigs()`, `trackEvent()`, `getGuid()`, `getSessionId()` que NO son llamadas por ningún otro archivo
- **Evidencia:** Búsqueda de `BrainDWService` en el código muestra solo el export en `services/index.ts`
- **Impacto:** Código muerto, posiblemente obsoleto
- **Datos de entrada esperados:** `IBrainDWCarouselItem[]`, `IBrainDWTrackingData`

#### P1-API-002: Manejo de errores HTTP inconsistente

- **Ubicación:** Múltiples archivos
- **TrackingService.ts:29-32:**
  ```typescript
  } catch (error) {
    console.error("[BrainDW] Error fetching products:", error);
    return { carousels: [] };  // Retorna valor por defecto
  }
  ```
- **TrackingBannerService.ts:18-20:**
  ```typescript
  } catch (error) {
    console.error("[BrainDW] Error fetching banners:", error);
    throw error;  // Propaga el error
  }
  ```
- **Problema:** Algunos servicios retornan valores por defecto, otros propagan errores
- **Impacto:** Comportamiento impredecible, posibles renders fallidos sin feedback claro

#### P2-API-003: Timeout hardcodeado sin configuración

- **Ubicación:** `src/utils/fetchWithTimeout.ts:10`
- **Código:** `timeoutMs = 10000` (10 segundos)
- **Problema:** No es configurable vía environment variable
- **Impacto:** En redes lentas, timeout puede ser muy corto o muy largo

---

## Análisis de Estado y Persistencia

### Construcción del Contexto

```
ContextBuilder.buildContext(state)
  │
  ├── detectPageType(state) → StrategyType
  │   ├── 'home' → buildHomeContext()
  │   ├── 'product' → buildProductContext()
  │   ├── 'category' → buildCategoryContext()
  │   └── 'search' → buildSearchContext()
  │
  ├── Llena: lastCategory, lastProducts, cartProducts, searchTerm
  │              productId, categoryId, subcategoryId, allCategories, lastSku
  │
  └── Llena: filters (de queries)
```

### Uso de AsyncStorageService

- **Wrapper sobre:** `nube.getBrowserAPIs().asyncLocalStorage`
- **Clave principal:** `braindw_data`
- **Datos críticos:**
  - `lastUrl`: Detecta recargas vs navegaciones
  - `lastProducts`: Últimos 15 productos vistos (máx)
  - `lastCategory`: Categoría actual
  - `cartProducts`: IDs de productos en carrito

### Problemas Identificados

#### P1-ESTADO-001: Hardcodeo de store ID de QA

- **Ubicación:** `src/services/ContextBuilder.ts:108` (referente) y `src/render/renderAllSlots.tsx:114`
- **Código:**
  ```typescript
  if (isObjectEmpty(context) && storeId === "5971871") {
    context = applyDebugHardcodes(context);
  }
  ```
- **Problema:** Store ID hardcodeado para aplicar overrides
- **Impacto:** Acoplamiento a tienda específica, no escalable

#### P2-ESTADO-002: Actualización de lastUrl sin verificar éxito del fetch

- **Ubicación:** `src/handlers/handleLocationUpdate.ts:75-81`
- **Código:** Comentario: "Por ahora setea lastUrl sin contemplar si algun fetch bdw anterior falla"
- **Problema:** `lastUrl` se actualiza incluso si los fetches de datos fallan
- **Impacto:** Navegaciones rápidas pueden quedar con estado inconsistente

#### P2-ESTADO-003: categories?: any[] en types.ts

- **Ubicación:** `src/types.ts:22`
- **Código:** `categories?: any[];`
- **Problema:** Pérdida de type safety
- **Impacto:** No se puede acceder a propiedades de categorías de forma segura

---

## Evaluación de Tracking y Métricas

### Eventos de Tracking

| Evento | Trigger | Endpoint | Datos |
|--------|---------|----------|-------|
| Impresión carrusel | Primer render | `/metricas` | storeid, guid, url, shelfId, title, slot, strategy, products |
| Click carrusel | `?productId=` en URL | `/metricas` | store_id, sessionId, guid, shelfId, eventType, productData |
| Add to cart | `cart:add:success` | `/metricas`, `/persistencia`, `/tracking/capture` | Product info, cart ID, URL, email |
| Cart update | `cart:update` | `/metricas`, `/persistencia` | Items, quantities, total |
| Cart remove | `cart:remove:success` | `/metricas`, `/persistencia` | ProductID |
| Cart view | `cart:view` | `/persistencia` | Items |
| Page view | Navegación | `/metricas` | store_id, guid, url |

### Problemas Identificados

#### P1-TRACKING-001: sendApisVrein llama a renderCarouselPorSlot duplicando tracking

- **Ubicación:** `src/services/ApisVreinService.ts:150`
- **Código:**
  ```typescript
  const carouselsearch = await renderCarouselPorSlot(...);
  if (carouselsearch.length == 0) { console.log('[BrainDW] No llamar capture'); }
  ```
- **Problema:** `renderCarouselPorSlot` ya envía tracking de impresiones; `sendApisVrein` podría estar duplicando métricas
- **Impacto:** Posibles eventos duplicados si la lógica de impresiones no funciona correctamente

#### P2-TRACKING-002: cartUpdateMetrics con .catch() pero error no propagado

- **Ubicación:** `src/handlers/handleCartUpdate.ts:137-139`
- **Código:** Comentario obsoleto señala que `.catch()` no propaga errores
- **Problema:** Errores de tracking se ignoran silenciosamente
- **Impacto:** Pérdida de datos métricos sin notificación

---

## Análisis de Manejo de Errores

### Estrategia de Errores

| Archivo | Patrón | Comentario |
|---------|--------|------------|
| `errorRenderer.ts` | Render error en slot `before_footer` | ✅ Implementado |
| `carouselRenderer.tsx` | try/catch con retorno `[]` | ✅ Funcional |
| `carouselRenderer.tsx:165-169` | try/catch con console.error | ⚠️ No renderiza error visual |
| `bannerRenderer.tsx:89-92` | try/catch con console.error | ⚠️ Retorna valores vacíos |
| `renderSlotTypeModal.tsx:184-188` | catch con console.error, retorna `[]` | ✅ Funcional |

### Problemas Identificados

#### P2-ERROR-001: renderSlotTypeModal.tsx tiene código comentado

- **Ubicación:** `src/render/renderSlotTypeModal.tsx` - Varios lugares
- **Problema:** Comentarios como `//console.log("THEME NATIVO GENERICO: ", theme);` en producción
- **Impacto:** Código innecesario, potencialmente confuso

#### P2-ERROR-002: Error en fetch de banner capturado pero solo se loggea

- **Ubicación:** `src/render/renderSlotTypeModal.tsx:184-188`
- **Código:**
  ```typescript
  fetchBannerByStrategy(...).catch((error) => {
    console.error("[BrainDW] Error fetching banners:", error);
    return [] as TrackingBanner[];
  })
  ```
- **Problema:** El error se captura pero no se informa al usuario ni se maneja visualmente
- **Impacto:** Banner puede fallar silenciosamente

---

## Evaluación de Debugging y Mocks

### Modos de Depuración

| Parámetro | Efecto | Default |
|-----------|--------|---------|
| `?vrein_debug=1` | Activa el widget | `false` |
| `?vrein_mock=1` | Usa datos mock para banners | `true` (si debug) |
| `?vrein_override=1` | Usa IDs de QA | `true` (si debug) |

### Problemas Identificados

#### P1-DEBUG-001: applyDebugHardcodes tiene código duplicado

- **Ubicación:** `src/debug/applyDebugHardcodes.ts`
- **Problema:** Lógica duplicada para `lastProducts`, `cartProducts`, `searchTerm`
- **Impacto:** Mantenimiento complejo, posibles inconsistencias

#### P1-DEBUG-002: Hardcodeo de store ID 5971871

- **Ubicación:** `src/handlers/handleLocationUpdate.tsx:114`
- **Código:** `if (isObjectEmpty(context) && storeId === "5971871")`
- **Problema:** Store ID específico hardcodeado
- **Impacto:** Solo funciona con esa tienda de QA

---

## Cobertura de Casos de Uso

### Casos de Uso Identificados y su Estado

| Caso de Uso | Estado | Componentes | Riesgo Regresión |
|-------------|--------|-------------|------------------|
| Navegación Home → PDP | ⚠️ Parcial | `ContextBuilder`, `renderAllSlots` | Alto |
| Navegación PDP → PLP | ⚠️ Parcial | `ContextBuilder`, `renderAllSlots` | Alto |
| Navegación Home → PLP | ⚠️ Parcial | `ContextBuilder`, `renderAllSlots` | Alto |
| Cambios de variante | ❌ No funciona | `handleVariantSelect` (solo debug) | Muy Alto |
| Agregados al carrito | ❌ No funciona | `handleCartAdd` (solo debug) | Muy Alto |
| Eliminaciones del carrito | ❌ No funciona | `handleCartRemove` (solo debug) | Muy Alto |
| Actualizaciones de cantidades | ❌ No funciona | `handleCartUpdate` (solo debug) | Muy Alto |
| Navegación rápida | ⚠️ Riesgo de carrera | `renderEpoch`, `cached*` | Alto |
| Tiendas sin productos | ✅ Manejado | `carouselRenderer.tsx:114-116` | Medio |
| Productos con variantes | ✅ Manejado | `Card.tsx`, `cardDataRender.ts` | Bajo |
| Configuraciones sin slots | ✅ Manejado | `getSlotsEnabled()` | Bajo |
| Errores temporales de APIs | ⚠️ Parcial | try/catch en múltiples lugares | Alto |
| Información persistida desactualizada | ⚠️ Riesgo | `AsyncStorageService` | Alto |
| Diferentes configuraciones visuales | ✅ Soportado | `DesignConfigService.ts` | Bajo |

---

## Problemas Detectados

### P0 — Críticos

#### P0-FUNC-001: El widget NO funciona en producción

- **Funcionalidad afectada:** Todo el widget
- **Archivo y ubicación:** `src/main.tsx:77-80`
- **Descripción:** El widget está diseñado exclusivamente para modo debug. Cuando `debug` es `false`, retorna inmediatamente sin registrar listeners ni renderizar contenido.
- **Evidencia técnica:** Comentario explícito en el código y estructura de control
- **Comportamiento actual:** Ningún render, ningún tracking
- **Comportamiento esperado:** Renderizar carruseles/banners y hacer tracking en producción
- **Impacto:** El widget es infuncional en entornos reales de TiendaNube
- **Prioridad:** P0
- **Causa raíz:** Diseño inicial para QA sin migración a producción
- **Solución recomendada:** Separar la lógica de debug (mocks, overrides) del flujo principal. Registrar listeners independientemente del modo debug.
- **Riesgo de regresión:** Muy Alto
- **Necesidad de validación adicional:** Sí - se requiere prueba en producción

#### P0-API-001: BrainDWService.ts no se usa directamente

- **Funcionalidad afectada:** Integración con BrainDW
- **Archivo y ubicación:** `src/services/BrainDWService.ts` (todo el archivo)
- **Descripción:** Existe una clase `BrainDWService` con métodos no utilizados por el resto del código
- **Evidencia técnica:** Búsqueda de referencias muestra solo exports
- **Comportamiento actual:** Código muerto
- **Comportamiento esperado:** Este servicio debería ser utilizado o eliminado
- **Impacto:** Tamaño del bundle innecesario, confusión sobre arquitectura
- **Prioridad:** P0
- **Causa raíz:** Código no integrado durante evolución del proyecto
- **Solución recomendada:** Usar `BrainDWService` para tracking unificado o eliminar el archivo
- **Riesgo de regresión:** Medio
- **Necesidad de validación adicional:** No

### P1 — Altos

#### P1-FUNC-002: Condiciones de carrera en cache global

- **Funcionalidad afectada:** Cache de carruseles y banners
- **Archivo y ubicación:** `src/render/renderAllSlots.tsx:24-26`, `src/render/bannerRenderer.tsx:14-17`
- **Descripción:** Variables de cache globales pueden causar inconsistencias en navegaciones rápidas
- **Evidencia técnica:** Variables `cachedCarouselItems`, `cachedResponse`, `renderEpoch` globales
- **Comportamiento actual:** Cache puede ser sobrescrito por navegaciones concurrentes
- **Comportamiento esperado:** Cada navegación debe tener su propio cache
- **Impacto:** Render incorrecto en navegaciones rápidas
- **Prioridad:** P1
- **Causa raíz:** Worker persistente sin gestión de estado por navegación
- **Solución recomendada:** Incluir cacheKey en las variables de cache y verificar en cada render
- **Riesgo de regresión:** Alto
- **Necesidad de validación adicional:** Sí

#### P1-EVENT-002: handleCartRemove recibe parámetro sin usar

- **Funcionalidad afectada:** Tracking de eliminación del carrito
- **Archivo y ubicación:** `src/handlers/handleCartRemove.ts:7`
- **Descripción:** Parámetro `storageService` nunca utilizado
- **Evidencia técnica:** Revisión del código
- **Comportamiento actual:** Parámetro recibido pero ignorado
- **Comportamiento esperado:** Parámetro debería ser usado o eliminado
- **Impacto:** API inconsistente
- **Prioridad:** P1
- **Causa raíz:** Handler creado sin usar inmediatamente el storage
- **Solución recomendada:** Eliminar parámetro si no es necesario, o implementar tracking de modal mostrado
- **Riesgo de regresión:** Bajo
- **Necesidad de validación adicional:** No

#### P1-EVENT-003: handleVariantSelect usa cast a any

- **Funcionalidad afectada:** Tracking de selección de variante
- **Archivo y ubicación:** `src/handlers/handleVariantSelect.ts:11`
- **Descripción:** Casteo a `any` para acceder a `id` del payload
- **Evidencia técnica:** `const sku = (payload as any)?.id;`
- **Comportamiento actual:** Acceso a propiedad sin type safety
- **Comportamiento esperado:** Payload tipado correctamente
- **Impacto:** Errores en tiempo de ejecución si el payload cambia
- **Prioridad:** P1
- **Causa raíz:** Payload mal tipado o falta de interfaz
- **Solución recomendada:** Definir interfaz para `eventPayload` o usar tipo de producto del SDK
- **Riesgo de regresión:** Bajo
- **Necesidad de validación adicional:** Sí

#### P1-BANNER-001: Skeletons de banner usan variant incorrecto

- **Funcionalidad afectada:** Renderizado de banners
- **Archivo y ubicación:** `src/render/renderAllSlots.tsx:91`
- **Descripción:** Skeleton de banner usa `variant="carousel"` en lugar de `variant="banner"`
- **Evidencia técnica:** Código fuente
- **Comportamiento actual:** Skeleton visualmente incorrecto
- **Comportamiento esperado:** Skeleton con estilo de banner
- **Impacto:** UX degradado
- **Prioridad:** P1
- **Causa raíz:** Error de implementación
- **Solución recomendada:** Usar `variant="banner"` en skeleton de banners
- **Riesgo de regresión:** Bajo
- **Necesidad de validación adicional:** No

#### P1-TRACKING-001: Duplicación potencial de tracking de impresiones

- **Funcionalidad afectada:** Tracking de impresiones de carrusel
- **Archivo y ubicación:** `src/services/ApisVreinService.ts:150` y `src/render/carouselRenderer.tsx`
- **Descripción:** `sendApisVrein` llama a `renderCarouselPorSlot` que ya envía impresiones
- **Evidencia técnica:** Código de ambos archivos
- **Comportamiento actual:** Posables eventos duplicados
- **Comportamiento esperado:** Un solo envío de impresión por carrusel
- **Impacto:** Métricas duplicadas
- **Prioridad:** P1
- **Causa raíz:** Arquitectura no clara sobre responsabilidad de tracking
- **Solución recomendada:** Revisar si `sendApisVrein` necesita el tracking o si se puede eliminar
- **Riesgo de regresión:** Alto
- **Necesidad de validación adicional:** Sí

### P2 — Medios

#### P2-API-002: Manejo de errores inconsistente

- **Funcionalidad afectada:** Llamadas HTTP a APIs
- **Archivo y ubicación:** Múltiples archivos en `src/apis/`
- **Descripción:** Algunos servicios retornan valores por defecto, otros propagan errores
- **Evidencia técnica:** Comparar `TrackingService.ts` vs `TrackingBannerService.ts`
- **Comportamiento actual:** Comportamiento impredecible
- **Comportamiento esperado:** Patrón consistente de manejo de errores
- **Impacto:** Fallos silenciosos o crashes inesperados
- **Prioridad:** P2
- **Causa raíz:** Evolución incremental sin estandarización
- **Solución recomendada:** Definir patrón de error handling consistente
- **Riesgo de regresión:** Medio
- **Necesidad de validación adicional:** No

#### P2-DEBUG-001: Hardcodeo de store ID de QA

- **Funcionalidad afectada:** Modo debug/overrides
- **Archivo y ubicación:** `src/debug/debugOverrides.ts:25`, `src/render/renderAllSlots.tsx:114`
- **Descripción:** Store ID de QA hardcodeado como constante
- **Evidencia técnica:** `DEBUG_STORE_OVERRIDE_ID = "3916860"` y comparación en `handleLocationUpdate`
- **Comportamiento actual:** Solo funciona con IDs específicos
- **Comportamiento esperado:** Configuración vía backend
- **Impacto:** Escalabilidad limitada
- **Prioridad:** P2
- **Causa raíz:** Solución rápida para QA
- **Solución recomendada:** Pasar store ID de QA vía configuración del backend
- **Riesgo de regresión:** Bajo
- **Necesidad de validación adicional:** No

#### P2-ESTADO-002: actualización de lastUrl sin verificar éxito

- **Funcionalidad afectada:** Persistencia de navegación
- **Archivo y ubicación:** `src/handlers/handleLocationUpdate.ts:76-81`
- **Descripción:** `lastUrl` se actualiza aunque fetches fallen
- **Evidencia técnica:** Comentario en el código
- **Comportamiento actual:** Estado inconsistente posible
- **Comportamiento esperado:** Solo actualizar si todo fue exitoso
- **Impacto:** Navegaciones rápidas con estado incorrecto
- **Prioridad:** P2
- **Causa raíz:** Prioridad de actualización sobre consistencia
- **Solución recomendada:** Mover actualización a bloque try
- **Riesgo de regresión:** Medio
- **Necesidad de validación adicional:** Sí

### P3 — Bajos

#### P3-TYPES-001: categories?: any[] en types.ts

- **Funcionalidad afectada:** Tipado de categorías
- **Archivo y ubicación:** `src/types.ts:22`
- **Descripción:** Uso de `any` en lugar de tipo específico
- **Evidencia técnica:** `categories?: any[];`
- **Comportamiento actual:** No hay type safety
- **Comportamiento esperado:** Definir tipo `string[]` o `number[]`
- **Prioridad:** P3
- **Causa raíz:** No se definió tipo específico
- **Solución recomendada:** Definir tipo `Category[]` o `string[]`
- **Riesgo de regresión:** Bajo
- **Necesidad de validación adicional:** No

#### P3-DEBUG-002: Código comentado en applyDebugHardcodes.ts

- **Funcionalidad afectada:** Legibilidad del código
- **Archivo y ubicación:** `src/debug/applyDebugHardcodes.ts:46-52`
- **Descripción:** Código duplicado y comentarios innecesarios
- **Evidencia técnica:** Líneas 45-52
- **Comportamiento actual:** Código confuso
- **Comportamiento esperado:** Código limpio y mantenible
- **Prioridad:** P3
- **Causa raíz:** Refactorización incompleta
- **Solución recomendada:** Eliminar código duplicado y comentarios
- **Riesgo de regresión:** Bajo
- **Necesidad de validación adicional:** No

---

## Casos de Uso que Requieren Validación Adicional

1. **Test de producción del widget:** El widget debe probarse en un entorno real de TiendaNube con `?vrein_debug=1` para validar que todos los flujos funcionan correctamente.

2. **Integración de variantes:** Verificar que `handleVariantSelect` recibe correctamente el SKU cuando un usuario selecciona una variante en PDP.

3. **Tracking de clics:** Validar que el tracking de clics en productos del carrusel se dispara correctamente cuando `productId` está en URL.

4. **Countdown sincronizado:** Verificar que los contadores de banners y modales se sincronizan correctamente y no hay fugas de memoria.

5. **Performance en navegaciones rápidas:** Testear el comportamiento del widget cuando el usuario navega rápidamente entre páginas.

6. **Manejo de errores de API:** Verificar el comportamiento cuando BrainDW o TiendaNube retornan errores HTTP 5xx o respuestas vacías.

---

## Conclusión General sobre la Estabilidad Funcional

El widget NubeSDK Carousel presenta un **estado crítico de inestabilidad funcional**:

### Hallazgos Principales

1. **P0 - Infuncionalidad en Producción:** El widget está diseñado exclusivamente para modo debug. Cualquier tienda que no tenga `?vrein_debug=1` en la URL verá un widget completamente inactivo. Este es el hallazgo más crítico.

2. **Arquitectura en Evolución:** El código muestra evidencia de evolución incremental sin consolidación. El `BrainDWService` existe pero no se usa, y el tracking está repartido entre múltiples servicios.

3. **Cache Global:** Las variables de cache globales pueden causar inconsistencias en navegaciones rápidas.

4. **Hardcodeos de QA:** Múltiples hardcodeos de IDs de tiendas de QA indican que el código nunca se probó con una tienda real.

### Recomendaciones Prioritarias

1. **Inmediata:** Separar la lógica de debug (mocks, overrides) del flujo principal. El widget debe funcionar sin `?vrein_debug=1`.

2. **Alta Prioridad:** Consolidar el tracking: definir claramente la responsabilidad de cada servicio (Capture, Metrics, Persistence).

3. **Media Prioridad:** Eliminar código muerto (`BrainDWService.ts` si no se usa, código comentado).

4. **Baja Prioridad:** Mejorar el tipado (`any` → tipos específicos), refactorizar código duplicado.

### Impacto para el Negocio

- **Sin cambios:** El widget NO se puede desplegar en producción
- **Con cambios mínimos:** Requiere refactorización significativa del flujo principal
- **Riesgo de cliente:** Tiendas que no usen debug verán widget inactivo

---

## Resumen de Hallazgos por Prioridad

| Prioridad | Cantidad | Descripción |
|-----------|----------|-------------|
| **P0** | 2 | Infuncionalidad en producción, código muerto |
| **P1** | 6 | Condiciones de carrera, casts a any, duplicación de tracking |
| **P2** | 4 | Manejo de errores inconsistente, hardcodeos |
| **P3** | 2 | Tipado `any`, código comentado |

**Total de hallazgos:** 14

---

*Fin del informe de auditoría 4*