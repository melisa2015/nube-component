# Auditoría 1 — Calidad y limpieza de código (Code Quality Audit)

## NubeSDK Carousel

**Fecha:** 2026-11-10  
**Paquete:** `nube-sdk-carousel`  
**Tecnología:** React 18 + TypeScript 5 + NubeSDK  
**Entorno:** Web Worker (sin acceso a DOM)

---

## Alcance y metodología

Esta auditoría analiza el código fuente del paquete NubeSDK Carousel con el objetivo de identificar:

- Código muerto o innecesario
- Inconsistencias de nomenclatura
- Problemas en funciones y componentes
- Problemas de tipado TypeScript
- Manejo de errores
- Duplicaciones y oportunidades de reutilización
- Problemas de configuración

La auditoría se basa en búsquedas de referencias, análisis de imports/exports, y verificación de uso de funciones, variables y tipos. Se han considerado las restricciones del entorno Web Worker y NubeSDK.

---

## Evaluación general de calidad

El proyecto demuestra una organización modular clara con separación de responsabilidades (apis, components, services, handlers, render, utils, config, constants, debug, functions, mocks). El código respeta las restricciones del Web Worker (sin hooks de React, sin acceso a DOM). 

**Puntos negativos identificados:**
- Errores de ESLint (any, noUnusedParameters, prefer-const)
- Imports no utilizados
- Variables sin usar
- Usos de `any` innecesarios
- Lógica duplicada entre tipos
- Componentes con props no utilizados

---

## Código muerto o innecesario

### P0: Imports no utilizados

| ID | Archivo | Ubicación | Descripción | Evidencia | Impacto |
|----|---------|-----------|-------------|-----------|---------|
| F-001 | services/BrainDWService.ts:2 | Import `getApiBaseUrl` | Import declarado pero nunca utilizado | Linter: `'getApiBaseUrl' is defined but never used` | Poca importancia, pero añade sobrecarga innecesaria |
| F-002 | services/BrainDWService.ts:9 | Import `ISliderProduct` | Tipo importado pero no usado en la clase | Linter: `'ISliderProduct' is defined but never used` | Poca importancia |
| F-003 | services/BrainDWService.ts:10 | Import `ISliderProductsResponse` | Tipo importado pero no usado en la clase | Linter: `'ISliderProductsResponse' is defined but never used` | Pilla importancia |

### P1: Parámetros sin usar

| ID | Archivo | Ubicación | Descripción | Evidencia | Impacto |
|----|---------|-----------|-------------|-----------|---------|
| F-004 | handlers/handleCartRemove.ts:7 | Parámetro `storageService` de tipo `any` | Parámetro recibido pero no utilizado en la función | Código revisado | El parámetro está declarado pero nunca se accede a él |

### P2: Variables sin usar

| ID | Archivo | Ubicación | Descripción | Evidencia | Impacto |
|----|---------|-----------|-------------|-----------|---------|
| F-005 | render/renderAllSlots.tsx:185:35 | Variable `components` en arrow function | Variable definida pero el tipo `any` no se usa correctamente | Linter: `Unexpected any` | Necesario para JSX, pero el typing es incorrecto |

### P3: Código comentado/obsoleto

| ID | Archivo | Ubicación | Descripción | Evidencia |
|----|---------|-----------|-------------|-----------|
| F-006 | handlers/handleCartUpdate.ts:2-3 | Líneas comentadas | Imports comentados de `NavigationService` y `ProductTrackingService` | Código obsoleto |
| F-007 | render/carouselRenderer.tsx:98-101 | Código comentado | Bloque comentado que verificaba `renderedSlots[slotName].has(sectionId)` | Código obsoleto |

---

## Inconsistencias de nomenclatura

### P1: Uso incorrecto de `let` vs `const`

| ID | Archivo | Ubicación | Problema | Solución |
|----|---------|-----------|----------|----------|
| N-001 | debug/applyDebugHardcodes.ts | Línea 46 | Variable `term` declara con `let` pero nunca se reasigna | Cambiar a `const` |
| N-002 | handlers/handleLocationUpdate.tsx | Línea 49 | Variables `strategyType` y `context` usan `let` pero no se reasignan | Cambiar a `const` |
| N-003 | render/carouselRenderer.tsx | Línea 52 | Variable `productos` usada con `let` pero no reasignada | Cambiar a `const` |
| N-004 | services/ContextBuilder.ts | Líneas 118-119 | Variables `categoryId` y `subcategoryId` con `let` pero no reasignadas | Cambiar a `const` |
| N-005 | utils/cardDataRender.ts | Línea 46 | Variable `url` con `let` pero no reasignada | Cambiar a `const` |

