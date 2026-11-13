# Auditoría 3 — Stack tecnológico, dependencias y ecosistema NubeSDK

**Fecha:** 2026-11-10  
**Paquete:** `nube-sdk-carousel`  
**Tecnología:** React 18 + TypeScript 5 + NubeSDK  
**Entorno:** Web Worker (sin acceso a DOM)

---

## Alcance y Metodología

Esta auditoría analiza el stack tecnológico, las dependencias y el uso del ecosistema NubeSDK en el proyecto NubeSDK Carousel, complementando las auditorías previas (calidad de código y arquitectura).

La auditoría se basa en:
- Análisis de `package.json` y configuraciones (vite.config.ts, tsconfig.json, .eslintrc.cjs)
- Revisión de imports y uso de dependencias
- Comparación con documentación oficial de NubeSDK
- Verificación de compatibilidad con Web Worker
- Evaluación de patrones recomendados por TiendaNube

**Límites de la auditoría:** Solo análisis de lectura. No se realizarán modificaciones, actualizaciones ni cambios en el código.

---

## 1. Evaluación General del Stack Tecnológico

### Adecuación tecnológica para el propósito del widget

| Tecnología | Veredicto | Comentario |
|------------|-----------|------------|
| **React 18.2.0** | ADECUADO | Correctamente usado como funciones puras sin hooks, compatible con Web Worker |
| **TypeScript 5.0.2** | ADECUADO | Configuración estricta (`strict: true`), JSX configured para NubeSDK (`jsxImportSource: "@tiendanube/nube-sdk-jsx"`) |
| **Vite 4.4.5** | ADECUADO | Build configurado correctamente para ESM output |
| **@tiendanube/nube-sdk-types 0.100.0** | ADECUADO | Versiones correctas para las APIs utilizadas |
| **@tiendanube/nube-sdk-jsx 0.22.0** | ADECUADO | Usado para componentes JSX sin hooks |
| **@tiendanube/nube-sdk-ui 0.23.0** | ADECUADO | Usado para styled-components y tema |
| **styled-components 6.4.2** | ADECUADO | CSS-in-JS viable en Web Worker con NubeSDK UI |
| **Web Workers** | CORRECTO | Respeto estricto a restricciones (sin DOM, sin window, sin hooks) |

### Compatibilidad entre versiones

**Verificación de compatibilidad:**

1. **React + NubeSDK Types:** Compatibilidad confirmada. La versión 0.100.0 de nube-sdk-types incluye tipos para React 18.
2. **TypeScript JSX:** Configuración `jsxImportSource: "@tiendanube/nube-sdk-jsx"` es correcta para la versión 0.22.0 instalada.
3. **Vite + Plugin React:** La versión 4.0.3 del plugin React es compatible con Vite 4.4.5.
4. **ESM Output:** Configuración `formats: ["es"]` es correcta para NubeSDK.

---

## 2. Auditoría del Ecosistema oficial NubeSDK

### Paquetes y versiones instaladas

| Paquete | Versión | Uso identificado |
|---------|---------|------------------|
| `@tiendanube/nube-sdk-types` | 0.100.0 | Tipos de NubeSDK, NubeSDKState, NubeSDK, ProductDetails, UISlot, Customer, Cart, etc. |
| `@tiendanube/nube-sdk-jsx` | 0.22.0 | Componentes JSX: Box, Image, Fragment, SideScroll, Text, Column, Row, Link, Button, Icon, etc. |
| `@tiendanube/nube-sdk-ui` | 0.23.0 | styled, theme, box (función helper) |

### APIs del SDK utilizadas correctamente

**Verificado en código:**

1. **`nube.getState()`** - Usado en:
   - `src/main.tsx:68` - Obtención de estado inicial
   - `src/components/Carousel.tsx:109` - Acceso a device.screen.innerWidth
   - `src/components/Banner.tsx:71` - Acceso a device.screen.innerWidth
   - `src/render/carouselRenderer.tsx:120` - Acceso a location.url
   - `src/render/renderSlotTypeModal.tsx:197,380` - Acceso a device y location

2. **`nube.render()`** - Usado en:
   - `src/render/renderAllSlots.tsx:97,177` - Renderizado de slots
   - `src/render/carouselRenderer.tsx:151` - Renderizado de carrusel
   - `src/render/renderSlotTypeModal.tsx:219,364` - Renderizado de modal

