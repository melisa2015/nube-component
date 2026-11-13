# Auditoría 10 — Testing, calidad y confiabilidad (Testing & Reliability Audit)

**Fecha:** 2026-11-10  
**Paquete:** `nube-sdk-carousel`  
**Tecnología:** React 18 + TypeScript 5 + NubeSDK  
**Entorno:** Web Worker (sin acceso a DOM)

---

## Alcance y metodología

Esta auditoría analiza las estrategias de testing, validación, control de calidad y confiabilidad del proyecto NubeSDK Carousel. El objetivo es determinar qué tan preparado está el proyecto para detectar errores, prevenir regresiones, validar funcionalidades y garantizar que los cambios futuros no alteren el comportamiento esperado del widget.

### Metodología

- Análisis estático de la infraestructura de testing
- Revisión de package.json y scripts disponibles
- Inspección de configuraciones de Vite, TypeScript y ESLint
- Análisis de estructura de carpetas y archivos de prueba
- Evaluación de funcionalidades críticas basadas en auditorías anteriores
- Identificación de áreas que necesitan cobertura de pruebas
- Determinación de herramientas de testing compatibles con Web Worker

### Límites

- Esta auditoría es exclusivamente de inspección
- No se modifica código, scripts, package.json ni configuraciones
- No se instalan dependencias ni se crean pruebas

---

## Estado actual de infraestructura de testing

### 1.1 Paquetes de testing instalados

**NO EXISTE INFRAESTRUCTURA DE TESTING**

| Dependencia | Estado | Comentario |
|-------------|--------|------------|
| Vitest | ❌ No instalado | Herramienta de testing recomendada para Vite |
| Jest | ❌ No instalado | Alternativa de testing popular |
| Testing Library | ❌ No instalado | Para pruebas de componentes React |
| React Test Renderer | ❌ No instalado | Para pruebas de renderizado React |
| @testing-library/react | ❌ No instalado | Para pruebas de componentes |

### 1.2 Scripts de testing disponibles

**NO EXISTEN SCRIPTS DE TESTING**

```json
"scripts": {
  "setup": "node scripts/setup-dev.js",
  "setup:full": "node scripts/auto-setup.js",
  "dev": "vite",
  "build": "vite build",
  "build:custom": "node scripts/build.js",
  "preview": "vite preview",
  "lint": "eslint src --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
  "test:params": "echo 'Test URL: http://localhost:8080/main.min.js?store_id=123&hash=pruebaio_produccion_hbywz&branchOffice=1'",
  "copy-all": "xcopy /y /s /e dist\\* public\\"
}
```

**Hallazgo T-001:** El único script relacionado con testing es `test:params` que solo muestra una URL de ejemplo, no ejecuta pruebas.

### 1.3 Archivos de prueba existentes

**NO EXISTEN ARCHIVOS DE PRUEBA**

- `tests/` no existe en el proyecto
- No hay archivos `*.test.ts`, `*.test.tsx`, `*.spec.ts`, `*.spec.tsx`
- No hay directorio de pruebas para unit, integration o e2e

### 1.4 Configuración de testing

**NO EXISTE CONFIGURACIÓN DE TESTING**

- No hay archivo `vite.config.ts` con plugin de testing
- No hay `vitest.config.ts`
- No hay configuración de Jest
- No hay setup files para testing

---

## Herramientas no disponibles pero necesarias

### 2.1 Para Web Worker - Consideraciones únicas

**Restricciones del entorno Web Worker:**

| Restricción | Implicancia para testing |
|-------------|--------------------------|
| No DOM API | No se pueden usar DOM testing tools tradicionales |
| No window/document | No hay jsdom disponible |
| No React hooks | Componentes son fonctionales puras |
| Sólo nube.render() | Renderizado vía SDK, no React-DOM |

**Herramientas compatibles con Web Worker:**

| Herramienta | Compatibilidad | Comentario |
|-------------|----------------|------------|
| Vitest | ✅ Alta | Soporta ESM, mock de módulos |
| Jest | ✅ Media | Requiere configuración especial para Worker |
| Testing Library (React) | ⚠️ Limitada | Necesita adaptación para Worker |
| Puppeteer/Playwright | ✅ Alta | Para e2e en entorno real |

---

## 2. Estrategia de testing recomendada

### 2.1 Tipos de pruebas aplicables al entorno NubeSDK

