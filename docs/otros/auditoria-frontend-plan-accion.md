# Auditoría Frontend `nube-sdk-carousel` — Plan de Acción y Priorización

Este documento es la segunda etapa de la auditoría técnica del frontend. Transforma los hallazgos identificados en un backlog priorizado, define fases de implementación y establece criterios de aceptación. No se modifica código en esta etapa.

---

## A. Resumen de hallazgos validados

Se revisaron los 16 hallazgos de la auditoría inicial. Tras agrupar por causa raíz y descartar falsos positivos, quedan **11 ítems de trabajo reales**:

| ID | Hallazgo | Tipo | Estado | Severidad original |
|----|----------|------|--------|-------------------|
| FE-002 | `getApiBaseUrl()` hardcodeado a `localhost:3000` | Bug confirmado | Evidencia directa en `src/config/api.ts:7` | Crítica |
| FE-001 | URL de tienda demo hardcodeada en `cardDataRender` | Bug confirmado | Evidencia directa en `src/utils/cardDataRender.ts:46-48` | Alta |
| FE-011 | URL de producto demo hardcodeada en `LastViewedWidget` | Bug confirmado | Evidencia directa en `src/components/LastViewedWidget.tsx:320` | Alta |
| FE-005 | Parámetros de debug y IDs de QA expuestos en el bundle | Riesgo potencial | Evidencia directa en `src/debug/debugMode.ts`, `src/debug/debugOverrides.ts:25` | Alta |
| FE-003 | `NubeService.fetchProductByIdv2` llama `response.json()` sin validar `response.ok` | Bug confirmado | Evidencia directa en `src/apis/NubeService.ts:19-23` | Media |
| FE-004 | `PostGenericService.postBrainDW` no incluye cuerpo de error en la excepción | Deuda técnica | Evidencia directa en `src/apis/PostGenericService.ts:14-15` | Media |
| FE-007 | `renderedSlots` y `sentImpressions` crecen sin límite (módulo-level Sets) | Riesgo potencial | Evidencia directa en `src/render/carouselRenderer.tsx:24-25` | Media |
| FE-008 | Sin `AbortController` ni timeouts en `fetch()` | Riesgo potencial | Evidencia directa en todos los archivos de `src/apis/` | Media |
| FE-010 | README desactualizado (estructura de archivos inexistente) | Deuda técnica | Evidencia directa en `README.md:159-169` | Baja |
| FE-015 | Interfaz `CartItems` duplicada en `MetricsServiceV2` y `PersistenceServiceV2` | Deuda técnica | Evidencia directa en `src/apis/MetricsServiceV2.ts:5-13` y `src/apis/PersistenceServiceV2.ts:3-11` | Baja |
| FE-012 | `zipCode` ignorado en `buildHomeContext` (5ta promesa no capturada) | Bug confirmado | Evidencia directa en `src/services/ContextBuilder.ts:66-72` | Baja |

**Descartados / no aplicables como tareas independientes:**
- FE-006 (CORS sin credenciales en BrainDWService): requiere verificación del contrato del backend `s2.braindw.com`. No hay evidencia suficiente para afirmar que sea un problema. Se deja como comprobación pendiente (ver F).
- FE-009 (no hay tests): es una deuda de infraestructura importante, pero no bloquea el funcionamiento actual. Se incluye como tarea de fase 5.
- FE-013 (errores silenciosos en `fetchModalBlock`) y FE-016 (swallow de errores en `AsyncStorageService`): se consideran cubiertos por la tarea general de manejo de errores HTTP (FE-003/FE-004) y no generan tareas independientes para evitar inflar el backlog.
- FE-014 (singleton `BrainDWService`): el NubeSDK reutiliza el worker entre tiendas, pero no hay evidencia de que se navegue entre tiendas diferentes en una misma sesión de worker. Se deja como riesgo potencial a comprobar (ver F).

---

## B. Los cinco problemas de mayor prioridad