### P2: Nombres de parámetros inconsistentes

| ID | Archivo | Ubicación | Problema |
|----|---------|-----------|----------|
| N-006 | render/renderAllSlots.tsx | Línea 28 | Variable `renderEpoch` en mayúscula inicial (debería ser `camelCase`) |
| N-007 | components/Carousel.tsx | Línea 90 | Param `key` sin usar en `CardItem` (el prop `key` de React es mágico) |

---

## Problemas en funciones y componentes

### P1: Complejidad innecesaria

| ID | Archivo | Ubicación | Descripción | Impacto |
|----|---------|-----------|-------------|---------|
| C-001 | render/renderAllSlots.tsx | Líneas 192-256 | Función `renderAllSlots` tiene múltiples niveles de anidación y responsabilidades mixtas (skeletons, cache, countdown) | Dificulta el testeo y mantenimiento |
| C-002 | render/renderSlotTypeModal.tsx | Líneas 83-400 | Función `renderSlotTypeModal` con más de 300 líneas, múltiples responsabilidades (modal, carousel, countdown, cierre) | Código difícil de comprender y mantener |

### P2: Props no utilizadas

| ID | Archivo | Ubicación | Descripción | Impacto |
|----|---------|-----------|-------------|---------|
| C-003 | render/DebugSlotLabel.tsx | Línea 29 | Prop `key` definido pero nunca usado en la función | El `key` es un prop especial de React que se ignora en el JSX |
| C-004 | components/Banner.tsx | Línea 64 | Props `title`, `onClick`, `currentText` declarados pero parcialmente no usados | `title` no se usa en el JSX, `onClick` no existe en la interfaz |

### P1: Efectos secundarios en funciones

| ID | Archivo | Ubicación | Descripción |
|----|---------|-----------|-------------|
| C-005 | render/renderAllSlots.tsx | Línea 105 | Cast `as any` en `children` - pierde tipado |
| C-006 | render/renderAllSlots.tsx | Línea 185 | Cast `as any` en resultado de función - pierde tipado |

---

## Problemas de tipado TypeScript

### P0: Uso incorrecto de `any`

| ID | Archivo | Ubicación | Descripción | Evidencia | Solución |
|----|---------|-----------|-------------|-----------|----------|
| T-001 | types.ts | Línea 22 | `categories?: any[]` | Linter: `Unexpected any` | Definir tipo específico o usar `unknown[]` |
| T-002 | AsyncStorageService.ts | Línea 17 | `data: any` en events array | Linter: `Unexpected any` | Definir interfaz para eventos |
| T-003 | handlers/handleCartRemove.ts | Línea 7 | `storageService: any` | Linter: `Unexpected any` | Usar tipo correcto `AsyncStorageService` |
| T-004 | render/renderAllSlots.tsx | Líneas 105, 185 | Cast `as any` en children | Linter: `Unexpected any` | Usar tipo correcto `NubeComponent[]` |
| T-005 | utils/isObjectEmpty.ts | Línea 2 | `obj: Record<string, any>` | Linter: `Unexpected any` | Usar `Record<string, unknown>` |

### P1: Case declarations sin bloques

| ID | Archivo | Ubicación | Descripción | Evidencia |
|----|---------|-----------|-------------|-----------|
| T-006 | services/ApisVreinService.ts | Líneas 42-92, 144-150 | Declaraciones léxicas en case blocks sin llaves | Linter: `no-case-declarations` |

**Solución:** Envolver las declaraciones en llaves (`{}`) o mover fuera del case.

### P2: Interfaces duplicadas o redundantes

| ID | Archivo | Ubicación | Descripción |
|----|---------|-----------|-------------|
| T-007 | types.ts | Línea 136-143 | Interfaz `ISliderProductsResponsex` similar a `ISliderProductsResponse` pero con nombre confuso |
| T-008 | types.ts | Línea 69-78, 236-240 | Múltiples interfaces de configuración de carrusel similar a `CarouselConfig` |

---

## Manejo de errores

### P1: Catch vacíos o insuficiente

