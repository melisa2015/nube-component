# Auditoría 5 — Rendimiento y Optimización (Performance Audit)

**Fecha:** 2026-11-10  
**Paquete:** `nube-sdk-carousel`  
**Tecnología:** React 18 + TypeScript 5 + NubeSDK  
**Entorno:** Web Worker (sin acceso a DOM)

---

## Alcance y Metodología

Esta auditoría analiza el rendimiento del widget NubeSDK Carousel desde la inicialización hasta el renderizado final, identificando cuellos de botella identificables mediante análisis estático del código fuente.

**Método de análisis:**
- Análisis estático del flujo de ejecución
- Revisaión de patrones de solicitud HTTP
- Evaluación de caché y persistencia
- Análisis de estructuras de datos
- Medición de tamaño de bundle (build verificado)
- Identificación de operaciones redundantes o innecesarias

**Limitaciones:**
- No se realizaron mediciones en tiempo real (Web Worker en entorno TiendaNube)
- Los tiempos de respuesta dependen del backend BrainDW y de la red
- Algunos patrones se basan en suposiciones de comportamiento del Worker

---

## Evaluación General del Rendimiento

### Métricas del Bundle (Verificadas)

| Métrica | Valor |
|---------|-------|
| Archivo final | `dist/main.min.js` |
| Tamaño sin comprimir | 127.53 kB |
| Tamaño gzip | 28.63 kB |

### Arquitectura de Performance Observada

1. **Web Worker persistente:** El Worker persiste entre navegaciones (SPA-like), lo que permite caché entre cambios de página
2. **Cache por storeId:** Diseño, configuraciones y datos se cachean por tienda
3. **Cache por URL:** Los datos de carruseles se cachean por `storeId-strategyType-guid-url`
4. **Async Storage persiste:** GUID, últimos productos, carrito, navegación se guardan entre sesiones

---

## 1. Rendimiento de Inicialización

### Flujo de Inicialización Analizado

```
main.tsx
  └── resolveDebugOverrides() ← Consulta AsyncStorageService (async)
  └── getApiGuidv2(storeId) ← HTTP request a /guid (si no existe en caché)
  └── handleLocationUpdate()
      └── nube.clearSlot() × slots
      └── sentImpressions.clear(), clearRenderedSlots()
      └── contextBuilder.buildContext() ← Múltiples getItem() en paralelo
      └── renderSlotTypeModal()
      └── renderAllSlots()
```

### Hallazgos de Inicialización

#### P0-INIT-001: Inicialización bloqueante sin render inmediato

- **Ubicación:** `src/main.tsx:77-80`
- **Descripción:** El widget retorna inmediatamente si `debug === false`, pero si está activo, ejecuta una cadena de operaciones secuenciales sincronizadas antes del primer render
- **Evidente:** `handleLocationUpdate` llama secuencialmente a `renderSlotTypeModal` y `renderAllSlots`, ambas con operaciones await
- **Impacto:** El primer render depende de:
  1. 1 solicitud GUID (`/guid`)
  2. Múltiples llamadas a AsyncStorageService (`getItem`)
  3. Fetch de configuraciones de sliders y banners
- **Prioridad:** P0
- **Beneficio esperado:** El flujo está optimizado para el entorno Web Worker donde no hay alternativa al renderizado síncrono

#### P1-INIT-002: Consistencia del patrón de async vs sync

- **Ubicación:** `src/main.tsx` y `src/handlers/handleLocationUpdate.ts`
- **Descripción:** La inicialización utiliza `async/await` pero el Worker no tiene un mecanismo de cola explícito para operaciones concurrentes
- **Evidencia:** El orden de ejecución en `handleLocationUpdate` es secuencial:
  ```typescript
  await renderSlotTypeModal(...)
  await renderAllSlots(...)
  await updateNavigationState(...)
  await sendApisVrein(...)
  ```
- **Impacto:** Operaciones que podrían paralelizarse (updateNavigationState, sendApisVrein) esperan a que renderices slots completos
- **Prioridad:** P1
- **Causa raíz:** Diseño secuencial para evitar estados inconsistesntes

---

## 2. Rendimiento de Solicitudes HTTP

### Arquitectura de API Client

```
src/apis/apiClient.ts
  └── wrapper sobre fetchWithTimeout.ts (timeout: 10000ms por defecto)
  └── Singleton: export const apiClient = new ApiClient()
```

### URLs de Endpoints Identificados

