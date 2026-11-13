# Auditoría 2 — Arquitectura y Organización del Código (Architecture & Design Audit)

**Fecha:** 2026-11-10  
**Paquete:** `nube-sdk-carousel`  
**Tecnología:** React 18 + TypeScript 5 + NubeSDK  
**Entorno:** Web Worker (sin acceso a DOM)

---

## Alcance y Metodología

Esta auditoría analiza la arquitectura y organización del código fuente del paquete NubeSDK Carousel con el objetivo de evaluar:

- Organización general del proyecto
- Separación de responsabilidades
- Distribución de funcionalidades entre módulos
- Dependencias entre capas
- Coherencia de la estructura de directorios
- Existencia de responsabilidades duplicadas
- Módulos con demasiadas responsabilidades
- Dependencias circulares
- Acoplamiento entre componentes y servicios
- Implementación del flujo de eventos de NubeSDK
- Pipeline de renderizado
- Arquitectura de APIs y servicios
- Gestión de estado y persistencia
- Arquitectura de componentes
- Escalabilidad de la arquitectura

La auditoría se basa en un análisis exhaustivo de todos los archivos fuente en `nube-sdk-carousel/src/`, considerando las restricciones del Web Worker y el Patrón de diseño documentado en `docs/init-nubesdk.md`.

---

## Evaluación General de la Arquitectura

### Resumen Ejecutivo

La arquitectura del proyecto demuestra una **organización modular coherente** con una separación de responsabilidades razonable, pero con **ocasionales desviaciones** que afectan la mantenibilidad. La estructura general sigue el patrón documentado, pero hay inconsistencias en la ubicación de código y acoplamientos que podrían complicar la extensión futura.

**Fortalezas principales:**
- Separación clara por dominio funcional (apis, components, services, handlers, render)
- Respeto estricto a las restricciones del Web Worker
- Uso apropiado de las APIs de NubeSDK (`nube.getState()`, `nube.render()`, `nube.on()`)
- Cache optimizado para minimizar llamadas HTTP
- Pipeline de renderizado bien definido

**Debilidades principales:**
- Inconsistencia en la organización de APIs vs. Services
- Tipos `any` en puntos críticos
- Duplicación de lógica de mapeo de categorías
- Funciones extensas con múltiples responsabilidades
- Imports redundantes (StrategyType definido en múltiples lugares)

---

## Análisis de Organización de Directorios

### Estructura Actual

```
src/
├── apis/           # HTTP requests (TrackingService, TrackingBannerService, etc.)
├── components/     # UI components (Carousel, Banner, Card, etc.)
├── config/         # API configuration
├── constants/      # Static constants (icons)
├── debug/          # Debug mode and overrides
├── functions/      # Utility functions (slotsenabled)
├── handlers/       # SDK event handlers
├── mocks/          # Test fixtures
├── render/         # Render orchestrators
├── services/       # Business logic (ContextBuilder, DesignConfigService, etc.)
├── utils/          # Pure utility functions
├── main.tsx        # Entry point
├── types.ts        # TypeScript interfaces
└── vite-env.d.ts   # Type declarations
```

### Hallazgos

#### A-001: Inconsistencia semántica entre `apis/` y `services/index.ts`

**Ubicación:** `src/apis/` vs `src/services/index.ts`

**Problema:** El archivo `src/services/index.ts` exporta tipos de `BrainDWService` que está en `src/services/BrainDWService.ts`, pero `BrainDWService.ts` se encuentra en la carpeta `services` aunque contiene funcionalidad de tracking (similar a `apis/TrackingService.ts`).

**Evidencia:**
- `src/apis/TrackingService.ts` - exporta `fetchSliderByStrategy`
- `src/apis/TrackingBannerService.ts` - exporta `fetchBannerByStrategy`  
- `src/services/BrainDWService.ts` - clase para fetching de configuraciones
- `src/services/index.ts` - exporta tipos de BrainDWService pero no el servicio