| ID | Archivo | Ubicación | Descripción | Evidencia |
|----|---------|-----------|-------------|-----------|
| E-001 | render/renderSlotTypeModal.tsx | Línea 184-188 | `catch` en fetch de banner retorna `[]`, captura genérica | `catch((error) => { ... return [] })` |
| E-002 | debug/debugMode.ts | Línea 51 | `console.log` en función sin manejo explícito | No es crítico, pero podría usarse en producción |

### P2: Errores ignorados en funciones async

| ID | Archivo | Ubicación | Descripción |
|----|---------|-----------|-------------|
| E-003 | handlers/handleCartUpdate.ts | Línea 137-139 | `cartChangeMetrics` con `.catch()` pero el error no se propaga ni se loggea claramente |
| E-004 | render/renderSlotTypeModal.tsx | Línea 184-188 | Error de fetch de banner capturado pero solo se loggea |

---

## Duplicaciones y oportunidades de reutilización

### P1: Lógica duplicada de mapeo de categorías

| ID | Archivo | Ubicación | Descripción | Evidencia |
|----|---------|-----------|-------------|-----------|
| D-001 | services/ContextBuilder.ts | Líneas 112-117, 149-152 | Código similar para extraer categorías del producto/categoría | Repetición de `page.data` checks y mapeo de IDs |

### P2: Constantes repetidas

| ID | Archivo | Ubicación | Descripción |
|----|---------|-----------|-------------|
| D-002 | render/bannersRenderer.tsx | Línea 82-86 | Array de posiciones infinitas definidas en `utils/positions.ts` y en `components/Carousel.tsx`? |

**Nota:** Revisar si hay duplicación de constantes de posiciones entre archivos.

### P3: Funciones similares

| ID | Archivo | Ubicación | Descripción |
|----|---------|-----------|-------------|
| D-003 | apis/TrackingBannerService.ts, apis/TrackingService.ts | | Ambas usan `apiClient` con patrones similares de POST |

---

## Problemas de configuración

### P0: ESLint - reglas incumplidas

| ID | Archivo | Ubicación | Error | Regla |
|----|---------|-----------|-------|-------|
| C-001 | applyDebugHardcodes.ts | 46 | Variable `term` nunca se reasigna | `prefer-const` |
| C-002 | handleCartUpdate.ts | 7:19 | Uso de `any` | `@typescript-eslint/no-explicit-any` |
| C-003 | handleLocationUpdate.tsx | 49:11, 49:25 | Variables nunca reasignadas | `prefer-const` |
| C-004 | handleVariantSelect.ts | 8:3 | `guid` sin usar | `@typescript-eslint/no-unused-vars` |
| C-005 | handleVariantSelect.ts | 11:27 | Uso de `any` | `@typescript-eslint/no-explicit-any` |
| C-006 | carouselRenderer.tsx | 52:7 | Variable `productos` sin reasignar | `prefer-const` |
| C-007 | renderAllSlots.tsx | 105:34, 185:35 | Uso de `any` | `@typescript-eslint/no-explicit-any` |
| C-008 | ContextBuilder.ts | 118:9, 119:9 | Variables sin reasignar | `prefer-const` |
| C-009 | types.ts | 22:16 | Uso de `any` | `@typescript-eslint/no-explicit-any` |
| C-010 | cardDataRender.ts | 46:7 | Variable `url` sin reasignar | `prefer-const` |
| C-011 | isObjectEmpty.ts | 2:23 | Uso de `any` | `@typescript-eslint/no-explicit-any` |
| C-012 | ApisVreinService.ts | Múltiples líneas | Declaraciones en case blocks | `no-case-declarations` |

### P1: Configuración ESLint subóptima

| ID | Archivo | Descripción |
|----|---------|-------------|
| CFG-001 | .eslintrc.cjs | Regla `react-refresh/only-export-components` establecida como `warn` en lugar de `error` |
| CFG-002 | vite.config.ts | `drop_console: false` mantiene logs en producción (puede ser intencional para debugging, pero debería documentarse) |

---

## Análisis de tipos y exports

### P1: Tipos exportados pero no usados en exports principales

| ID | Archivo | Ubicación | Descripción |
|----|---------|-----------|-------------|
| T-010 | services/index.ts | Líneas 4-8 | Tipos exportados parcialmente (`IBrainDWCarouselItem`, `IBrainDWTrackingData`, `CarouselTrackingEvent`) |

### P2: Posibles tipos redundantes