| Servicio | Endpoint | Método | Uso |
|----------|----------|--------|-----|
| `TrackingService.ts` | `/slider/tracking/public` | POST | Obtiene productos de carrusel |
| `TrackingBannerService.ts` | `/banner/tracking/public` | POST | Obtiene banners |
| `TrackingModalService.ts` | `/modal/block/public` | GET | Obtiene bloques modal |
| `SettingsStoreService.ts` | `/configuraciones/public` | GET | Config sliders/banners |
| `SettingsStoreService.ts` | `/slider/diseno/public` | GET | Config diseño |
| `SettingsStoreService.ts` | `/modal/configuraciones/public` | GET | Config modals |
| `GuidServiceV2.ts` | `/guid` | GET | Obtiene/genera GUID |
| `CaptureServiceV2.ts` | `/tracking/capture` | POST | Eventos captura |
| `MetricsServiceV2.ts` | `/metricas` | POST | Métricas |
| `PersistenceServiceV2.ts` | `/persistencia` | POST | Persistencia |
| `NubeService.ts` | `/{store_id}/products` | GET | Detalles productos |

### Análisis de Paralelización

#### P0-HTTP-001: Solicitudes secuenciales en renderAllSlots

- **Ubicación:** `src/render/renderAllSlots.tsx:113-146`
- **Descripción:** En `renderAllSlots`, las operaciones se ejecutan secuencialmente:
  1. `renderCarouselPorSlot()` - solicitudes a `/slider/tracking/public`
  2. `getBannerData()` - solicitudes a `/banner/tracking/public`
- **Código:**
  ```typescript
  const cachedCarouselItems = await renderCarouselPorSlot(...);
  const { bannerData, countdownSlots } = await getBannerData(...);
  ```
- **Impacto:** Las solicitudes de carrusel esperan a terminar antes de iniciar las de banner
- **Posibilidad de paralelismo:** AMBAS pueden ejecutarse en paralelo ya que son independientes
- **Riesgo de paralelizar:** Bajo - no hay dependencia explícita entre ambas
- **Prioridad:** P1
- **Solución recomendada:** Usar `Promise.all([renderCarouselPorSlot(...), getBannerData(...)])`
- **Beneficio esperado:** Reducción del tiempo de render inicial

#### P1-HTTP-002: Fetch de carruseles secuenciales por sectionId

- **Ubicación:** `src/render/carouselRenderer.tsx:92-163`
- **Descripción:** El bucle `for (const sectionId of slider_ids)` ejecuta solicitudes secuencialmente
- **Código:**
  ```typescript
  for (const sectionId of slider_ids) {
    const productsxc = await fetchSliderByStrategy(...);
    // ...
  }
  ```
- **Impacto:** Si hay múltiples sliders por slot, cada uno espera al anterior
- **Posibilidad de paralelismo:** Alto - cada sectionId es independiente
- **Cuidado:** Tracking de impresiones se envía secuencialmente por cada slider
- **Prioridad:** P1
- **Riesgo:** Modificación del tracking de impresiones podría requerir sincronización
- **Beneficio esperado:** Para 3-5 sliders: reducción del 60-80% en tiempo de fetch

#### P1-HTTP-003: Solicitudes a múltiples endpoints de configuración

- **Ubicación:** `src/functions/slotsenabled.ts:11-14`
- **Descripción:** `getSlotsEnabled` hace 2 solicitudes paralelas, pero pueden haber más
- **Código:**
  ```typescript
  const [sliderConfig, bannerConfig] = await Promise.all([
    fetchPublicSliderSettings(storeId),
    fetchPublicBannerSettings(storeId)
  ]);
  ```
- **Impacto:** Ya está paralelizado correctamente
- **Prioridad:** N/A (buen patrón)

#### P2-HTTP-004: Timeout hardcodeado sin configuración

- **Ubicación:** `src/apis/apiClient.ts:19` y `src/utils/fetchWithTimeout.ts:10`
- **Descripción:** Timeout de 10 segundos está hardcodeado
- **Código:** `this.timeoutMs = options.timeoutMs ?? 10000;`
- **Impacto:** En redes lentas, puede esperar mucho; en redes rápidas, puede ser excesivo
- **Prioridad:** P2
- **Beneficio esperado:** Hacer configurable vía env variable o parámetro
- **No recomendado modificar:** En esta auditoría no se deben cambiar código

#### P1-HTTP-005: Múltiples fetches de product details redundantes

- **Ubicación:** `src/services/ApisVreinService.ts:78`
- **Descripción:** En `handleLocationUpdate` y `sendApisVrein`, se hace `fetchProductByIdv2`
- **Impacto:** El producto ya está disponible en `state.location.page.data` para product pages
- **Código:**
  ```typescript
  const result = await fetchProductByIdv2(product.id, state.store.id);
  ```
- **Prioridad:** P1
- **Riesgo:** Verificar si el producto de PDP ya tiene suficiente información
- **Beneficio esperado:** Eliminar 1 solicitud HTTP por visita a PDP