3. **`nube.on()`** - Usado en:
   - `src/main.tsx:95-117` - Registro de eventos (solo en modo debug)

4. **`nube.clearSlot()`** - Usado en:
   - `src/render/renderAllSlots.tsx:42,205,254` - Limpieza de slots
   - `src/render/renderSlotTypeModal.tsx:272` - Cierre de modal

### Funcionalidades NO utilizadas del SDK

1. **`nube.asyncLocalStorage`** - NO usado directamente. El proyecto crea un wrapper propio `AsyncStorageService` que accede vía `nube.getBrowserAPIs().asyncLocalStorage`. El SDK ofrece `nube.asyncLocalStorage` como API directa desde versiones recientes.

2. **Componentes oficiales de nube-sdk-ui** - PARcialmente usados. El proyecto usa `Box`, `Image`, `SideScroll`, `Text`, `Column`, `Row`, `Link`, `Button`, `Icon` del JSX SDK, pero implementa estilos propios con styled-components en lugar de usar los componentes UI predefinidos (Carousel, Card, Banner, Tags, SmartCountdown del SDK).

### Oportunidades de aprovechamiento

**Hallazgo S-001: Uso manual de asyncLocalStorage vs API del SDK**

- **Implementación actual:** `src/services/AsyncStorageService.ts:38-44`
  ```typescript
  private async getStorage() {
    const apis = this.nube.getBrowserAPIs();
    if (!apis?.asyncLocalStorage) {
      throw new Error('asyncLocalStorage not available in this context');
    }
    return apis.asyncLocalStorage;
  }
  ```
- **Limitación:** Implementa wrapper propio en lugar de usar `nube.asyncLocalStorage` directamente.
- **API disponible:** Desde `@tiendanube/nube-sdk-types@0.100.0`, el SDK expone `nube.asyncLocalStorage` como propiedad directa.
- **Beneficio esperado:** Mayor simplicidad y alineación con la API oficial.
- **Consideraciones:** El wrapper actual proporciona funcionalidad adicional (getOrCreateGuid, updateLastSku, etc.) pero podría reusar la API base del SDK.

---

## 3. Auditoría de React y TypeScript

### Uso de React en Web Worker

**Verificado:** El proyecto respeta correctamente las restricciones:

1. **Sin React hooks:** ✅ No hay uso de useState, useEffect, useContext, etc.
2. **Componentes funcionales:** ✅ Todos los componentes son funciones puras sin lógica de efectos.
3. **JSX configurado:** ✅ `jsx: "react-jsx"` y `jsxImportSource: "@tiendanube/nube-sdk-jsx"` correctos.
4. **No acceso a DOM:** ✅ No hay referencias a document, window, localStorage.

### Configuración JavaScriptX

**Verificado en `tsconfig.json`:**
- `jsx: "react-jsx"` - ✅ Correcto para React 18
- `jsxImportSource: "@tiendanube/nube-sdk-jsx"` - ✅ Correcto para NubeSDK
- `lib: ["ES2020", "DOM", "DOM.Iterable"]` - ✅ Adecuado, aunque DOM lib incluye tipos no disponibles en Worker

**Recomendación S-002: Eliminar "DOM" de las libs de TypeScript**

- **Archivo:** `nube-sdk-carousel/tsconfig.json:5`
- **Situación actual:** `"lib": ["ES2020", "DOM", "DOM.Iterable"]`
- **Problema:** La librería "DOM" incluye tipos para `document`, `window`, etc. que no existen en Web Worker. Aunque `skipLibCheck: true` evita errores, esta configuración podría generar confusión.
- **Alternativa:** `"lib": ["ES2020", "DOM.Iterable"]` o mantener "DOM" con la advertencia de que no se usan APIs del DOM.

### Tipos oficiales y personalizados

**Hallazgo S-003: Uso de `any` en múltiples lugares**