| Tipo de prueba | Aplicable | Comentario |
|----------------|-----------|------------|
| Unit testing | ✅ SÍ | Funciones puras, utils, servicios |
| Integration testing | ✅ SÍ | Handlers, services con mock de SDK |
| Component testing | ⚠️ PARCIAL | Solo componentes puros, sin hooks |
| Contract testing | ✅ SÍ | API services, tipos de retorno |
| Regression testing | ✅ SÍ | Matriz de flujos críticos |
| End-to-end testing | ✅ SÍ | Solo con Playwright en tiendas reales |
| Smoke testing | ✅ SÍ | Build verification, debug mode |
| Build testing | ✅ SÍ | Vite build output verification |

### 2.2 Estrategia de testing para Web Worker

**Enfoque recomendado:**

1. **Unit Testing** - Para funciones puras y utils
2. **Service Layer Testing** - Con mocks del SDK
3. **Handler Testing** - Con estado mockeado
4. **E2E Testing** - En entorno real de TiendaNube

**No recomendado:**
- Testing con jsdom (DOM no existe)
- Testing de hooks (no se usan)
- Testing con React Testing Library en el sentido tradicional

---

## 3. Testing de funcionalidades críticas

Basado en Auditoría 4, las siguientes funcionalidades requieren pruebas:

### 3.1 Matriz de pruebas de funcionalidades críticas

| Funcionalidad | Tipo de prueba recomendado | Prioridad | Dependencia externa | Observaciones |
|---------------|---------------------------|-----------|---------------------|---------------|
| Renderizado de carruseles | Unit + Integration | P0 | NubeSDK, BrainDW API | Mock de nube.render, nube.getState |
| Renderizado de banners | Unit + Integration | P0 | NubeSDK, BrainDW API | Mock de Banner component |
| Renderizado de tarjetas (Card) | Unit | P1 | NubeSDK JSX | Props validation, estilos |
| Recomendaciones de productos | Integration | P0 | BrainDW API, TiendaNube API | Mock de fetchSliderByStrategy |
| LastViewedWidget | Unit + Integration | P1 | AsyncStorageService | Mock de scroll, persistencia |
| Etiquetas comerciales | Unit | P2 | DesignConfigService | Positionamiento, colores |
| SmartCountdown | Unit | P2 | CountdownService | Tiempos, textos |
| Configuración dinámica | Integration | P1 | SettingsStoreService | Mock de diseño |
| Navegación | Integration | P0 | Handlers | Mock de location:updated |
| Eventos del carrito | Integration | P0 | Handlers | Mock de eventPayload |
| Selección de variantes | Unit | P1 | handleVariantSelect | Mock de payload |
| Cambios de ubicación | Integration | P0 | handleLocationUpdate | Estado transitions |
| Tracking | Integration | P0 | Capture/Metrics/Persistence | Mock de apis |
| Persistencia | Unit | P1 | AsyncStorageService | Mock de asyncLocalStorage |
| Debug mode | Unit | P1 | debug mode | Parámetros query |

---

## 4. Testing de servicios y APIs

### 4.1 Servicios API críticos

| Servicio | Líneas | Complejidad | Pruebas necesarias |
|----------|--------|-------------|---------------------|
| apiClient.ts | 80 | Media | Request/response, timeout, errors |
| fetchWithTimeout.ts | 20 | Baja | Timeout, abort, retries (si existen) |
| TrackingService.ts | 33 | Baja | fetchSliderByStrategy success/error |
| TrackingBannerService.ts | ~50 | Baja | fetchBannerByStrategy success/error |
| CaptureServiceV2.ts | 83 | Media | sendCapture, event types |
| MetricsServiceV2.ts | 242 | Alta | cartAdd/cartChange/cartRemove/click metrics |
| PersistenceServiceV2.ts | 277 | Alta | cart init/add/remove/view persistence |
| NubeService.ts | ~50 | Baja | fetchProductById success/error |
| GuidServiceV2.ts | 17 | Baja | getGuidv2 success/error/null |
| SettingsStoreService.ts | ~50 | Media | fetchSettings success/error |

### 4.2 Escenarios de prueba necesarios

**Para cada servicio API:**

1. ✅ Respuestas correctas (status 200)
2. ⚠️ Respuestas vacías
3. ❌ Errores HTTP (4xx, 5xx)
4. ⏱️ Timeouts
5. 📦 Respuestas malformadas
6. 📭 Datos incompletos
7. 🌐 Errores de red
8. 🔁 Reintentos (si existen)
9. 🔄 Transformación de datos
10. 💥 Manejo de excepciones