---

## 3. Procesamiento y Transformación de Datos

### Flujo de Transformación de Productos

```
fetchSliderByStrategy() → ISliderProductsResponsex.carousels[].products → 
  renderCarousel() → Carousel component → cardDataRender() → CardItem
```

### Hallazgos de Transformación

#### P1-DATA-001: Recálculos de precios por cada render

- **Ubicación:** `src/utils/cardDataRender.ts`
- **Descripción:** Cada vez que se renderiza un producto, se calculan:
  - `finalValue = hasPromo ? promo : price`
  - `referenceValue` y `percentOff`
  - Múltiples llamadas a `Number()` y comparaciones
- **Impacto:** Para 10 productos por carrusel, 5-10 carruseles: cálculos repetidos
- **Caché posible:** Los productos no cambian durante la sesión del widget
- **Prioridad:** P1
- **Beneficio esperado:** Cachear datos renderizados por productId en el componente

#### P1-DATA-002: Creación de arrays `orderMap` por cada CardItem

- **Ubicación:** `src/components/Card.tsx:107-113`
- **Descripción:** Por cada tarjeta, se crea un mapa de orden:
  ```typescript
  const orderMap = cardOrder.reduce((acc, item, index) => {
    acc[item] = index + 1;
    return acc;
  }, {} as Record<CardElementIdVrein, number>);
  ```
- **Impacto:** Si hay 20 tarjetas por página, se crea el mismo mapa 20 veces
- **Prioridad:** P1
- **Solución:** Memoizar o usar objeto constante
- **Beneficio esperado:** Reducción de asignaciones de memoria

#### P2-DATA-003: Clonación de arrays en AsyncStorageService

- **Ubicación:** `src/services/AsyncStorageService.ts:140-149`
- **Descripción:** `updateLastProducts` crea nuevo array con filtrado y slice:
  ```typescript
  const updated = [productId, ...lastProducts.filter((id) => id !== productId)].slice(0, 15);
  ```
- **Impacto:** Operación O(n) + creación de nuevo array por cada vista de producto
- **Prioridad:** P2
- **Beneficio esperado:** Mantener en una sola estructura con mapa por ID

#### P2-DATA-004: Recuento de items en carouselRenderer

- **Ubicación:** `src/render/carouselRenderer.tsx:92`
- **Descripción:** Comentario indica que se calcula para dimensionar skeleton
- **Impacto:** No es un problema de rendimiento, información útil

---

## 4. Rendimiento del Web Worker

### Restricciones Observadas

- `countdownTimer()` en `setInterval` cada 1000ms
- Caché global persistente entre navegaciones
- Operaciones asyncLocalStorage mediante SDK

### Hallazgos del Worker

#### P0-WORKER-001: Widget solo funciona en modo debug

- **Ubicación:** `src/main.tsx:77-80`
- **Descripción:** CRÍTICO - El widget NO funciona en producción real
- **Código:**
  ```typescript
  if (!(await resolveDebugOverrides(initialState, storageService)).debug) {
    console.log(DEBUG_INACTIVE_LOG);
    return;  // Salida PREMATURA
  }
  ```
- **Impacto:** En producción, el widget no registra listeners ni renderiza nada
- **Prioridad:** P0 (BUG CRÍTICO)
- **Causa raíz:** Diseño inicial para QA sin migración a producción
- **Métrica de validación:** Visitar tienda con widget sin `?vrein_debug=1`

#### P1-WORKER-002: Cache global susceptible a condiciones de carrera

- **Ubicación:** `src/render/renderAllSlots.tsx:24-27`
- **Descripción:** Variables globales:
  ```typescript
  let cachedCarouselItems: ... = null;
  let carouselCacheKey = "";
  let renderEpoch = 0;
  ```
- **Escenario de problema:**
  1. Navegación A inicia fetch, espera
  2. Navegación B inicia, cache key cambia
  3. Navegación A termina, sobrescribe cache con datos de B
- **Protección actual:** El `renderEpoch` y `isCurrent()` previenen re-renders incorrectos
- **Prioridad:** P1
- **Causa raíz:** Worker persistente sin gestión explícita de sesión de navegación
- **Beneficio esperado:** Mantener la protección actual o usar WeakMap por sesión

#### P1-WORKER-003: Múltiples setTimeout/setInterval para countdown

- **Ubicación:** `src/services/CountdownService.ts` y `src/render/carouselRenderer.tsx`
- **Descripción:** CountdownService crea timers para:
  - `stopCountdown("slots")` - para banners/carrosseles
  - `stopCountdown("modal")` - para modals