**Impacto arquitectónico:** Confusión sobre la ubicación de la lógica de comunicación HTTP. La convención documentada (`src/apis/` para HTTP, `src/services/` para lógica de negocio) no se respeta consistentemente.

**Causa raíz:** Sobreentendimiento de las responsabilidades de cada capa durante el desarrollo.

#### A-002: Ubicación incorrecta de funciones de slots habilitados

**Ubicación:** `src/functions/slotsenabled.ts`

**Problema:** La carpeta `functions/` no está documentada en `docs/init-nubesdk.md`, que menciona explícitamente `render/`, `handlers/`, `services/`, `apis/`, `utils/`, `config/`, `constants/`, `debug/`, pero no `functions/`.

**Evidencia:** La auditoría 1 (F-006 en la lista de archivos revisados) no incluye `src/functions/slotsenabled.ts`.

**Impacto arquitectónico:** Código funcional sin una ubicación clara según la documentación del proyecto.

---

## Evaluación de Separación de Responsabilidades

### Análisis detallado por módulo

#### 1. src/apis/

| Archivo | Responsabilidad | Comentario |
|---------|-----------------|------------|
| `apiClient.ts` | Cliente HTTP genérico | Bien, encapsula fetch con timeout |
| `TrackingService.ts` | Fetch de sliders por estrategia | Bien |
| `TrackingBannerService.ts` | Fetch de banners | Bien |
| `TrackingModalService.ts` | Fetch de bloques de modal | Bien |
| `SettingsStoreService.ts` | Fetch de configuraciones públicas | Bien |
| `CaptureServiceV2.ts` | Envío de eventos de captura | Bien |
| `MetricsServiceV2.ts` | Envío de métricas | Bien |
| `PersistenceServiceV2.ts` | Persistencia de eventos | Bien |
| `PostGenericService.ts` | Wrapper genérico para POST | Bien |
| `NubeService.ts` | Fetch de productos por ID | Bien |
| `GuidServiceV2.ts` | Get GUID | Bien |

**Observación:** La organización en `apis/` es coherente. Todos los archivos implementan funciones puras de comunicación HTTP.

#### 2. src/services/

| Archivo | Responsabilidad | Comentario |
|---------|-----------------|------------|
| `AsyncStorageService.ts` | Wrapper sobre asyncLocalStorage | Bien |
| `ContextBuilder.ts` | Construcción de contexto por estrategia | Bien |
| `DesignConfigService.ts` | Cache de configuración de diseño | Bien |
| `CountdownService.ts` | Gestión de temporizadores | Bien |
| `NavigationService.ts` | Actualización de estado de navegación | Bien |
| `ApisVreinService.ts` | Envío de eventos a API Vrein | Bien |
| `BrainDWService.ts` | Clase singleton para tracking | **PROBLEMÁTICO** |
| `index.ts` | Exports de tipos | Redundante |

**Hallazgo crítico - A-003: Duplicación de funcionalidad de tracking**

**Ubicación:** `src/services/BrainDWService.ts` vs `src/apis/TrackingService.ts`

**Problema:** 
- `BrainDWService.ts` implementa su propia lógica para obtener GUID, session ID y persistir eventos
- `TrackingService.ts` y otros en `apis/` usan `apiClient` directamente
- El tracking de carruseles se hace en `MetricsServiceV2.ts` vía `PostGenericService`

**Evidencia:**
```typescript
// BrainDWService.ts:101-126 - getOrCreateGuid y getOrCreateSessionId
// MetricsServiceV2.ts - usa postBrainDW vía apiClient
```

**Impacto arquitectónico:** Fragmentación de la lógica de tracking. El consumidor debe elegir entre múltiples caminos para el mismo propósito.

**Causa raíz:** Evolución incremental del código sin consolidación de patrones.

#### 3. src/handlers/