### 4.3 Hallazgo crítico: BrainDWService.ts sin usar

**F-001:** El archivo `src/services/BrainDWService.ts` contiene código muerto - no es llamado por ningún otro archivo. La clase implementa `fetchCarouselConfigs()`, `trackEvent()`, `getGuid()`, `getSessionId()` pero estas funciones no son utilizadas en el flujo principal.

**Impacto:** Código no testeado, posiblemente obsoleto.

---

## 5. Testing de handlers y eventos NubeSDK

### 5.1 Handlers identificados

| Handler | Líneas | Tipo de evento | Pruebas necesarias |
|---------|--------|----------------|---------------------|
| handleCartAdd.ts | 89 | cart:add:success | Integration |
| handleCartUpdate.ts | ~100 | cart:update | Integration |
| handleCartRemove.ts | 35 | cart:remove:success | Integration |
| handleCartView.ts | ~20 | cart:view | Integration |
| handleLocationUpdate.tsx | 83 | location:updated | Integration |
| handleVariantSelect.ts | 21 | product:variant_selected | Unit + Integration |

### 5.2 Hallazgos críticos para testing

**F-002:** `handleCartRemove.ts:7` - Parámetro `storageService: any` sin usar

**F-003:** `handleVariantSelect.ts:11` - Cast `as any` para payload: `const sku = (payload as any)?.id;`

**F-004:** Falta de consistencia en firmas de handlers (algunos reciben `storageService`, otros no)

**F-005:** Todos los handlers envían email de clientes a terceros sin validación de consentimiento

---

## 6. Testing de componentes visuales

### 6.1 Componentes UI principales

| Componente | Líneas | Dependencias | Pruebas necesarias |
|------------|--------|--------------|---------------------|
| Carousel.tsx | 179 | Box, Image, Card, SmartCountdown | Render con props, variantes |
| Banner.tsx | 101 | Box, Image, SideScroll, SmartCountdown | Imagenes, countdown |
| Card.tsx | 195 | Box, Image, Link, Column, Text | Precios, tags, enlaces |
| SmartCountdown.tsx | ~60 | Text | Countdown, posiciones |
| Tags.tsx | ~30 | Componentes tag | Posiciones |
| LastViewedWidget.tsx | ~300 | Carousel | Scroll, paginación |
| CarouselSkeleton.tsx | ~90 | Skeleton | Estados de carga |
| BannerSkeleton.tsx | ~25 | Skeleton | Estados de carga |

### 6.2 Escenarios de prueba para componentes

**Para cada componente:**

1. ✅ Renderizado con props válidas
2. ⚠️ Props incompletas (valores por defecto)
3. 🧪 Datos extremos (nombres largos, precios null)
4. 🖼️ Productos sin imágenes
5. 💰 Precios faltantes
6. 🔀 Estados alternativos (sin datos)
7. 🎨 Configuraciones visuales dinámicas
8. 📱 Diferentes cantidades de productos (0, 1, muchos)

### 6.3 Hallazgo crítico: BannerSkeleton uses wrong variant

**F-006:** `src/render/renderAllSlots.tsx:85-92` - Skeleton de banner usa `variant="carousel"` en lugar de `variant="banner"`

---

## 7. Testing del entorno Web Worker

### 7.1 Restricciones del entorno

| Restricción | Impacto en testing | Solución |
|-------------|-------------------|----------|
| Sin DOM | No hay jsdom | Usar mock de NubeSDK |
| Sin window/document | APIs diferentes | Mock de getBrowserAPIs() |
| Sin React hooks | Componentes puros | Pruebas unitarias directas |
| nube.render() | No se puede observar | Mock de render function |
| asyncLocalStorage | Async API | Mock con datos de prueba |

### 7.2 Herramientas compatibles

**Recomendado para unit testing:**

```typescript
// Mock del SDK NubeSDK
const mockNube = {
  getState: vi.fn().mockReturnValue(initialState),
  render: vi.fn(),
  on: vi.fn(),
  clearSlot: vi.fn(),
  getBrowserAPIs: vi.fn().mockReturnValue({
    asyncLocalStorage: mockStorage,
    asyncSessionStorage: mockSessionStorage
  })
};
```

**Para integration/e2e:**