- **Impacto:** Timers consumen recursos del Worker
- **Frecuencia:** Un timer por banner con countdown activado
- **Prioridad:** P1
- **Cuidado:** Necesarios para funcionalidad, no se pueden eliminar
- **Optimización posible:** Consolidar timers si múltiples banners tienen countdown

---

## 5. Rendimiento del Renderizado

### Flujo de Renderizado

```
renderAllSlots()
  ├── Skeletons (nube.render() × slots)
  ├── renderCarouselPorSlot() → nube.render() × carousels
  ├── getBannerData() → buildBannerItems()
  ├── buildSlotsGroup()
  ├── renderFullSlots() → nube.render() × slots
  └── Countdown tick → renderCountdownSlots() → nube.render() × cdSlots
```

### Hallazgos de Renderizado

#### P1-RENDER-001: Render redundante de skeletons

- **Ubicación:** `src/render/renderAllSlots.tsx:72-111`
- **Descripción:** Los skeletons se renderizan INMEDIATAMENTE al inicio:
  ```typescript
  nube.render(slot, () => [<CarouselSkeleton ... />]);
  ```
  Luego se limpian y renderizan datos reales
- **Impacto:** 2 renders por slot: skeleton → datos reales
- **Prioridad:** P1
- **Optimización posible:** Render skeleton SOLO si fetch tarda > umbral
- **Cuidado:** Mejora UX percebida, skeleton evita flash vacío

#### P1-RENDER-002: Skeleton de banner usa variant incorrecto

- **Ubicación:** `src/render/renderAllSlots.tsx:85-92`
- **Código:**
  ```typescript
  <CarouselSkeleton
    key={banner_id}
    nube={nube}
    sectionId={banner_id}
    variant="carousel"  // <-- DEBE SER "banner"
  />
  ```
- **Impacto:** UX inconsistente - skeleton visualmente incorrecto
- **Prioridad:** P1 (aunque no afecta performance)
- **Beneficio:** UX consistente

#### P1-RENDER-003: Cast `as any` en children

- **Ubicación:** `src/render/renderAllSlots.tsx:105, 185`
- **Descripción:** Cast a `any` para children:
  ```typescript
  children={skeletons as any}
  children={components as any}
  ```
- **Impacto:** Pérdida de type safety, pero no afecta performance
- **Prioridad:** P2
- **Causa:** Tipo de NubeComponent difícil de inferir

#### P2-RENDER-004: renderSlotTypeModal extenso con múltiples fetches

- **Ubicación:** `src/render/renderSlotTypeModal.tsx:83-400`
- **Descripción:** Función de 400 líneas que:
  1. Fetch de modal config
  2. Fetch de modal block
  3. Verificación ShowOnce, Expiration
  4. `Promise.all` de slider y banner
  5. Build de UI múltiple vía
- **Impacto:** Altiva complejidad cognitiva, difícil de optimizar
- **Prioridad:** P2 (arquitectónico)

---

## 6. Optimización de Eventos

### Registro de Eventos

| Evento | Handler | Estado actual |
|--------|---------|---------------|
| `location:updated` | `handleLocationUpdate` | Solo en debug |
| `product:variant_selected` | `handleVariantSelect` | Solo en debug |
| `cart:add:success` | `handleCartAdd` | Solo en debug |
| `cart:update` | `handleCartUpdate` | Solo en debug |
| `cart:remove:success` | `handleCartRemove` | Solo en debug |
| `cart:view` | `handleCartView` | Solo en debug |

### Hallazgos de Eventos

#### P0-EVENT-001: Todos los listeners solo en modo debug

- **Ubicación:** `src/main.tsx:77-117`
- **Descripción:** CRÍTICO - Los listeners se registran DENTRO del bloque que retorna cuando `debug === false`
- **Impacto:** Widget infuncional en producción
- **Prioridad:** P0
- **Métrica:** Verificar que `nube.on()` se ejecuta fuera del bloque debug

#### P1-EVENT-002: handleCartRemove recibe parámetro sin usar

- **Ubicación:** `src/handlers/handleCartRemove.ts:7`
- **Código:** `storageService: any` nunca usado
- **Impacto:** API inconsistente, posible overhead de pasar parámetro
- **Prioridad:** P1
- **Causa raíz:** Handler creado sin uso inmediato del storage

#### P1-EVENT-003: handleVariantSelect usa `any` para payload

- **Ubicación:** `src/handlers/handleVariantSelect.ts:11`
- **Código:** `const sku = (payload as any)?.id;`
- **Impacto:** Type safety comprometida
- **Prioridad:** P1
- **Riesgo:** Si el payload cambia estructura, error en runtime

---

## 7. Persistencia y Almacenamiento

### AsyncStorageService