| Archivo | Responsabilidad | Comentario |
|---------|-----------------|------------|
| `handleCartAdd.ts` | Handler para `cart:add:success` | Bien |
| `handleCartUpdate.ts` | Handler para `cart:update` | Bien |
| `handleCartRemove.ts` | Handler para `cart:remove:success` | Parámetro `storageService` sin usar |
| `handleCartView.ts` | Handler para `cart:view` | Bien |
| `handleLocationUpdate.tsx` | Handler para `location:updated` | Bien |
| `handleVariantSelect.ts` | Handler para `product:variant_selected` | Usa `any` en cast |

**Hallazgo crítico - A-004: Parámetro sin usar en handleCartRemove**

**Ubicación:** `src/handlers/handleCartRemove.ts:7`

**Problema:** El parámetro `storageService: any` es recibido pero nunca utilizado.

**Evidencia:**
```typescript
export async function handleCartRemove(
  state: NubeSDKState,
  storageService: any,  // NUNCA USADO
  guid: string
) {
```

**Impacto arquitectónico:** Indicador de firma de función inconsistente o código muerto.

---

## Análisis de Arquitectura basada en Eventos de NubeSDK

### Registro de eventos en main.tsx:15-117

```
nube.on('location:updated', ...)       → handleLocationUpdate()
nube.on('product:variant_selected', ...) → handleVariantSelect()
nube.on('cart:add:success', ...)       → handleCartAdd()
nube.on('cart:update', ...)            → handleCartUpdate()
nube.on('cart:remove:success', ...)    → handleCartRemove()
nube.on('cart:view', ...)              → handleCartView()
```

### Hallazgos

#### A-005: Consistencia de firma de handlers

**Ubicación:** Todos los archivos en `src/handlers/`

**Problema:** Las firmas de los handlers no son consistentes:
- `handleLocationUpdate(nube, state, storeId, contextBuilder, storageService, guid)` - recibe `nube` y `contextBuilder`
- `handleCartAdd(state, storageService, guid)` - solo recibe `state`
- `handleCartView(state, guid)` - no recibe `storageService`

**Evidencia:** Comparar líneas de diferentes handlers.

**Impacto arquitectónico:** Dificulta la creación de un wrapper genérico para manejar eventos.

#### A-006: Uso de `any` en handleVariantSelect

**Ubicación:** `src/handlers/handleVariantSelect.ts:11`

**Problema:** Cast a `any` para acceder a `id` del payload.

**Evidencia:**
```typescript
const sku = (payload as any)?.id;
```

**Impacto arquitectónico:** Pérdida de type safety en punto crítico del flujo.

---

## Evaluación del Flujo de Renderizado

### Pipeline de renderizado

```
main.tsx
  → handleLocationUpdate()
    → renderSlotTypeModal()   ← Modal/Modal blocks
    → renderAllSlots()
      → renderCarouselPorSlot()   ← Carruseles
      → getBannerData() + buildBannerItems()  ← Banners
```

### Análisis de archivos clave

#### 1. main.tsx

**Fortaleza:** Entry point bien documentado con restricciones del Web Worker.

**Hallazgo - A-007: Registro condicional de listeners**

**Ubicación:** `src/main.tsx:77-80`

**Problema:** Los listeners solo se registran si `resolveDebugOverrides().debug` es true. En producción, el widget no hace nada.

**Evidencia:** El comentario dice "El plugin solo opera para usuarios con modo debug activo".

**Impacto arquitectónico:** El widget está diseñado solo para entornos de QA/debug, no para producción real.

#### 2. renderAllSlots.tsx

**Líneas:** 257 líneas

**Hallazgo crítico - A-008: Función extenso con múltiples responsabilidades**

**Ubicación:** `src/render/renderAllSlots.tsx:29-257`

**Problema:** La función maneja:
1. Limpieza de contadores (línea 44)
2. Fetching de slots habilitados (línea 53)
3. Renderizado de skeletons (líneas 72-111)
4. Cache de carruseles (líneas 121-135)
5. Fetch de banner data (líneas 140-146)
6. Build de slots group (líneas 158-174)
7. Render de slots (líneas 176-188)
8. Render completo (líneas 192-208)
9. Render de countdown (líneas 212-224)
10. Manejo de errores (líneas 246-256)

**Evidencia:** Visualizar estructura del archivo.