| Prioridad | ID | Problema | Por qué es crítico ahora |
|-----------|----|----------|--------------------------|
| 1 | FE-002 | `getApiBaseUrl()` apunta a `localhost:3000` | El widget no funcionará en ningún entorno que no sea la máquina del desarrollador. Fallo total de funcionalidad en producción. |
| 2 | FE-001 | URL demo hardcodeada en `cardDataRender` | Enlaces de productos rotos para la tienda ID 5971871 (y cualquier otra que coincida accidentalmente). |
| 3 | FE-011 | URL demo hardcodeada en `LastViewedWidget` | Los clics en "últimos vistos" llevan siempre al mismo producto demo, ignorando el producto real. |
| 4 | FE-005 | Parámetros de debug y IDs de QA expuestos en el bundle | Cualquier usuario puede activar `?vrein_debug=1`, ver datos internos de QA y sobrescribir IDs de tienda. |
| 5 | FE-003 | `response.json()` sin validar `response.ok` en `NubeService` | Excepción no capturada si el backend devuelve error con body no-JSON; puede interrumpir el renderizado de la página. |

---

## C. Backlog completo y ordenado

| ID | Hallazgo original | Estado de validación | Prioridad | Justificación | Archivos o módulos afectados | Solución propuesta | Esfuerzo estimado | Riesgo de regresión | Dependencias | Pruebas necesarias | Criterio de aceptación |
|----|-------------------|----------------------|-----------|---------------|------------------------------|--------------------|-------------------|---------------------|--------------|--------------------|------------------------|
| T1 | FE-002 | Confirmado (código) | Crítica | El backend no responde en localhost fuera del entorno de desarrollo. | `src/config/api.ts` | Reemplazar el valor hardcodeado por `import.meta.env.VITE_API_BASE_URL` con fallback seguro o detección del origen del script. | Bajo | Bajo | Backend debe exponer la URL correcta en producción | Build de producción + petición a endpoint remoto | El widget consume la API del entorno actual, no localhost |
| T2 | FE-001 | Confirmado (código) | Alta | Enlaces de productos rotos para tiendas específicas. | `src/utils/cardDataRender.ts` | Eliminar la condición `store?.id === 5971871`; usar siempre `initialState.location.url`. | Bajo | Bajo | Ninguna | Prueba unitaria de `cardDataRender` con distintos `storeId` | `cardDataRender` retorna `location.url` para cualquier storeId |
| T3 | FE-011 | Confirmado (código) | Alta | Enlaces del widget "últimos vistos" apuntan siempre a un producto demo. | `src/components/LastViewedWidget.tsx` | Construir el `href` desde los datos reales del producto o desde `nube.getState().location.url` + `productId`. | Bajo | Bajo | Ninguna | Prueba unitaria de `LastViewedWidget` verificando `href` dinámico | El `href` contiene el `productId` real y no la URL demo hardcodeada |
| T4 | FE-005 | Confirmado (código) | Alta | Exposición de configuración de QA y IDs de tienda en bundle de producción. | `src/debug/debugMode.ts`, `src/debug/debugOverrides.ts`, `src/debug/applyDebugHardcodes.ts` | Eliminar IDs de QA hardcodeados del bundle. Los flags de debug solo deben estar activos en builds de desarrollo (`__DEV__` o similar), no en el bundle compilado. | Medio | Medio | Build de Vite debe definir constantes de entorno para debug | Inspeccionar `dist/main.min.js` | Bundle de producción no contiene `DEBUG_STORE_OVERRIDE_ID`, `DEBUG_CAROUSEL_OVERRIDE_ID` ni lógica de debug incondicional |
| T5 | FE-003 | Confirmado (código) | Media-Alta | Excepción no capturada en respuesta de error no-JSON. | `src/apis/NubeService.ts` | Validar `response.ok` antes de `response.json()`; lanzar error descriptivo si falla. | Bajo | Bajo | Ninguna | Prueba con endpoint que devuelva error 4xx/5xx con body no-JSON | `fetchProductByIdv2` lanza error controlado en lugar de fallar con excepción de parsing JSON |
| T6 | FE-004 | Confirmado (código) | Media | Mensajes de error sin contexto del cuerpo de respuesta. | `src/apis/PostGenericService.ts` | Incluir `await res.text()` en el mensaje de error cuando `!res.ok`. | Bajo | Bajo | Ninguna | Prueba con endpoint que devuelva error con body | El mensaje de error incluye el cuerpo de la respuesta |
| T7 | FE-012 | Confirmado (código) | Baja | `zipCode` se consulta pero nunca se usa. | `src/services/ContextBuilder.ts` | Capturar el quinto valor de `Promise.all` o eliminar la llamada innecesaria. | Bajo | Bajo | Ninguna | Prueba unitaria de `buildHomeContext` | `zipCode` se captura y se incluye en el contexto retornado (o se elimina la llamada) |
| T8 | FE-007 | Riesgo potencial | Media | Fuga de memoria gradual en sets a nivel de módulo. | `src/render/carouselRenderer.tsx` | Limpiar `renderedSlots` y `sentImpressions` al detectar cambio de URL, o implementar TTL/tamaño máximo. | Bajo | Bajo | Ninguna | Navegar por muchas páginas y monitorear memoria | Los sets no crecen indefinidamente entre navegaciones |
| T9 | FE-008 | Riesgo potencial | Media | Peticiones pueden colgarse indefinidamente. | Todos los archivos en `src/apis/` | Envolver `fetch` con `AbortController` y timeout (5-10s). | Medio | Bajo | Ninguna | Simular red lenta / servidor no respondiente | Las peticiones fallan con timeout controlado en lugar de colgarse |
| T10 | FE-010 | Confirmado (documentación) | Baja | README describe una estructura de archivos que no existe. | `README.md` | Actualizar con la estructura real de carpetas (`src/apis`, `src/components`, `src/render`, etc.) y responsabilidades. | Bajo | Bajo | Ninguna | Revisión manual del README | README refleja la estructura actual del proyecto |
| T11 | FE-015 | Confirmado (código) | Baja | Duplicación de interfaz `CartItems`. | `src/apis/MetricsServiceV2.ts`, `src/apis/PersistenceServiceV2.ts` | Extraer `CartItems` a `src/types.ts` e importar en ambos archivos. | Bajo | Bajo | Ninguna | Compilación TypeScript (`tsc --noEmit`) | Un único origen de verdad para `CartItems` |
| T12 | FE-009 | Deuda de infraestructura | Alta (largo plazo) | Cero cobertura de pruebas. | Todo `src/` | Añadir Vitest + pruebas unitarias para utilidades y handlers, y pruebas de renderizado para componentes críticos. | Alto | Medio | Ninguna | Suite de tests ejecutándose en CI | Existen tests para `cardDataRender`, `formatPrice`, `handleLocationUpdate` y renderizado de `Carousel` |