| Archivo | Línea | Uso de `any` | Recomendación |
|---------|-------|--------------|---------------|
| `src/types.ts` | 22 | `categories?: any[]` | Definir tipo específico o usar `unknown[]` |
| `src/services/AsyncStorageService.ts` | 17 | `data: any` en events array | Definir interfaz `EventData` |
| `src/handlers/handleCartRemove.ts` | 7 | `storageService: any` | Usar tipo `AsyncStorageService` |
| `src/handlers/handleVariantSelect.ts` | 11 | `(payload as any)?.id` | Definir tipo `ProductEventPayload` |
| `src/utils/isObjectEmpty.ts` | 2 | `obj: Record<string, any>` | Usar `Record<string, unknown>` |
| `src/render/renderAllSlots.tsx` | 105, 185 | `as any` en children | Usar tipo correcto `NubeComponent[]` |

**Hallazgo S-004: Tipos duplicados y confusos**

| Archivo | Línea | Problema |
|---------|-------|----------|
| `src/types.ts` | 136-143 | `ISliderProductsResponsex` (sufijo confuso "x") |
| `src/types.ts` | 69-78, 219-234 | `CarouselConfig` vs `ICarouselConfig` - tipos similares |
| `src/services/ContextBuilder.ts` | 15 | `StrategyType` duplicado (también en types.ts) |

### Strict Mode de TypeScript

**Verificado en `tsconfig.json`:**
- `strict: true` - ✅ Activado
- `noUnusedLocals: true` - ✅ Activado
- `noUnusedParameters: true` - ✅ Activado
- `noFallthroughCasesInSwitch: true` - ✅ Activado

---

## 4. Auditoría de styled-components y Sistema de Estilos

### Uso de styled-components

**Verificado:** styled-components 6.4.2 es compatible con Web Worker cuando se usa con NubeSDK UI.

**Uso identificado:**
- `src/components/Banner.tsx:25-57` - Styled components para Banner
- `src/components/Carousel.tsx:24-98` - Styled components para Carousel, Container, Title, SideScrollCustom
- `src/components/Card.tsx:34-88` - Styled components para card elements
- `src/render/renderSlotTypeModal.tsx:32-68` - Styled components para Container y CloseButton

### Reutilización de estilos

**Hallazgo S-005: Duplicación de lógica de estilos**

- Los styled components definen estilos inline en lugar de usar tokens del tema de forma consistente.
- `theme.tsx` define tokens personalizados pero no se usan universalmente.

### Compatibilidad con NubeSDK render

**Verificado:**styled-components funciona correctamente con `nube.render()` porque el resultado es un componente React serializable.

---

## 5. Auditoría de Dependencias de Producción

| Dependencia | Versión | Uso | Reemplazable |
|-------------|---------|-----|--------------|
| `@tiendanube/nube-sdk-jsx` | 0.22.0 | Componentes JSX Base | NO - SDK oficial |
| `@tiendanube/nube-sdk-types` | 0.100.0 | Tipos del SDK | NO - SDK oficial |
| `@tiendanube/nube-sdk-ui` | 0.23.0 | Styled, theme, box | PARCIAL - Solo `styled` y `theme` usados |
| `react` | 18.2.0 | Framework base | NO - Requerido por SDK JSX |
| `react-dom` | 18.2.0 | DOM utilities (no usado en Worker) | POTENCIALMENTE ELIMINABLE - No se usan APIs DOM |
| `styled-components` | 6.4.2 | CSS-in-JS | SUSTITUBILABLE - Podría usar styled del SDK-ui |

### Análisis de react-dom

**Hallazgo S-006: react-dom potencialmente innecesario**

- **Ubicación:** `package.json:23`
- **Evidencia:** El widget corre en Web Worker sin acceso a DOM. No se usan APIs de react-dom explícitamente en el código.
- **Riesgo de eliminación:** `react-dom` es una dependencia de `react` y `react-dom` por defecto. Eliminarla causaría errores de build.
- **Recomendación:** Mantener como dependencia transitive, pero documentar que no es utilizado directamente.

### Duplicados o redundantes

- **No se identificaron dependencias duplicadas en package.json.**

---

## 6. Auditoría de Dependencias de Desarrollo