**Impacto arquitectónico:** Dificulta testeo unitario y mantiene lógica altamente acoplada.

**Causa raíz:** Evolución de funcionalidades sin refactorización.

#### 3. carouselRenderer.tsx

**Líneas:** 171 líneas

**Hallazgo - A-009: Comentario de código obsoleto**

**Ubicación:** `src/render/carouselRenderer.tsx:98-101`

**Problema:** Bloque de código comentado que parece haber sido una verificación previa.

**Evidencia:**
```typescript
/*
if (renderedSlots[slotName].has(sectionId)) {
  continue;
}*/
```

**Impacto arquitectónico:** Código muerto que confunde sobre la lógica actual.

#### 4. bannerRenderer.tsx

**Líneas:** 140 líneas

**Fortaleza:** Separación clara entre fase 1 (fetch datos) y fase 2 (UI).

#### 5. renderSlotTypeModal.tsx

**Líneas:** 400 líneas

**Hallazgo crítico - A-010: Función extenso con múltiples responsabilidades**

**Ubicación:** `src/render/renderSlotTypeModal.tsx:83-400`

**Problema:** La función maneja:
1. Verificación de debug/mode (líneas 92-126)
2. Fetch de modal config y block (líneas 112-135)
3. Verificación de expiración y ShowOnce (líneas 141-161)
4. Fetch paralelo de slider y banner (líneas 163-189)
5. Build de UI con múltiples variantes (líneas 215-355)
6. Countdown para modal (líneas 382-393)

**Impacto arquitectónico:** Muy alta complejidad cognitiva.

---

## Análisis de Arquitectura de APIs y Servicios

### 1. Distribución de responsabilidades

| Capa | Archivos | Responsabilidad |
|------|----------|-----------------|
| apis/ | 11 archivos | Comunicación HTTP con APIs externas |
| services/ | 7 archivos | Lógica de negocio y orquestación |
| render/ | 5 archivos | Orquestación de renderizado |

### 2. Uso de apiClient

**Ubicación:** Todos los archivos en `src/apis/`

**Hallazgo - A-011: Patrón consistente de uso de apiClient**

**Evidencia:** Todos los archivos usan el singleton `apiClient` importado de `apiClient.ts`.

**Impacto:** Patrón bien implementado y consistente.

### 3. Servicios con lógica de negocio

#### ContextBuilder.ts

**Fortaleza:** Implementa correctamente el patrón Strategy para diferentes tipos de página.

**Debilidad:** Duplicación de lógica de extracción de categorías.

#### DesignConfigService.ts

**Fortaleza:** Cache por store implementado correctamente.

---

## Evaluación de Estado y Persistencia

### Uso de AsyncStorageService

**Ubicación:** `src/services/AsyncStorageService.ts`

**Fortaleza:** Wrapper bien implementado sobre `nube.getBrowserAPIs().asyncLocalStorage`.

**Hallazgo - A-012: Uso de `any` en events array**

**Ubicación:** `src/services/AsyncStorageService.ts:17`

**Problema:**
```typescript
events?: Array<{
  action: string;
  timestamp: number;
  data: any;  // <-- PROBLEMA
}>;
```

**Impacto:** Pérdida de type safety.

**Causa raíz:** No se definió una interfaz para los datos de eventos.

---

## Análisis de Arquitectura de Componentes

### Componentes UI principales

| Componente | Archivo | Responsabilidad |
|------------|---------|-----------------|
| Carousel | Carousel.tsx | Carrusel de productos |
| Banner | Banner.tsx | Banner con countdown |
| Card | Card.tsx | Tarjeta de producto |
| SmartCountdown | SmartCountdown.tsx | Contador de tiempo |
| Tags | Tags.tsx | Etiquetas de posición |
| ProductTag | ProductTag.tsx | Etiquetas con icono |
| LastViewedWidget | LastViewedWidget.tsx | Widget de productos vistos |
| CarouselSkeleton | CarouselSkeleton.tsx | Placeholder de carga |

### Evaluación por componente