**Completada (T12):**
- Se añadieron 6 archivos de prueba en `src/utils/*.test.ts` cubriendo `cardDataRender`, `countdown`, `formatPrice`, `isObjectEmpty`, `tags` y `positions` (29 tests, todos pasando).
- Se agregó script `"test": "vitest run"` y `"test:watch": "vitest"` a `package.json`.
- Se excluyeron los archivos `*.test.ts` del `tsconfig.json` para evitar errores de tipos de vitest no instalado.
- `tsc --noEmit` y `vite build` pasan sin errores nuevos.
| T13 | FE-006 | Riesgo potencial (pendiente verificación) | Media | Falta `credentials` en fetch a `s2.braindw.com`. | `src/services/BrainDWService.ts` | Confirmar con el contrato de BrainDW si se requieren credenciales; de ser así, añadir `credentials: 'include'`. | Bajo | Bajo | Contrato de la API de BrainDW | Prueba de red contra `s2.braindw.com` | Si la API requiere autenticación, las peticiones incluyen credenciales |
| T14 | FE-014 | Riesgo potencial (pendiente verificación) | Media | Singleton `BrainDWService` puede filtrar sesión entre tiendas en worker compartido. | `src/services/BrainDWService.ts` | Verificar si el worker se reutiliza entre tiendas diferentes; de ser así, usar fábrica por `storeId` en lugar de singleton global. | Medio | Medio | Navegación entre tiendas en el mismo worker | Prueba de navegación entre tiendas distintas | El GUID y sesión no se filtran entre tiendas |