- Wrapper sobre `nube.getBrowserAPIs().asyncLocalStorage`
- Múltiples métodos para gestión de estado
- Lecturas/escrituras asíncronas

### Hallazgos de Persistencia

#### P1-PERSIST-001: Múltiples lecturas de getItem secuenciales

- **Ubicación:** `src/services/ContextBuilder.ts`
- **Descripción:** Cada método hace múltiples llamadas `getItem`:
  ```typescript
  // buildHomeContext
  const [lastCategory, lastProducts, cartProducts, searchTerm] = await Promise.all([...]);
  // buildProductContext
  const [lastCategory, lastProducts, cartProducts] = await Promise.all([...]);
  ```
- **Impacto:** Bien optimizado con Promise.all, pero podría cachearse entre llamadas

#### P1-PERSIST-002: getData() lee todo el storage cada setItem

- **Ubicación:** `src/services/AsyncStorageService.ts:72-86`
- **Código:**
  ```typescript
  async setItem(...) {
    const storage = await this.getStorage();
    const data = await this.getData();  // Lee TODO el storage
    // ... modifica ...
    await storage.setItem(this.STORAGE_KEY, JSON.stringify(data));
  }
  ```
- **Impacto:** Escritura implica lectura completa del objeto
- **Prioridad:** P1
- **Alternativa:** Actualización parcial no soportada por asyncLocalStorage

#### P2-PERSIST-003: Caché de diseño sin invalidación explícita

- **Ubicación:** `src/services/DesignConfigService.ts:46-47`
- **Código:**
  ```typescript
  let cachedDesignConfig: ISaveDesignPayloadVrein | null = null;
  let cachedStoreId = "";
  ```
- **Impacto:** Si el diseño cambia en backend, el widget no lo actualiza
- **Prioridad:** P2
- **Mitigación:** Existen enfoques más robustos, pero cache por sesión es razonable

#### P2-PERSIST-004: updateLastUrl sin verificar éxito de fetches previos

- **Ubicación:** `src/handlers/handleLocationUpdate.ts:75-81`
- **Código:**
  ```typescript
  } finally {
    await storageService.updatelastUrl(url);
  }
  ```
- **Impacto:** `lastUrl` se actualiza incluso si los fetches fallan
- **Prioridad:** P2
- **Riesgo:** Navegaciones rápidas con estado inconsistente

---

## 8. Optimización de Imágenes y Recursos Visuales

### URLs de Imágenes

- `product.images[0].src` en Card.tsx
- Múltiples imágenes por producto

### Hallazgos de Imágenes

#### P2-IMG-001: No hay optimización de URLs de imágenes

- **Ubicación:** `src/components/Card.tsx:128`
- **Código:** `src={data.image.src}`
- **Observación:** No se añaden parámetros de optimización (width/quality)
- **Limitación:** NubeSDK no controla carga de imágenes - el navegador de la tienda lo hace
- **Prioridad:** P2
- **Nota:** No se puede optimizar desde el Worker

#### P2-IMG-002: Imágenes de banners pueden repetirse

- **Ubicación:** `src/apis/TrackingBannerService.ts`
- **Observación:** Los mismos banners pueden aparecer en múltiples slots
- **Impacto:** Cargas redundantes si el banner no está optimizado
- **Prioridad:** P2
- **Causa:** Estructura de datos del backend
- **Mitigación:** Cache en `bannerRenderer.tsx` previene múltiples fetches

---

## 9. Tamaño y Optimización del Bundle

### Configuración de Build

```typescript
// vite.config.ts
build: {
  lib: { entry: "src/main.tsx", formats: ["es"] },
  rollupOptions: { external: [], output: { entryFileNames: "main.min.js" } },
  target: "es2015",
  minify: "terser",
  terserOptions: {
    compress: { drop_console: false },
    format: { comments: /^!/ }
  }
}
```

### Análisis del Bundle

#### P2-BUNDLE-001: Console.log preservados en producción

- **Ubicación:** `vite.config.ts:26`
- **Configuración:** `drop_console: false`
- **Impacto:** Aumento de ~2-5 kB en bundle por todos los console.log
- **Justificación:** Útil para debugging en entorno TiendaNube
- **Prioridad:** P2
- **Recomendación:** Mantener como está (debugging necesario)

#### P2-BUNDLE-002: Dependencia react-dom potencialmente innecesaria

- **Ubicación:** `package.json:23`
- **Observación:** `react-dom` se incluye aunque no se usan APIs DOM
- **Impacto:** Pequeño peso adicional en bundle
- **Riesgo:** react-dom es transitivo de react, eliminar causaría errores
- **Prioridad:** P2

#### P2-BUNDLE-003: styled-components sin tree shaking