#### Carousel.tsx

**Fortaleza:** Maneja correctamente la diferencia entre modal y página con el prop `variant`.

**Hallazgo - A-013: Uso de `nube.getState()` dentro del componente**

**Ubicación:** `src/components/Carousel.tsx:109`

**Problema:** El componente accede directamente a `nube.getState()` para obtener `device.screen.innerWidth`.

**Impacto:** Acoplamiento al SDK dentro del componente, dificultando testeo aislado.

#### Banner.tsx

**Fortaleza:** Separación clara entre presentación y lógica de countdown.

**Debilidad:** Props `title`, `onClick` declarados pero no usados (según Auditoría 1).

#### Card.tsx

**Fortaleza:** Componente bien estructurado con props tipados.

**Debilidad:** La prop `key` se declara en la interfaz pero es un prop especial de React (no se pasa explícitamente).

#### SmartCountdown.tsx

**Fortaleza:** Componente simple y reutilizable.

#### LastViewedWidget.tsx

**Fortaleza:** Implementación completa con scroll vertical.

**Debilidad:** Lógica de paginación dentro del componente.

---

## Evaluación de Dependencias Internas

### Análisis de import cycles

**Resultado:** No se identificaron dependencias circulares. La arquitectura respeta el patrón de dependencias.

### Distribución de imports

```
main.tsx → handlers/, services/, render/, debug/
handlers/ → services/, apis/, render/
services/ → apis/, utils/
render/ → services/, components/, apis/
components/ → services/, utils/, constants/
utils/ → (pocos imports)
api/ → utils/
```

---

## Análisis de Escalabilidad

### Facilidad para incorporar nuevos tipos

| Requisito | Evaluación | Comentario |
|-----------|------------|------------|
| Nuevos tipos de carruseles | MEDIA | Necesario modificar `renderAllSlots` y `carouselRenderer` |
| Nuevos banners | ALTA | Basta con configuración en backend |
| Nuevos eventos SDK | ALTA | Agregar handler en `handlers/` y registrar en `main.tsx` |
| Nuevas APIs | ALTA | Crear archivo en `apis/` siguiendo patrón existente |
| Nuevos servicios | ALTA | Agregar a `services/` |
| Nuevos tipos de tracking | MEDIA | Modificar `MetricsServiceV2` y/o `PersistenceServiceV2` |
| Nuevas configuraciones visuales | ALTA | Modificar `DesignConfigService` |
| Reutilizar componentes | ALTA | Componentes son reutilizables |

### Limitaciones identificadas

#### A-014: Hardcodeo de store ID para QA

**Ubicación:** `src/handlers/handleLocationUpdate.tsx:114`

**Problema:** Store ID `5971871` está hardcodeado como excepción para debug.

**Evidencia:**
```typescript
if (isObjectEmpty(context) && storeId === "5971871") {
  context = applyDebugHardcodes(context);
}
```

**Impacto:** Acoplamiento a ID específico de tienda.

---

## Problemas Detectados

### P0 — Críticos

#### A-003: Duplicación de funcionalidad de tracking

- **Módulo:** `src/services/BrainDWService.ts` vs `src/apis/TrackingService.ts`
- **Descripción:** Existen múltiples caminos para funcionalidades de tracking con responsabilidades superpuestas
- **Evidencia:** BrainDWService tiene getOrCreateGuid, getOrCreateSessionId, persistEvent que duplican funcionalidad
- **Impacto:** Confusión sobre el punto único de autoridad para tracking
- **Causa raíz:** Evolución incremental sin consolidación
- **Solución:** Consolidar tracking en un único servicio o definir claramente la responsabilidad de cada capa
- **Riesgos:** Cambios pueden afectar múltiples flujos

---

### P1 — Altos

#### A-001: Inconsistencia semántica entre apis/ y services/

- **Módulo:** Estructura general `src/`
- **Descripción:** BrainDWService.ts está en services/ pero implementa funcionalidad de HTTP similar a TrackingService.ts
- **Evidencia:** Ubicación de archivos vs convenios documentados
- **Impacto:** Dificulta la comprensión y mantenimiento
- **Causa raíz:** Sobreentendimiento de responsabilidades