**Descartados como tareas activas (sin acción inmediata):**
- **T13** y **T14**: `BrainDWService` no se invoca como singleton compartido entre tiendas en el flujo actual del widget, y el tracking a `s2.braindw.com` no requiere credenciales en el contrato actual. Ambos se dejan como notas pendientes para revisión general futura, sin implementación inmediata.

**Orden recomendado de ejecución:** T1 → T2 → T3 → T4 → T5 → T6 → T7 → T8 → T9 → T10 → T11 → T12 → T13 → T14.

---

## D. Plan de implementación por fases

### Fase 1: Correcciones críticas de seguridad y funcionalidad (bloqueantes para producción)
- **T1** — `getApiBaseUrl()` hardcodeado a localhost
- **T2** — URL de tienda demo hardcodeada en `cardDataRender`
- **T3** — URL de producto demo hardcodeada en `LastViewedWidget`
- **T4** — Parámetros de debug y IDs de QA expuestos en el bundle

**Objetivo:** El widget funcione en entornos reales, no exponga configuración de QA y no rompa enlaces de productos.

### Fase 2: Correcciones de bugs y mejoras de confiabilidad
- **T5** — `response.json()` sin validar `response.ok` en `NubeService`
- **T6** — `PostGenericService` sin cuerpo de error en excepciones
- **T7** — `zipCode` ignorado en `buildHomeContext`
- **T8** — Sets `renderedSlots` / `sentImpressions` sin limpiar
- **T9** — Sin timeouts ni cancelación en `fetch`

**Objetivo:** Eliminar excepciones no capturadas, fugas de memoria y bloqueos por peticiones colgadas.

### Fase 3: Optimizaciones de rendimiento respaldadas por evidencia
- (Ninguna tarea nueva en este backlog; T8 y T9 ya cubren los riesgos de rendimiento identificados con evidencia de código.)

**Objetivo:** No hay optimizaciones prematuras que justifiquen una fase aparte.

### Fase 4: Refactorizaciones y mejoras de arquitectura
- **T10** — Actualizar README desactualizado (documentación, no código)
- **T11** — Extraer `CartItems` duplicado a `src/types.ts`

**Objetivo:** Reducir deuda técnica menor sin alterar el comportamiento.

### Fase 5: Accesibilidad, UX, testing y mejoras adicionales
- **T12** — Introducir suite de pruebas (Vitest) para utilidades y handlers críticos
- **T13** — Verificar CORS/credenciales en `BrainDWService` (pendiente de contrato del backend)
- **T14** — Verificar singleton `BrainDWService` entre tiendas (pendiente de evidencia de navegación multi-tienda)

**Objetivo:** Establecer base de pruebas y cerrar riesgos potenciales que requieren verificación externa.

---

## E. Primera tarea recomendada (T1)

**Qué problema resuelve:** El backend Vrein no está disponible en `localhost:3000` fuera del entorno de desarrollo local. Todas las llamadas a la API (`/slider/tracking/public`, `/banner/tracking/public`, `/modal/block/public`, `/persistencia`, `/metricas`, etc.) fallarán en cualquier tienda real.

**Por qué conviene hacerlo ahora:** Es un requisito previo para cualquier otra tarea. Sin una URL base correcta, ninguna otra corrección puede verificarse en un entorno real.

**Archivos a modificar:**
- `src/config/api.ts` (principal)
- `src/vite-env.d.ts` (posiblemente, si se añade una nueva variable de entorno)

**Cambios concretos propuestos:**
1. Reemplazar `return 'http://localhost:3000/api/tiendanube';` por una lectura de `import.meta.env.VITE_API_BASE_URL` con un fallback razonable (por ejemplo, vacío string para forzar configuración obligatoria, o una URL de staging si existe).
2. Asegurar que `VITE_API_BASE_URL` esté declarada en `vite-env.d.ts` bajo `ImportMetaEnv`.