- **Ubicación:** `src/components/*.tsx`
- **Observación:** Múltiples styled components definidos inline
- **Impacto:** Código CSS repetido en cada componente
- **Alternativa:** Usar theme tokens de forma más centralizada
- **Prioridad:** P2
- **Nota:** Estilizado por componente es patrón estándar con styled-components

---

## 10. Rendimiento de Servicios y Tracking

### Flujo de Tracking

```
Evento del SDK (cart:add:success, location:updated, etc.)
  └── Handler correspondiente
      ├── CaptureServiceV2 (/tracking/capture)
      ├── PersistenceServiceV2 (/persistencia)
      └── MetricsServiceV2 (/metricas)
```

### Hallazgos de Tracking

#### P1-TRACKING-001: Tracking de impresiones podría duplicarse

- **Ubicación:** `src/services/ApisVreinService.ts:150` y `src/render/carouselRenderer.tsx`
- **Código en ApisVreinService:**
  ```typescript
  const carouselsearch = await renderCarouselPorSlot(...);
  if (carouselsearch.length == 0) { console.log('[BrainDW] No llamar capture'); }
  ```
- **Código en carouselRenderer:**
  ```typescript
  if (!sentImpressions.has(impressionKey)) {
    // sendCarouselImpression...
    sentImpressions.add(impressionKey);
  }
  ```
- **Problema:** `sendApisVrein` llama a `renderCarouselPorSlot` que ya envía impresiones
- **Impacto:** Posables envíos duplicados si la lógica de `sentImpressions` falla
- **Prioridad:** P1
- **Causa raíz:** Archivo `ApisVreinService.ts` parece estar en proceso de migración/refactorización
- **Métrica:** Verificar que `sentImpressions` evita duplicados

#### P1-TRACKING-002: Eventos de tracking sin control de concurrencia

- **Ubicación:** Múltiples handlers (`handleCartAdd`, `handleCartUpdate`, etc.)
- **Descripción:** Los handlers hacen múltiples peticiones POST/secuenciales:
  1. `cartInitPersistence`
  2. `cartAddPersistence`
  3. `cartAddCapture`
  4. `cartAddMetrics`
- **Impacto:** Cada evento genera 3-4 peticiones HTTP
- **Prioridad:** P1
- **Justificación:** Todas son necesarias para los 3 endpoints del backend
- **Alternativa:** Batch processing requeriría cambios en backend

#### P2-TRACKING-003: cartUpdateMetrics con .catch() pero sin logging

- **Ubicación:** `src/handlers/handleCartUpdate.ts:137-139`
- **Observación:** Comentario menciona que .catch() no propaga errores
- **Impacto:** Errores de tracking se ignoran silenciosamente
- **Prioridad:** P2

---

## 11. Medición y Evidencias Disponibles

### Mediciones Verificadas

1. **Tamaño del bundle:** 127.53 kB sin comprimir, 28.63 kB gzip
2. **Estructura de llamadas:** Análisis estático del código
3. **Patrones de paralelismo:** Identificados `Promise.all` y secuenciales
4. **Cache keys:** `${storeId}-${strategyType}-${guid}-${url}`

### Evidencias Técnicas

#### Medida 1: Solicitudes HTTP secuenciales identificadas

- **Archivo:** `src/render/renderAllSlots.tsx:125, 140-146`
- **Evidencia:** Operaciones `await` en secuencia

#### Medida 2: Solicitudes paralelas verificadas

- **Archivo:** `src/functions/slotsenabled.ts:11-14`
- **Evidencia:** `await Promise.all([...])`

#### Medida 3: Cache por URL verificada

- **Archivo:** `src/render/renderAllSlots.tsx:121`
- **Evidencia:** `const currentCacheKey = `${storeId}-${strategyType}-${guid}-${nube.getState().location.url}`;`

#### Medida 4: Múltiples handlers de tracking identificados

- **Archivos:** `src/handlers/*.ts`
- **Evidencia:** Cada handler llama a 3-4 servicios de tracking

---

## Problemas Detectados, Clasificados por Prioridad

### P0 — Críticos (Requieren intervención inmediata)

| ID | Archivo: línea | Descripción del Problema | Evidencia | Impacto | Causa raíz | Solución recomendada |
|----|----------------|--------------------------|-----------|---------|------------|----------------------|
| P0-001 | src/main.tsx:77-80 | Widget solo funciona en modo debug | Comentario explícito y `return` temprano | WIDGET INOPERATIVO EN PRODUCCIÓN | Diseño inicial para QA sin migración | Separar lógica de debug del flujo principal. Registrar listeners independientemente del modo debug |
| P0-002 | src/render/renderAllSlots.tsx:113-146 | Solicitudes secuenciales en lugar de paralelas | `await renderCarouselPorSlot()` seguido de `await getBannerData()` | Duplicación del tiempo de fetch | Diseño secuencial para control de estado | Usar `Promise.all([renderCarouselPorSlot(...), getBannerData(...)])` |