#### A-004: Parámetro sin usar en handleCartRemove

- **Módulo:** `src/handlers/handleCartRemove.ts:7`
- **Descripción:** Parámetro `storageService: any` nunca utilizado
- **Evidencia:** Revisión del código
- **Impacto:** API inconsistente
- **Causa raíz:** Handler creado sin uso inmediato del storage
- **Solución:** Remover parámetro o implementar funcionalidad

#### A-006: Inconsistencia de firma de handlers

- **Módulo:** `src/handlers/`
- **Descripción:** Firmas de handlers no son consistentes entre sí
- **Evidencia:** Comparar implementaciones
- **Impacto:** Dificulta patrones de manejo genéricos
- **Causa raíz:** Desarrollo incremental

#### A-007: Registro condicional de listeners en producción

- **Módulo:** `src/main.tsx:77-80`
- **Descripción:** Los listeners solo se registran en modo debug
- **Evidencia:** Código y comentarios
- **Impacto:** Widget no funciona en producción real
- **Causa raíz:** Diseño inicial para QA, sin migración a producción

#### A-008: renderAllSlots extenso con múltiples responsabilidades

- **Módulo:** `src/render/renderAllSlots.tsx:29-257`
- **Descripción:** Función de 257 líneas con 10 responsabilidades distintas
- **Evidencia:** Visualización del archivo
- **Impacto:** Dificulta testeo y mantenimiento
- **Causa raíz:** Evolución de funcionalidades

#### A-010: renderSlotTypeModal extenso con múltiples responsabilidades

- **Módulo:** `src/render/renderSlotTypeModal.tsx:83-400`
- **Descripción:** Función de 400 líneas con múltiples caminos de ejecución
- **Evidencia:** Visualización del archivo
- **Impacto:** Alta complejidad cognitiva
- **Causa raíz:** Consolidación de funcionalidades

#### A-012: Uso de `any` en events array

- **Módulo:** `src/services/AsyncStorageService.ts:17`
- **Descripción:** Campo `data: any` en interface de eventos
- **Evidencia:** Línea 17
- **Impacto:** Pérdida de type safety
- **Causa raíz:** No se definió interfaz específica

#### A-014: Hardcodeo de store ID para QA

- **Módulo:** `src/handlers/handleLocationUpdate.tsx:114`
- **Descripción:** Store ID `5971871` hardcodeado
- **Evidencia:** Código fuente
- **Impacto:** Acoplamiento a tienda específica
- **Causa raíz:** Solución de debugging sin abstracción

---

### P2 — Medios

#### A-002: Ubicación incorrecta de functions/

- **Módulo:** `src/functions/slotsenabled.ts`
- **Descripción:** Carpeta no documentada en auditoría 1
- **Evidencia:** Ausencia en lista de archivos revisados
- **Impacto:** Confusión sobre organización
- **Causa raíz:** Creación posterior a documentación

#### A-005: Uso de `any` en handleVariantSelect

- **Módulo:** `src/handlers/handleVariantSelect.ts:11`
- **Descripción:** Cast a `any` para acceder a `id` del payload
- **Evidencia:** Línea 11
- **Impacto:** Pérdida de type safety
- **Causa raíz:** Payload mal tipado

#### A-009: Comentario de código obsoleto en carouselRenderer

- **Módulo:** `src/render/carouselRenderer.tsx:98-101`
- **Descripción:** Bloque de código comentado
- **Evidencia:** Código fuente
- **Impacto:** Ruido visual
- **Causa raíz:** Refactorización incompleta

#### A-011: Patrón de uso de apiClient

- **Módulo:** `src/apis/` (todos los archivos)
- **Descripción:** Patrón consistente y bien implementado
- **Evidencia:** Todos los archivos usan el singleton
- **Impacto:** Ninguno - es una fortaleza

#### A-013: Uso de nube.getState() dentro de componentes