| Dependencia | Versión | Uso | Comentario |
|-------------|---------|-----|------------|
| `@types/node` | ^20.0.0 | Tipos Node.js | Necesario para tsconfig.node.json |
| `@types/react` | ^18.2.15 | Tipos React | Necesario |
| `@types/react-dom` | ^18.2.7 | Tipos React DOM | Potencialmente innecesario (ver S-006) |
| `@typescript-eslint/eslint-plugin` | ^6.0.0 | ESLint TS | Necesario |
| `@typescript-eslint/parser` | ^6.0.0 | Parser ESLint | Necesario |
| `@vitejs/plugin-react` | ^4.0.3 | Plugin Vite React | Necesario |
| `eslint` | ^8.45.0 | Linter | Necesario |
| `eslint-plugin-react-hooks` | ^4.6.0 | Reglas hooks | NO APLICABLE en Worker (sin hooks) |
| `eslint-plugin-react-refresh` | ^0.4.3 | Refresh plugin | NO NECESARIO para Web Worker |
| `terser` | ^5.46.0 | Minificación | Necesario |
| `typescript` | ^5.0.2 | Compilador | Necesario |
| `vite` | ^4.4.5 | Bundler | Necesario |

### Análisis de paquetes innecesarios

**Hallazgo S-007: ESLint plugins no aplicables al entorno Worker**

- **Archivo:** `package.json`
- **`eslint-plugin-react-hooks`**: El plugin se instala pero el proyecto no usa React hooks. La regla `react-hooks/rules-of-hooks` es redundante.
- **`eslint-plugin-react-refresh`**: El plugin se configura pero el proyecto corre en Web Worker sin Hot Module Replacement. La regla `react-refresh/only-export-components` es innecesaria.

---

## 7. Auditoría de Configuración de Vite y Build

### vite.config.ts analysis

**Verificado:**

```typescript
build: {
  lib: {
    entry: "src/main.tsx",        // ✅ Correcto
    name: "App",                   // ✅ Correcto
    fileName: () => "main.min.js", // ✅ Correcto
    formats: ["es"]                // ✅ Correcto (ESM requerido)
  },
  rollupOptions: {
    external: [],  // ✅ Sin externals, todo se bundlea
    output: {
      entryFileNames: "main.min.js", // ✅ Correcto
      format: "es",                   // ✅ Correcto
    }
  },
  target: "es2015",  // ✅ Compatible con navegadores
  minify: "terser",  // ✅ Correcto
}
```

### Requisitos de integración

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| Entry point `App(nube: NubeSDK)` | ✅ CUMPLIDO | `src/main.tsx:56` exporta `App` async function |
| Formato ESM | ✅ CUMPLIDO | `formats: ["es"]` |
| Archivo `main.min.js` | ✅ CUMPLIDO | `fileName: () => "main.min.js"` |
| Ubicación `dist/main.min.js` | ✅ CUMPLIDO | Default Vite output |
| Compatibilidad Web Worker | ✅ CUMPLIDO | No hay dependencias DOM |
| Puerto 8080 | ✅ CUMPLIDO | `server.port: 8080` |

**Hallazgo S-008: Configuración terser `drop_console: false`**

- **Archivo:** `vite.config.ts:26`
- **Situación:** `drop_console: false` mantiene logs en producción.
- **Impacto:** Útil para debugging, pero añade peso al bundle.
- **Recomendación:** Mantener como es (documentado como intencional).

---

## 8. Auditoría de TypeScript y ESLint

### tsconfig.json

**Verificado:**
- `target: "ES2020"` - ✅ Compatible con NubeSDK
- `module: "ESNext"` - ✅ Correcto para ESM
- `isolatedModules: true` - ✅ Correcto
- `jsx: "react-jsx"` - ✅ Correcto
- `jsxImportSource: "@tiendanube/nube-sdk-jsx"` - ✅ Correcto

**Hallazgo S-009: Lib "DOM" en entorno Worker**

- **Archivo:** `tsconfig.json:5`
- **Problema:** `"lib": ["ES2020", "DOM", "DOM.Iterable"]` incluye tipos DOM que no existen en Web Worker.
- **Riesgo:** Bajo (skipLibCheck lo mitiga), pero puede confundir.

### .eslintrc.cjs

**Verificado:**

```javascript
rules: {
  'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
  '@typescript-eslint/no-unused-vars': 'warn',
  'no-console': 'off',
}
```

**Hallazgo S-010: Reglas con warnings en lugar de errors**

- `react-refresh/only-export-components` es `warn`, pero el proyecto no usa React Refresh.
- `@typescript-eslint/no-unused-vars` es `warn`, pero `noUnusedLocals/Parameters` en tsconfig son `true`.