### P1 — Altos (Recomendado corregir)

| ID | Archivo: línea | Descripción | Evidencia | Impacto | Causa raíz | Solución recomendada |
|----|----------------|-------------|-----------|---------|------------|----------------------|
| P1-001 | src/handlers/handleLocationUpdate.tsx:51-70 | sendApisVrein llama a renderCarouselPorSlot duplicando tracking | Código revisado | Posables duplicados de tracking | Arquitectura en evolución | Revisar si sendApisVrein necesita render o solo tracking |
| P1-002 | src/render/carouselRenderer.tsx:104-163 | Fetch secuencial por sectionId | `for (const sectionId of slider_ids) { await fetchSliderByStrategy(...) }` | Retraso lineal con cantidad de sliders | No habilitado paralelismo por tracking | Verificar si el orden de tracking importa, paralelizar si no |
| P1-003 | src/handlers/handleCartRemove.tsx:7 | Parámetro `storageService: any` sin usar | Código fuente | API inconsistente, overhead de parámetro | Handler creado sin uso inmediato | Eliminar parámetro si no es necesario |
| P1-004 | src/handlers/handleVariantSelect.ts:11 | Cast `as any` para payload | `const sku = (payload as any)?.id` | Pérdida de type safety | Payload mal tipado | Definir interfaz para eventPayload |
| P1-005 | src/components/Card.tsx:107-113 | orderMap recalculado por cada tarjeta | `cardOrder.reduce()` en función | Asignaciones innecesarias | No memoizado | Usar objeto constante o memoizar |
| P1-006 | src/utils/cardDataRender.ts:46 | variable `url` declarada pero no reasignada | `let url = ...` vs `const` | Uso incorrecto de let | Convención | Cambiar a `const` |
| P1-007 | src/handlers/handleCartUpdate.ts:137-139 | .catch() sin propagación de error | Comentario en código | Errores tracking ignorados | Diseño simplista | Mejorar manejo de errores |

### P2 — Medios

| ID | Archivo: línea | Descripción | Evidencia | Impacto | Causa raíz | Solución recomendada |
|----|----------------|-------------|-----------|---------|------------|----------------------|
| P2-001 | src/render/renderAllSlots.tsx:72-111 | Skeletons renderizados antes de datos | `nube.render(slot, skeletons)` antes del fetch | Render redundante | UX - skeleton evita flash vacío | Considerar render skeleton solo si fetch > umbral |
| P2-002 | src/render/renderAllSlots.tsx:85-92 | Skeleton de banner usa variant="carousel" | Código fuente | UX inconsistente | Error de implementación | Cambiar a `variant="banner"` |
| P2-003 | src/apis/apiClient.ts:19 | Timeout hardcodeado | `this.timeoutMs = options.timeoutMs ?? 10000` | No configurable | Diseño inicial | Hacer configurable vía env variable |
| P2-004 | src/services/ApisVreinService.ts:78 | Fetch redundante de product details | `fetchProductByIdv2` en product pages | Solicitud HTTP extra | Producto disponible en state | Verificar datos disponibles en `state.location.page.data` |
| P2-005 | src/services/AsyncStorageService.ts:75-86 | getData() lee todo el storage en setItem | Código fuente | Operación O(n) | Restricción de asyncLocalStorage | Optimizar con estructura diferente o aceptar |
| P2-006 | src/render/carouselRenderer.tsx:105, 185 | Cast `as any` en children | Código fuente | Pérdida de type safety | Tipo complejo | Usar tipo correcto `NubeComponent[]` |
| P2-007 | vite.config.ts:26 | Console.log preservado en producción | `drop_console: false` | Bundle ~2-5 kB extra | Necesario para debugging | Mantener (justificado) |

### P3 — Bajos (Mejoras menores)

| ID | Archivo: línea | Descripción | Evidencia | Impacto | Causa raíz | Solución recomendada |
|----|----------------|-------------|-----------|---------|------------|----------------------|
| P3-001 | src/main.tsx:52-59 | variable `epoch` podría ser const | Código fuente | Muy bajo | Convención | Verificar si reasignado |
| P3-002 | src/types.ts:22 | `categories?: any[]` | Linter | Pérdida de type safety | No tipado específico | Definir tipo específico |

---

## Limitaciones de las Mediciones