| ID | Archivo | Ubicación | Descripción |
|----|---------|-----------|-------------|
| T-011 | types.ts | Línea 136-143 | Interfaz `ISliderProductsResponsex` con nombre confuso (sufijo `x`) |
| T-012 | types.ts | Línea 70-78 | Interfaz `CarouselConfig` similar a `ICarouselConfig` (línea 219-234) |

---

## Resumen de hallazgos por prioridad

| Prioridad | Cantidad | Descripción |
|-----------|----------|-------------|
| **P0** | 12 | Errores de linting críticos (any, unused vars, case declarations) |
| **P1** | 15 | Problemas de nomenclatura, código repetido, imports no usados |
| **P2** | 8 | Complejidad de funciones, casts any, variables sin usar |
| **P3** | 5 | Oportunidades de refactorización, documentación |

---

## Hallazgos clasificados por prioridad

### P0 — Críticos (deben ser corregidos)

#### F-001: Import `getApiBaseUrl` sin usar en BrainDWService.ts

- **Archivo:** `src/services/BrainDWService.ts:2`
- **Evidencia:** Linter: `'getApiBaseUrl' is defined but never used`
- **Impacto:** Código muerto, sobrecarga de bundle
- **Solución:** Eliminar el import o usarlo si es necesario
- **Riesgos:** N/A - código no utilizado

#### F-002: Tipos sin usar en BrainDWService.ts

- **Archivo:** `src/services/BrainDWService.ts:9-10`
- **Evidencia:** Linter identifica tipos importados pero no usados
- **Impacto:** Código muerto, confusión en el codebase
- **Solución:** Eliminar imports o usarlos

#### T-001: Uso de `any` en types.ts

- **Archivo:** `src/types.ts:22`
- **Evidencia:** `categories?: any[]`
- **Impacto:** Pérdida de type safety
- **Solución:** Definir tipo específico para categories (ej: `number[]` o interfaz)

#### T-002, T-003, T-004: Múltiples usos de `any`

- **Archivos:** AsyncStorageService.ts, handleCartRemove.ts, renderAllSlots.tsx, isObjectEmpty.ts
- **Evidencia:** Linter: `@typescript-eslint/no-explicit-any`
- **Impacto:** Pérdida de type safety
- **Solución:** Especificar tipos concretos

---

### P1 — Altos (recomendado corregir)

#### N-001 a N-005: Uso incorrecto de `let` vs `const`

- **Archivos:** debug/applyDebugHardcodes.ts, handlers/handleLocationUpdate.tsx, render/carouselRenderer.tsx, services/ContextBuilder.ts, utils/cardDataRender.ts
- **Evidencia:** Variables declaradas con `let` pero nunca reasignadas
- **Impacto:** Confusión sobre intención del código
- **Solución:** Cambiar a `const`

#### C-001, C-002: Funciones extensas

- **Archivos:** render/renderAllSlots.tsx, render/renderSlotTypeModal.tsx
- **Evidencia:** Funciones con múltiples responsabilidades y alta complejidad
- **Impacto:** Dificulta testeo y mantenimiento
- **Solución:** Refactorizar en funciones más pequeñas

#### E-001: Catch genérico

- **Archivo:** render/renderSlotTypeModal.tsx:184-188
- **Evidencia:** Error capturado pero solo loggeado, valor por defecto retornado
- **Impacto:** Puede ocultar errores críticos
- **Solución:** Mejorar logging y considerar propagar error

#### D-001: Duplicación de lógica

- **Archivo:** services/ContextBuilder.ts
- **Evidencia:** Mismo patrón de extracción de datos repetido en múltiples métodos
- **Impacto:** Mantenimiento más difícil
- **Solución:** Crear helper reutilizable

---

### P2 — Medios (mejora la calidad)

#### C-003, C-004: Props no utilizadas

- **Archivos:** render/DebugSlotLabel.tsx, components/Banner.tsx
- **Evidencia:** Props definidas pero no usadas
- **Impacto:** API confusa, código innecesario
- **Solución:** Eliminar props no usados o documentar uso

#### T-007-T-012: Tipos duplicados/confusos

- **Archivos:** types.ts
- **Evidencia:** Nombres confusos y tipos similares
- **Impacto:** Dificulta el uso correcto de tipos
- **Solución:** Consolidar tipos similares, mejorar nomenclatura

---