**Inconsistencia detectada:**
- ESLint: warnings para unused vars
- TypeScript: error para unused locals/parameters
- **Impacto:** Puede haber archivos que ESLint apruebe pero TypeScript rechace.

---

## 9. Oportunidades de Aprovechamiento de Funcionalidades del Ecosistema

### 9.1 APIs oficiales de NubeSDK disponibles

**Verificadas en nube-sdk-types@0.100.0:**

| API | Estado de uso | Comentario |
|-----|---------------|------------|
| `nube.asyncLocalStorage` | NO USADO directamente | S-003 recomienda su uso |
| `nube.asyncSessionStorage` | NO USADO directamente | Similar a asyncLocalStorage |
| `nube.render()` | ✅ USADO | Correctamente |
| `nube.getState()` | ✅ USADO | Correctamente |
| `nube.on()` | ✅ USADO (solo debug) | A-007 auditoría 2 identifica que no funciona en producción |
| `nube.clearSlot()` | ✅ USADO | Correctamente |
| `nube.getBrowserAPIs()` | USADO indirectamente | A través del wrapper AsyncStorageService |

### 9.2 Componentes oficiales disponibles pero no usados

**Componentes de nube-sdk-jsx:**
- `Box`, `Image`, `Fragment`, `SideScroll`, `Text`, `Column`, `Row`, `Link`, `Button`, `Icon` - **USADOS**

**Componentes de nube-sdk-ui:**
- `Carousel`, `Card`, `Banner`, `SmartCountdown`, `Tags` - **NO USADOS**

**Oportunidad S-011: Reutilizar componentes UI oficiales**

- **Implementación actual:** Los componentes `Carousel`, `Banner`, `Card`, `SmartCountdown`, `Tags` son implementaciones propias.
- **Componentes oficiales disponibles:** `@tiendanube/nube-sdk-ui` exporta estos componentes.
- **Verificación:** Necesario verificar funcionalidad exacta antes de recomendar migración.
- **Riesgo:** Personalizaciones propias podrían no estar cubiertas por componentes oficiales.

### 9.3 Servicios de almacenamiento

**Oportunidad S-012: Consolidar gestión de storage**

- `AsyncStorageService` es un wrapper funcional pero duplica funcionalidad parcial de `BrainDWService`.
- El SDK no expone una API de tracking unificada; el proyecto implementa su propia capa de persistencia.

---

## 10. Dependencias o Funcionalidades Innecesarias

### 10.1 react-dom

**Hallazgo S-006 (ya documentado):** Potencialmente innecesario para Web Worker, pero es transitivo de react.

### 10.2 eslint-plugin-react-hooks y react-refresh

**Hallazgo S-007 (ya documentado):** Plugins configurados pero no aplicables al entorno Web Worker.

### 10.3 Código comentado

**Hallazgo S-013: Código comentado en múltiples archivos**

| Archivo | Línea | Código comentado |
|---------|-------|------------------|
| `src/render/carouselRenderer.tsx` | 98-101 | Verificación `renderedSlots[slotName].has(sectionId)` |
| `src/handlers/handleCartUpdate.ts` | 2-3 | Imports comentados |

---

## 11. Problemas Detectados

### P0 — Críticos

#### S-001: No uso de API oficial de asyncLocalStorage del SDK

- **Tecnología:** @tiendanube/nube-sdk-types
- **Archivo:** `src/services/AsyncStorageService.ts:37-44`
- **Situación actual:** Usa `nube.getBrowserAPIs().asyncLocalStorage` en lugar de `nube.asyncLocalStorage` directo
- **Evidencia técnica:** Método `getStorage()` instala wrapper manual
- **Alternativa:** Usar `this.nube.asyncLocalStorage` directamente (disponible desde SDK 0.100.0)
- **Compatibilidad:** ✅ Compatible con versión instalada
- **Beneficio:** Simplificación, alineación con documentación oficial

#### S-003: Uso de `any` en 6 lugares críticos

- **Tecnología:** TypeScript
- **Archivos:** types.ts:22, AsyncStorageService.ts:17, handleCartRemove.ts:7, handleVariantSelect.ts:11, isObjectEmpty.ts:2, renderAllSlots.tsx:105,185
- **Situación actual:** Múltiples usos de `any` y casts `as any`
- **Evidencia técnica:** Linter: `@typescript-eslint/no-explicit-any`
- **Alternativa:** Definir tipos específicos (IBannerImage, EventData, ProductEventPayload, CardComponent[])
- **Compatibilidad:** N/A (mejora interna)
- **Beneficio:** Type safety, mejor autocompletado