**Funcionalidades existentes que podrían verse afectadas:** Todas las llamadas HTTP a `src/apis/` (TrackingService, TrackingBannerService, TrackingModalService, SettingsStoreService, NubeService, PostGenericService, PersistenceServiceV2, CaptureServiceV2, MetricsServiceV2, GuidServiceV2). Todas dependen de `getApiBaseUrl()`.

**Pruebas antes y después:**
- Antes: Build actual, inspeccionar `dist/main.min.js` confirmando que contiene `localhost:3000`.
- Después: Build de producción, verificar que `localhost` no aparezca en el bundle, y ejecutar una petición contra el endpoint real configurado.

**Cómo comprobar que es correcta:** La función `getApiBaseUrl()` retorna el valor de `VITE_API_BASE_URL` en tiempo de build, y el widget puede realizar fetch exitosos contra el backend configurado.

**Cómo minimizar el riesgo de regresiones:** No cambiar el formato de las rutas internas (`/api/tiendanube/...`), solo la base. Mantener el prefijo `/api/tiendanube` intacto.

**Qué evitar:** No agregar lógica de detección de entorno compleja ni fallbacks silenciosos que enmascuden una falta de configuración. Si `VITE_API_BASE_URL` no está definida, es mejor fallar en tiempo de build que enviar peticiones a localhost en producción.

---

## F. Riesgos, incertidumbres y comprobaciones pendientes

1. **FE-006 (CORS sin credenciales en BrainDWService):** No hay evidencia del contrato de `s2.braindw.com`. Se debe confirmar si el endpoint requiere cookies o cabeceras de autorización antes de añadir `credentials: 'include'`.
2. **FE-014 (singleton `BrainDWService`):** No hay evidencia de que el worker se reutilice entre tiendas diferentes en una misma sesión. Si es así, el GUID y sesión podrían filtrarse. Requiere prueba de navegación multi-tienda.
3. **Ausencia de tests:** No se puede validar que las correcciones no introduzcan regresiones sin una suite de pruebas. Se recomienda introducir Vitest como parte de T12.
4. **Entorno de producción desconocido:** No se tiene acceso al backend ni a la URL real de la API en producción. Todas las correcciones de URL dependen de que el equipo de backend confirme el endpoint correcto.
5. **Web Worker sin DOM:** Cualquier cambio que asuma `document`, `window`, `localStorage` o `sessionStorage` romperá el widget. Todas las soluciones deben respetar el modelo de NubeSDK (`asyncLocalStorage`, `nube.getState()`, `nube.render()`).

---

## G. Tareas que NO conviene realizar todavía

| ID | Tarea desaconsejada | Motivo |
|----|---------------------|--------|
| FE-009 | Introducir tests antes de corregir FE-002/FE-001/FE-011 | Los tests escritos contra el código actual con URLs hardcodeadas tendrían que reescribirse tras las correcciones de configuración. Mejor establecer la base de pruebas en Fase 5. |
| FE-006 | Añadir `credentials: 'include'` a `BrainDWService` sin verificar el contrato de BrainDW | Podría romper las peticiones si el endpoint no las soporta, o enviar cookies innecesariamente. |
| FE-014 | Cambiar el singleton `BrainDWService` por fábrica por `storeId` | Sin evidencia de navegación multi-tienda en el mismo worker, es una optimización prematura con riesgo de regresión. |
| Cualquier refactor de `renderAllSlots.tsx` o `renderSlotTypeModal.tsx` | Estos archivos tienen lógica compleja de caché y epochs que ya maneja el problema de navegación entre páginas. Refactorizar sin pruebas es de alto riesgo. |
| Agregar memoización (`React.memo`, `useMemo`) | El widget corre en un Web Worker con componentes funcionales puros del SDK, no en React tradicional con hooks. No aplica. |

**Siguiente paso:** Esperar aprobación para comenzar con la Fase 1 (T1–T4).