- Playwright con modo headed en tiendas de prueba
- Puppeteer con puppeteer-cluster para múltiples tiendas

---

## 8. Matriz de pruebas de regresión

Basado en Auditoría 4 y 5, las siguientes funcionalidades son críticas para regresión:

| Funcionalidad | Tipo de prueba | Prioridad | Frecuencia |
|---------------|----------------|-----------|------------|
| Carga inicial | E2E | P0 | Cada build |
| Obtención de configuraciones | Integration | P0 | Cada build |
| Renderizado de banners | E2E | P0 | Cada build |
| Renderizado de carruseles | E2E | P0 | Cada build |
| Presentación de productos | E2E | P0 | Cada build |
| Selección de variantes | E2E | P1 | Cada build |
| Eventos del carrito | E2E | P0 | Cada build |
| Tracking | Integration | P0 | Cada build |
| Navegación entre páginas | E2E | P0 | Cada build |
| Persistencia | Unit | P1 | Cada build |
| Modo debug | Unit | P1 | Cada build |

---

## 9. Calidad estática y validaciones automáticas

### 9.1 Herramientas disponibles

| Herramienta | Estado | Configuración |
|-------------|--------|---------------|
| ESLint | ✅ Configurado | max-warnings: 0, @typescript-eslint |
| TypeScript | ✅ Configurado | strict: true, noUnusedLocals, noUnusedParameters |
| Vite | ✅ Configurado | Build lib con ESM output |
| Terser | ✅ Configurado | Minificación con drop_console: false |

### 9.2 Scripts de validación

```json
"lint": "eslint src --ext ts,tsx --report-unused-disable-directives --max-warnings 0"
```

**No existe:**
- `npm run typecheck` (type checking separado)
- `npm run test` (unit tests)
- `npm run test:watch` (watch mode)
- `npm run test:coverage` (coverage report)

### 9.3 Hallazgo crítico: Widget solo funciona en modo debug

**F-007:** `src/main.tsx:77-80` - El widget retorna inmediatamente cuando `debug === false`

```typescript
if (!(await resolveDebugOverrides(initialState, storageService)).debug) {
  console.log(DEBUG_INACTIVE_LOG);
  return;  // ❌ WIDGET INOPERATIVO EN PRODUCCIÓN
}
```

**Impacto:** Sin pruebas de producción real, este bug crítico no será detectado.

---

## 10. Estado de integración continua

### 10.1 GitHub Actions / CI/CD

**NO EXISTE CONFIGURACIÓN DE CI/CD**

- No hay archivo `.github/workflows/ci.yml`
- No hay `azure-pipelines.yml`
- No hay `Jenkinsfile`
- No hay configuración de GitHub Actions

### 10.2 Controles que deberían ejecutarse

| Control | Estado | Comentario |
|---------|--------|------------|
| Lint | ✅ Disponible | `npm run lint` |
| Type checking | ⚠️ Implícito | `tsc` en build |
| Unit tests | ❌ No existe | Necesario crear |
| Build | ✅ Disponible | `npm run build` |
| Security scan | ❌ No existe | Necesario agregar |
| E2E tests | ❌ No existe | Necesario crear |

### 10.3 Comando de verificación actual

```bash
cd nube-sdk-carousel && npm run lint
```

---

## 11. Mocks, fixtures y datos de prueba

### 11.1 Estructura actual

| Archivo | Ubicación | Propósito |
|---------|-----------|-----------|
| bannerMock.ts | src/mocks/ | Fixtures de banners para QA |
| modalBlockMock.ts | src/mocks/ | Fixtures de modales |
| test.html | public/ | Página de prueba local |

### 11.2 Hallazgo crítico: Mocks solo para modo debug

**F-008:** Los mocks (`bannerMock.ts`, `modalBlockMock.ts`) solo se usan cuando `?vrein_mock=1` está activo. No representan un sistema de testing, solo debugging.

### 11.3 Oportunidades

- `bannerMock.ts` contiene datos realistas para pruebas
- `ISliderProduct`, `TrackingBanner`, `SmartCountdown` son fixtures completos
- No hay separación entre datos de producción y testing

---

## 12. Evaluación de confiabilidad y errores

### 12.1 Manejo de errores existente