#### S-008: Config terser drop_console

- **Tecnología:** Vite/Terser
- **Archivo:** `vite.config.ts:26`
- **Situación actual:** `drop_console: false` mantiene logs en producción
- **Evidencia:** Intencional para debugging según documentación
- **Alternativa:** Mantener o hacer configurable vía variable de entorno
- **Compatibilidad:** N/A
- **Beneficio:** Bundle más pequeño si se elimina console.log

---

### P1 — Altos

#### S-002: Lib "DOM" en tsconfig para entorno Worker

- **Tecnología:** TypeScript
- **Archivo:** `tsconfig.json:5`
- **Situación actual:** `"lib": ["ES2020", "DOM", "DOM.Iterable"]`
- **Evidencia:** DOM lib incluye tipos no disponibles en Worker
- **Alternativa:** `"lib": ["ES2020", "DOM.Iterable"]` o `"lib": ["ES2020"]`
- **Compatibilidad:** N/A
- **Beneficio:** Menos confusión, tipos más precisos

#### S-004: Tipos duplicados y confusos

- **Tecnología:** TypeScript
- **Archivo:** `src/types.ts`
- **Situación actual:** `StrategyType` definido en múltiples archivos; `ISliderProductsResponsex` con nombre confuso; `CarouselConfig` vs `ICarouselConfig`
- **Evidencia técnica:** Revisión de tipos
- **Alternativa:** Consolidar tipos, unificar nomenclatura
- **Compatibilidad:** N/A
- **Beneficio:** Mantenibilidad, claridad

#### S-005: Duplicación de lógica de estilos

- **Tecnología:** styled-components
- **Archivos:** múltiples componentes
- **Situación actual:** Estilos definidos inline sin aprovechar tokens del tema de forma consistente
- **Evidencia:** theme.tsx define tokens personalizados no usados universalmente
- **Alternativa:** Usar theme tokens más consistentemente
- **Compatibilidad:** N/A
- **Beneficio:** Consistencia visual, mantenimiento

#### S-007: ESLint plugins no aplicables

- **Tecnología:** ESLint
- **Archivo:** `package.json`, `.eslintrc.cjs`
- **Situación actual:** `eslint-plugin-react-hooks` y `eslint-plugin-react-refresh` instalados pero no aplicables al Worker
- **Evidencia:** Plugin configurado pero hooks/refresh no se usan
- **Alternativa:** Eliminar plugins o documentar su inaplicabilidad
- **Compatibilidad:** N/A
- **Beneficio:** Dependencias de desarrollo más limpias

#### S-009: Inconsistencia reglas ESLint vs TypeScript

- **Tecnología:** ESLint/TypeScript
- **Archivo:** `.eslintrc.cjs`, `tsconfig.json`
- **Situación actual:** ESLint usa warnings, TypeScript usa errors para el mismo concepto
- **Evidencia:** `noUnusedVars: 'warn'` vs `noUnusedLocals: true`
- **Alternativa:** Alinear configuraciones
- **Compatibilidad:** N/A
- **Beneficio:** Consistencia, evitar sorpresas

#### S-010: Listener SDK solo en modo debug

- **Tecnología:** NubeSDK
- **Archivo:** `src/main.tsx:77-80`
- **Situación actual:** Los listeners `nube.on()` solo se registran si `debug === true`
- **Evidencia código:** Comentario explícito: "El plugin solo opera para usuarios con modo debug activo"
- **Impacto:** El widget NO funciona en producción real según A-007 auditoría 2
- **Riesgo:** BUG CRÍTICO si se despliega sin debug activado

---

### P2 — Medios

#### S-006: react-dom innecesario (ya documentado en P0)

#### S-013: Código comentado

- **Archivos:** `src/render/carouselRenderer.tsx:98-101`, `src/handlers/handleCartUpdate.ts:2-3`
- **Problema:** Código comentado que genera ruido visual

---

### P3 — Bajos

#### S-014: Posibles duplicaciones de lógica

- **Archivo:** `src/services/ContextBuilder.ts:112-117, 149-152`
- **Problema:** Patrón similar de extracción de categorías repetido