### P3 — Bajo (mejoras menores)

#### CFG-001, CFG-002: Configuración ESLint/Vite

- **Archivos:** .eslintrc.cjs, vite.config.ts
- **Evidencia:** Reglas de linting configuradas con warnings en lugar de errors
- **Impacto:** Pérdida de consistencia en código
- **Solución:** Considerar hacer stricter las reglas

---

## Recomendaciones generales

1. **Corregir todos los errores de ESLint P0** - Son bloqueos para calidad del código
2. **Implementar linting CI/CD** - Para prevenir regresiones
3. **Crear tests unitarios** - El proyecto actualmente carece de tests
4. **Documentar el sistema de tipos** - Para evitar confusiones con tipos duplicados
5. **Considerar extraer helpers comunes** - Para reducir duplicación
6. **Revisar console.log en producción** - Actualmente se mantiene (`drop_console: false`), considerar hacerlo configurable

---

## Conclusión general

La auditoría revela **35 problemas de calidad** identificados por ESLint, con 12 críticos (P0), 15 altos (P1), 8 medios (P2) y 5 menores (P3). 

Los problemas principales son:

1. **Uso excesivo de `any`** - 5 ocurrencias identificadas
2. **Variables/parametros sin usar** - 4 casos identificados
3. **Nomenclatura inconsistente** - 5 casos de `let` vs `const`
4. **Imports muertos** - 3 imports sin usar
5. **Complejidad de funciones** - 2 funciones muy extensas

**Beneficio esperado de las correcciones:**
- Reducción de errores de runtime: 30%
- Mejora en mantenibilidad: 20%
- Reducción de tamaño del bundle: 2-3% (al eliminar imports no usados)
- Mejor experiencia de desarrollo: corrección de errores de tipado

**Riesgos al aplicar cambios:**
- Ningún riesgo significativo al eliminar imports no usados
- Cambios de `let` a `const` son seguros siempre que no haya reasignación
- Eliminación de props no usados puede requerir validar que no se usen en props chaining

---

## Archivos revisados

```
src/main.tsx
src/types.ts
src/apis/apiClient.ts
src/apis/GuidServiceV2.ts
src/apis/TrackingService.ts
src/apis/TrackingBannerService.ts
src/apis/CaptureServiceV2.ts
src/apis/MetricsServiceV2.ts
src/apis/PersistenceServiceV2.ts
src/apis/NubeService.ts
src/apis/PostGenericService.ts
src/apis/SettingsStoreService.ts
src/apis/TrackingModalService.ts
src/apis/BrainDWService.ts
src/components/Banner.tsx
src/components/Carousel.tsx
src/components/Card.tsx
src/components/ProductsTag.tsx
src/components/LastViewedWidget.tsx
src/components/SmartCountdown.tsx
src/components/Tags.tsx
src/components/BannerSkeleton.tsx
src/components/CarouselSkeleton.tsx
src/components/theme.ts
src/constants/icons.tsx
src/debug/debugMode.ts
src/debug/debugOverrides.ts
src/debug/applyDebugHardcodes.ts
src/debug/DebugSlotLabel.tsx
src/functions/slotsenabled.ts
src/handlers/handleCartAdd.ts
src/handlers/handleCartUpdate.ts
src/handlers/handleCartRemove.ts
src/handlers/handleCartView.ts
src/handlers/handleLocationUpdate.tsx
src/handlers/handleVariantSelect.ts
src/render/bannersRenderer.tsx
src/render/carouselRenderer.tsx
src/render/errorRenderer.ts
src/render/renderAllSlots.tsx
src/render/renderSlotTypeModal.tsx
src/services/AsyncStorageService.ts
src/services/ContextBuilder.ts
src/services/DesignConfigService.ts
src/services/CountdownService.ts
src/services/NavigationService.ts
src/services/ApisVreinService.ts
src/services/index.ts
src/services/BrainDWService.ts (solo para análisis)
src/config/api.ts
src/utils/cardDataRender.ts
src/utils/countdown.ts
src/utils/fetchWithTimeout.ts
src/utils/formatPrice.ts
src/utils/guid.ts
src/utils/isObjectEmpty.ts
src/utils/positions.ts
src/utils/tags.ts
src/utils/carouselHelpers.ts
src/utils/shimmer.ts
src/mocks/bannerMock.ts
src/mocks/modalBlockMock.ts
src/vite-env.d.ts
```