| Archivo | Patrón | Evaluación |
|---------|--------|------------|
| apiClient.ts:47-49 | try/catch con throw | ✅ Bien implementado |
| TrackingService.ts:29-32 | catch con return default | ⚠️ Oculta errores |
| TrackingBannerService.ts | throw error | ✅ Correcto |
| carouselRenderer.tsx:165-169 | try/catch con console.error | ⚠️ No maneja visualmente |
| bannerRenderer.tsx:89-92 | try/catch con return [] | ⚠️ Fallos silenciosos |
| renderSlotTypeModal.tsx:184-188 | catch con console.error, return [] | ⚠️ Sin feedback visual |

### 12.2 Escenarios de error no cubiertos

1. ❌ Network failures persistentes (no se reintenta)
2. ❌ Invalid JSON responses (no se valida)
3. ❌ Race conditions en cache global
4. ❌ Storage failures (asyncLocalStorage no disponible)
5. ❌ Malformed event payloads
6. ❌ Missing required NubeSDK methods

### 12.3 Hallazgo crítico: Widget infuncional en producción

**F-009:** El widget NO funciona en producción real (Auditoría 4, P0-FUNC-001)

```typescript
// src/main.tsx:77-80
if (!(await resolveDebugOverrides(initialState, storageService)).debug) {
  return;  // Widget completamente inoperativo
}
```

---

## 13. Análisis de cobertura

### 13.1 Cobertura actual: **0%**

**No existe ningún archivo de prueba en el proyecto.**

### 13.2 Prioridades de cobertura por módulo