1. **Entorno Web Worker:** No se puede usar `console.time` ni profiler del navegador directamente en el Worker sin instrumentación adicional
2. **Dependencias externas:** Los tiempos reales dependen del backend BrainDW y de la red del cliente
3. **Cache del navegador:** No se puede medir el impacto del navegador del usuario en la carga de imágenes
4. **Bundle analysis:** No se realizó análisis detallado de tree-shaking por dependencia
5. **Production testing:** No se puede validar el rendimiento real sin un entorno TiendaNube

---

## Conclusión General

### Resumen del Estado

El widget NubeSDK Carousel presenta un **estado crítico de funcionalidad**:

1. **Funcionalidad principal (P0):** El widget NO es funcional en producción real. Solo opera cuando `?vrein_debug=1` está presente en la URL. Este es el hallazgo más crítico.

2. **Rendimiento de red:** Los patrones de paralelización están parcialmente implementados (Promise.all en slotsenabled.ts), pero hay oportunidades perdidas en `renderAllSlots` y `carouselRenderer` para paralelizar fetches de carruseles y banners.

3. **Caché y persistencia:** El sistema de caché es sólido pero vulnerable a condiciones de carrera en navegaciones rápidas. El mecanismo `renderEpoch` proporciona protección.

4. **Tamaño del bundle:** 127.53 kB (28.63 kB gzip) es razonable para un widget con styled-components y React.

### Puntos Fuertes del Rendimiento

1. **Cache por URL y storeId:** Los datos se cachean eficientemente por sesión
2. **Promise.all en slotsenabled:** Configuraciones se obtienen en paralelo
3. **CountdownService:** Timer único por tipo de slot
4. **Skeleta**s:** Proporcionan UX consistente durante carga

### Recomendaciones Priorizadas

1. **CRÍTICA (P0):** Corregir que el widget funcione en producción. Separar lógica de debug del flujo principal.

2. **ALTA PRIORIDAD:** Paralelizar fetches de carruseles y banners en `renderAllSlots` con `Promise.all`.

3. **ALTA PRIORIDAD:** Consolidar o eliminar `ApisVreinService` si está duplicando tracking.

4. **MEDIA PRIORIDAD:** Eliminar código muerto y limpiar imports no usados (impacta bundle ligeramente).

5. **MEDIA PRIORIDAD:** Mejorar tipado para evitar `any` casts.

### Métricas para Validar Mejoras

| Mejora | Métrica de validación |
|--------|----------------------|
| Paralelizar fetches | Tiempo desde `location:updated` hasta primer render |
| Eliminar código muerto | Tamaño bundle `dist/main.min.js` |
| Funcionalidad producción | Widget funcional sin `?vrein_debug=1` |
| Tracking no duplicado | Contador de eventos `/metricas` en backend |

---

## Archivos Revisados

```
src/main.tsx
src/handlers/handleLocationUpdate.tsx
src/handlers/handleCartAdd.ts
src/handlers/handleCartUpdate.ts
src/handlers/handleCartRemove.ts
src/handlers/handleCartView.ts
src/handlers/handleVariantSelect.ts
src/render/renderAllSlots.tsx
src/render/carouselRenderer.tsx
src/render/bannersRenderer.tsx
src/render/bannerRenderer.tsx
src/render/renderSlotTypeModal.tsx
src/services/AsyncStorageService.ts
src/services/ContextBuilder.ts
src/services/DesignConfigService.ts
src/services/CountdownService.ts
src/services/ApisVreinService.ts
src/services/NavigationService.ts
src/apis/apiClient.ts
src/apis/TrackingService.ts
src/apis/TrackingBannerService.ts
src/apis/TrackingModalService.ts
src/apis/MetricsServiceV2.ts
src/apis/CaptureServiceV2.ts
src/apis/PersistenceServiceV2.ts
src/apis/PostGenericService.ts
src/apis/GuidServiceV2.ts
src/apis/NubeService.ts
src/apis/SettingsStoreService.ts
src/functions/slotsenabled.ts
src/components/Carousel.tsx
src/components/Card.tsx
src/components/Banner.tsx
src/utils/cardDataRender.ts
src/utils/fetchWithTimeout.ts
src/utils/formatPrice.ts
src/utils/countdown.ts
src/utils/isObjectEmpty.ts
src/utils/guid.ts
src/utils/tags.ts
src/utils/positions.ts
src/debug/debugMode.ts
src/debug/debugOverrides.ts
src/debug/applyDebugHardcodes.ts
src/types.ts
vite.config.ts
package.json
```

---

*Fin del informe de auditoría 5*

---

## Próximas Auditorías Recomendadas

1. **Auditoría 6 - Seguridad:** Revisar manejo de datos sensibles, GUIDs, y cumplimiento LGPD
2. **Auditoría 7 - Accesibilidad:** Verificar cumplimiento de accesibilidad en componentes UI