---

## 12. Compatibilidad de Alternativas Propuestas

| Alternativa | Compatibilidad | Comentario |
|-------------|----------------|------------|
| Usar `nube.asyncLocalStorage` | ✅ 100% | Disponible en SDK 0.100.0 |
| Eliminar `any` types | ✅ 100% | Mejora interna, no rompe API |
| Ajustar lib de TypeScript | ✅ 100% | Solo afecta compilación |
| Consolidar tipos | ✅ 100% | Solo refactorización |
| Eliminar plugins ESLint | ✅ 100% | No afecta runtime |

---

## 13. Conclusiones Generales

### Estado del Stack Tecnológico

El stack tecnológico del proyecto NubeSDK Carousel es **adecuado y correctamente configurado** para su propósito: un widget que corre en Web Worker dentro de TiendaNube.

**Fortalezas:**
1. ✅ React 18.2.0 usado correctamente como funciones puras
2. ✅ TypeScript 5.0.2 con strict mode habilitado
3. ✅ Vite 4.4.5 configurado correctamente para ESM output
4. ✅ NubeSDK packages versionados correctamente
5. ✅ Respeto estricto a restricciones de Web Worker
6. ✅ Build output correcto: `dist/main.min.js` en formato ESM

**Áreas de mejora:**
1. **Crítica:** El widget no funciona en producción REAL (solo en modo debug)
2. **Importante:** Uso excesivo de `any` en 6 lugares
3. **Moderada:** Duplicación de tipos y funcionalidades
4. **Menor:** Plugins ESLint no aplicables al entorno

### Recomendaciones Priorizadas

1. **P0 - CRÍTICO:** Verificar y corregir que los listeners del SDK se registren fuera del modo debug para permitir producción real.
2. **P0 - CRÍTICO:** Reemplazar `any` por tipos específicos en los 6 lugares identificados.
3. **P1 - ALTO:** Usar `nube.asyncLocalStorage` directamente en lugar del wrapper manual.
4. **P1 - ALTO:** Consolidar tipos duplicados y mejorar nomenclatura.
5. **P1 - ALTO:** Alinear reglas de ESLint con TypeScript (warnings vs errors).

### Resumen de Hallazgos por Prioridad

| Prioridad | Cantidad | Descripción |
|-----------|----------|-------------|
| **P0** | 4 | Problemas críticos que afectan funcionalidad o type safety |
| **P1** | 6 | Problemas altos que mejorarían la calidad significativamente |
| **P2** | 1 | Problemas medios (código comentado, react-dom) |
| **P3** | 1 | Problemas menores (duplicación, refactor) |

**Total de hallazgos:** 12

---

## Anexo: Evidencias Técnicas

### Evidencia 1: Uso de any en types.ts

```typescript
// src/types.ts:22
categories?: any[];
```

### Evidencia 2: Uso de any en handler

```typescript
// src/handlers/handleCartRemove.ts:7
export async function handleCartRemove(
  state: NubeSDKState,
  storageService: any,  // <-- PROBLEM
  guid: string
)
```

### Evidencia 3: Uso de any en handler variant

```typescript
// src/handlers/handleVariantSelect.ts:11
const sku = (payload as any)?.id;  // <-- PROBLEM
```

### Evidencia 4: No uso de nube.asyncLocalStorage

```typescript
// src/services/AsyncStorageService.ts:37-44
private async getStorage() {
  const apis = this.nube.getBrowserAPIs();
  if (!apis?.asyncLocalStorage) {
    throw new Error('asyncLocalStorage not available in this context');
  }
  return apis.asyncLocalStorage;
}
// Debería usar: return this.nube.asyncLocalStorage;
```

### Evidencia 5: Listeners solo en debug mode

```typescript
// src/main.tsx:77-80
if (!(await resolveDebugOverrides(initialState, storageService)).debug) {
  console.log(DEBUG_INACTIVE_LOG);
  return;  // <-- Salida PREMATURA sin listeners
}
// Los listeners se registran POCO DESPUÉS de este return
```

### Evidencia 6: Config terser

```typescript
// vite.config.ts:24-26
terserOptions: {
  compress: {
    drop_console: false  // Mantener console para debugging
  },
}
```

---

*Fin del informe de auditoría 3*