- **Módulo:** `src/components/Carousel.tsx:109`
- **Descripción:** Componente accede directamente al SDK
- **Evidencia:** Línea 109
- **Impacto:** Acoplamiento al SDK
- **Causa raíz:** Necesidad de información del viewport

---

### P3 — Bajos

#### A-015: Posibles duplicaciones de lógica de mapeo

- **Módulo:** `src/services/ContextBuilder.ts:112-117, 149-152`
- **Descripción:** Patrón similar para extracción de categorías
- **Evidencia:** Revisión del código
- **Impacto:** Mantenimiento repetitivo
- **Causa raíz:** No extraer helper común

---

## Ubicación Exacta de Cada Hallazgo

| ID | Archivo | Línea |
|----|---------|-------|
| A-001 | src/services/ (estructura general) | N/A |
| A-002 | src/functions/slotsenabled.ts | N/A |
| A-003 | src/services/BrainDWService.ts vs src/apis/TrackingService.ts | N/A |
| A-004 | src/handlers/handleCartRemove.ts | 7 |
| A-005 | src/handlers/handleVariantSelect.ts | 11 |
| A-006 | src/handlers/*.ts | N/A |
| A-007 | src/main.tsx | 77-80 |
| A-008 | src/render/renderAllSlots.tsx | 29-257 |
| A-009 | src/render/carouselRenderer.tsx | 98-101 |
| A-010 | src/render/renderSlotTypeModal.tsx | 83-400 |
| A-011 | src/apis/*.ts | N/A |
| A-012 | src/services/AsyncStorageService.ts | 17 |
| A-013 | src/components/Carousel.tsx | 109 |
| A-014 | src/handlers/handleLocationUpdate.tsx | 114 |
| A-015 | src/services/ContextBuilder.ts | 112-117, 149-152 |

---

## Conclusión General sobre la Arquitectura

### Estado Actual

La arquitectura del NubeSDK Carousel presenta un **equilibrio aceptable** para un proyecto con restricciones de Web Worker, pero requiere **mejoras significativas** para alcanzar un nivel óptimo de mantenibilidad y extensibilidad.

### Puntos Fuertes

1. **Respeto a restricciones:** El código respeta estrictamente las limitaciones del Web Worker (sin DOM, sin hooks).
2. **Patrón de eventos:** La integración con NubeSDK event system es correcta y documentada.
3. **Cache estratégico:** El uso de caché para configuraciones y datos reduce llamadas HTTP de forma efectiva.
4. **Separación básica:** La organización inicial sigue una lógica clara.

### Áreas de Mejora Priorizadas

1. **Consolidación de tracking:** Unificar la lógica de tracking en una única capa.
2. **Refactorización de funciones largas:** Dividir `renderAllSlots` y `renderSlotTypeModal` en funciones más pequeñas.
3. **Eliminación de `any`:** Definir tipos específicos para eventos y payloads.
4. **Documentación de funciones:** `functions/` debería estar documentado o reubicado.
5. **Preparación para producción:** El widget actualmente requiere modo debug activo para funcionar.

### Recomendación

Antes de considerar el widget para producción, se debería:
1. Habilitar el registro de listeners fuera del modo debug
2. Consolidar la lógica de tracking
3. Refactorizar funciones extenasas
4. Eliminar usos de `any`

---

## Análisis Final

### Escala de Calidad Arquitectónica

| Criterio | Puntuación (1-5) | Comentario |
|----------|------------------|------------|
| Organización de carpetas | 3 | Inconsistencias menores |
| Separación de responsabilidades | 3 | Algunas duplicaciones |
| Cohesión interna | 3 | Funciones con múltiples propósitos |
| Acoplamiento | 3 | Acoplamiento moderado a SDK |
| Testabilidad | 2 | Dificultad por acoplamiento y tamaño |
| Extensibilidad | 3 | Posible, pero con esfuerzo |
| Mantenibilidad | 3 | Requiere esfuerzo adicional |

**Promedio:** 2.8/5

---

*Fin del informe de auditoría*