| Módulo | Líneas | Complejidad | Prioridad de cobertura |
|--------|--------|-------------|------------------------|
| main.tsx | 128 | Alta | P0 - Entry point crítico |
| renderAllSlots.tsx | 257 | Muy Alta | P0 - Flujo principal |
| carouselRenderer.tsx | 171 | Alta | P0 - Carruseles |
| bannerRenderer.tsx | 140 | Media | P0 - Banners |
| handleLocationUpdate.tsx | 83 | Alta | P0 - Eventos |
| handleCartAdd.ts | 89 | Media-Alta | P0 - Cart tracking |
| handleCartUpdate.ts | ~50 | Media | P1 - Cart tracking |
| AsyncStorageService.ts | 261 | Alta | P1 - Persistencia |
| ContextBuilder.ts | 255 | Alta | P1 - Estrategia |
| apiClient.ts | 80 | Media | P1 - HTTP client |
| MetricsServiceV2.ts | 242 | Alta | P1 - Tracking |
| PersistenceServiceV2.ts | 277 | Muy Alta | P1 - Persistencia |
| Card.tsx | 195 | Media-Alta | P2 - UI |
| Banner.tsx | 101 | Media | P1 - UI |
| utils/*.ts | ~50 files | Baja-Media | P2 - Helpers |

---

## Hallazgos clasificados por prioridad

### P0 — Críticos (deben ser abordados inmediatamente)

| ID | Archivo: línea | Descripción | Impacto |
|----|----------------|-------------|---------|
| **F-001** | src/services/BrainDWService.ts (todo) | Código muerto - no es llamado por ningún archivo | Tamaño bundle innecesario, confusión arquitectónica |
| **F-002** | src/handlers/handleCartRemove.ts:7 | Parámetro `storageService: any` sin usar | API inconsistente |
| **F-007** | src/main.tsx:77-80 | Widget NO funciona en producción | BUG CRÍTICO de negocio |
| **F-009** | src/main.tsx:77-80 | Código que retorna sin listeners en modo no-debug | Widget infuncional en producción |

### P1 — Altos (recomendado corregir)

| ID | Archivo: línea | Descripción | Impacto |
|----|----------------|-------------|---------|
| **F-003** | src/handlers/handleVariantSelect.ts:11 | Cast `as any` para payload | Type safety perdida |
| **F-004** | handlers/*.ts | Firmas inconsistentes | Dificulta patrones genéricos |
| **F-005** | handlers/*.ts | Email enviado sin validación de consentimiento | LGPD compliance |
| **F-006** | src/render/renderAllSlots.tsx:85-92 | Skeleton banner usa variant incorrecto | UX inconsistente |
| **F-008** | src/mocks/bannerMock.ts:40 | FontSizeMobile: 9px - tamaño muy pequeño | Legibilidad reducida |

### P2 — Medios (mejora la calidad)

| ID | Archivo: línea | Descripción | Impacto |
|----|----------------|-------------|---------|
| - | Package.json | Sin herramientas de testing | No hay cobertura |
| - | No se encontró | - | Imposible medir calidad |
| - | src/apis/*.ts | Manejo de errores inconsistente | Fallos silenciosos |

---

## Estrategia de testing recomendada

### Herramientas sugeridas

| Herramienta | Uso | Justificación |
|-------------|-----|---------------|
| **Vitest** | Unit + Integration | Ligero, compatible ESM, ideal para Vite |
| **Playwright** | E2E | Para testing en tiendas reales con Web Worker |
| **@vitest/coverage-v8** | Coverage | Integración nativa con Vitest |
| **MSW (Mock Service Worker)** | API mocks | Para mockear fetch en handlers/services |

### Configuración mínima necesaria

```json
// package.json - añadir scripts:
{
  "scripts": {
    "test": "vitest",
    "test:watch": "vitest watch",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test"
  },
  "devDependencies": {
    "vitest": "^1.0.0",
    "@vitest/coverage-v8": "^1.0.0",
    "playwright": "^1.0.0"
  }
}
```

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
  },
});
```

---

## Plan de implementación gradual

### Fase 1: Validaciones estáticas y pruebas unitarias esenciales (2-3 días)

1. ✅ Instalar Vitest y configuración mínima
2. ✅ Crear `src/test/setup.ts` con mocks del SDK NubeSDK
3. ✅ Escribir tests para `utils/fetchWithTimeout.ts`
4. ✅ Escribir tests para `utils/guid.ts`
5. ✅ Escribir tests para `utils/countdown.ts`
6. ✅ Escribir tests para `utils/isObjectEmpty.ts`
7. ✅ Escribir tests para `utils/formatPrice.ts`
8. ✅ Agregar script `test` y `test:coverage`

### Fase 2: Pruebas de servicios y handlers (3-4 días)

1. ✅ Crear mocks para AsyncStorageService
2. ✅ Tests para `AsyncStorageService.ts` (get/set/getItem etc.)
3. ✅ Tests para `ContextBuilder.ts` (buildContext, detectPageType)
4. ✅ Tests para `handlers/handleCartAdd.ts`
5. ✅ Tests para `handlers/handleCartUpdate.ts`
6. ✅ Tests para `handlers/handleCartRemove.ts`
7. ✅ Tests para `handlers/handleLocationUpdate.tsx`
8. ✅ Tests para `handlers/handleVariantSelect.ts`

### Fase 3: Pruebas de componentes e integración (4-5 días)

1. ✅ Crear mocks para NubeSDK UI components
2. ✅ Tests unitarios para `Card.tsx` (props, render)
3. ✅ Tests unitarios para `Banner.tsx` (imágenes, countdown)
4. ✅ Tests unitarios para `Carousel.tsx` (items, gap)
5. ✅ Tests para `SmartCountdown.tsx`
6. ✅ Tests de integración para `carouselRenderer.tsx`
7. ✅ Tests de integración para `bannerRenderer.tsx`
8. ✅ Tests para `renderAllSlots.tsx`

### Fase 4: Pruebas de regresión y automatización CI/CD (3-4 días)

1. ✅ Crear tests E2E con Playwright
2. ✅ Configurar GitHub Actions CI/CD
3. ✅ Agregar steps: lint, typecheck, test, build
4. ✅ Generar coverage report
5. ✅ Test matrix para múltiples estrategias (home, product, category, search)
6. ✅ Test de debug mode activado/desactivado

---

## Conclusión general

### Estado actual de testing

**El proyecto NubeSDK Carousel carece completamente de infraestructura de testing.** No existe:

- Ninguna herramienta de testing instalada
- Ningún archivo de prueba
- Ningún script de ejecución de pruebas
- Ninguna configuración de cobertura
- Ninguna integración continua con validaciones automáticas

### Riesgos identificados

1. **P0 - Widget infuncional en producción:** El hallazgo crítico de que el widget solo funciona con `?vrein_debug=1` no será detectado sin pruebas de integración/e2e.

2. **0% de cobertura:** Cualquier cambio futuro podría introducir regresiones sin ser detectado.

3. **Falta de validación automática:** Los builds y PRs no tienen validaciones automáticas de calidad.

4. **Código muerto no testeado:** `BrainDWService.ts` con 331 líneas no tiene pruebas ni es utilizado.

5. **Manejo de errores insuficiente:** Fallos de API se manejan con returns vacíos o console.log sin feedback visual.

### Recomendaciones prioritarias

1. **Inmediato (antes de cualquier release):** 
   - Instalar Vitest
   - Escribir tests para handlers críticos
   - Arreglar bug del modo debug (separar lógica de producción)

2. **Alta prioridad:**
   - Agregar E2E tests con Playwright
   - Configurar CI/CD con GitHub Actions
   - Eliminar código muerto (BrainDWService.ts)

3. **Media prioridad:**
   - Implementar pruebas de cobertura > 70% inicialmente
   - Agregar validaciones de LGPD para emails

### Beneficios esperados

| Métrica | Antes | Después (recomendado) |
|---------|-------|----------------------|
| Cobertura de código | 0% | 70-80% |
| Bugs críticos detectados | Manual | Automático |
| Tiempo de feedback | Largo | Inmediato (CI) |
| Confiabilidad del widget | Baja (debug only) | Alta (producción) |
| Regresiones detectadas | Muy alto riesgo | Muy bajo riesgo |

---

## Matriz de implementación

| Funcionalidad | Tipo de prueba recomendado | Prioridad | Dependencia externa | Observaciones |
|---------------|---------------------------|-----------|---------------------|---------------|
| fetchWithTimeout | Unit test | P2 | - | Función pura, fácil de testear |
| generateGuid | Unit test | P2 | - | Función pura |
| apiClient | Integration test | P1 | Mock fetch | Necesita mock global |
| AsyncStorageService | Integration test | P1 | Mock asyncLocalStorage | Mock del SDK |
| ContextBuilder | Integration test | P1 | Mock storage | Depende de storage |
| handleLocationUpdate | Integration test | P0 | Mock NubeSDK | FLOW PRINCIPAL |
| handleCartAdd | Integration test | P0 | Mock NubeSDK, api clients | Tracking crítico |
| handleCartUpdate | Integration test | P1 | Mock NubeSDK | Tracking |
| handleCartRemove | Integration test | P1 | Mock NubeSDK | Parámetro sin usar |
| handleVariantSelect | Unit + Integration | P1 | Mock NubeSDK | Cast any |
| renderAllSlots | Integration test | P0 | Mock NubeSDK | Cache global, skeletons |
| carouselRenderer | Integration test | P0 | Mock NubeSDK, APIs | Impression tracking |
| bannerRenderer | Integration test | P0 | Mock NubeSDK, APIs | Countdown, mocks |
| Card component | Unit test | P2 | NubeSDK JSX | Props, estilos |
| Banner component | Unit test | P1 | NubeSDK JSX | Imágenes, countdown |
| SmartCountdown | Unit test | P2 | NubeSDK | Countdown logic |

---

## Archivos a revisar específicamente

### Para testing unitario inmediato:

1. `src/utils/fetchWithTimeout.ts` - Líneas 1-20
2. `src/utils/guid.ts` - Líneas ~15
3. `src/utils/countdown.ts` - Líneas ~50
4. `src/utils/isObjectEmpty.ts` - Líneas 1-10
5. `src/handlers/handleCartRemove.ts` - Líneas 1-35 (corregir `any`)
6. `src/handlers/handleVariantSelect.ts` - Líneas 1-21 (corregir cast)
7. `src/config/api.ts` - Líneas 1-5

### Para integración/e2e:

1. `src/main.tsx` - CORREGIR BUG CRÍTICO
2. `src/render/renderAllSlots.tsx` - Líneas 29-257
3. `src/render/carouselRenderer.tsx` - Líneas 43-171
4. `src/render/bannerRenderer.tsx` - Líneas 23-140
5. `src/handlers/handleLocationUpdate.tsx` - Líneas 20-83

---

## Conclusión final

El proyecto NubeSDK Carousel tiene una **arquitectura sólida** con separación de responsabilidades clara, pero **carece completamente de una estrategia de testing**. La ausencia de pruebas es especialmente crítica debido al bug P0 identificado (widget solo funciona en modo debug), que pasaría desapercibido sin una suite de pruebas que incluya flujos de producción.

**La prioridad máxima debe ser:**
1. Corregir el bug de modo debug
2. Implementar infraestructura básica de testing (Vitest)
3. Escribir tests para los handlers críticos
4. Agregar CI/CD con validaciones automáticas

Sin estas acciones, el proyecto es altamente riesgoso para futuros cambios y no cumple con requisitos básicos de calidad para producción.

---

*Fin del informe de auditoría 10*