# Informe de Auditoría Técnica — Frontend (Tiendanube Nimbus / TypeScript / React)

## A. Resumen ejecutivo

**Estado general:** El frontend es una SPA monolítica de administración para configurar carruseles y banners de recomendaciones (Vrein) dentro del panel de TiendaNube. Usa React 18.2, TypeScript 5, Vite 4, react-router-dom 6, i18next, axios, @tiendanube/nexo y @nimbus-ds (components, styles, tokens, icons, patterns en v5/v9/v1).

**Nivel de cumplimiento estimado:**
| Área | Estado | Prioridad |
|---|---|---|
| TypeScript | Parcial | Alta |
| React | Parcial | Alta |
| Nimbus | Parcial | Media |
| Arquitectura | Parcial | Media |
| Testing y validaciones | Deficiente | Alta |

**Principales fortalezas:**
- `tsconfig.json` con `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `isolatedModules`.
- El typecheck (`tsc --noEmit`) pasa limpio sin errores de compilación.
- Separación razonable de capas: páginas, componentes, data providers (hooks de datos), servicios (axios/nexo), tipado dedicado por dominio (`*.types.ts`).
- Uso consistente de Nimbus (`Page`, `Layout`, `Card`, `Tabs`, `Box`, `Select`, `Toggle`, `Alert`, `Spinner`, `ThemeProvider`, `ToastProvider`, `Sortable`, `DataList`).
- Mapa de rutas simple y `NexoSyncRoute` para sincronización con el iframe de TiendaNube.

**Principales riesgos:**
- Uso de `any` en 3 archivos (`DarkModeProvider`, `useFetch`, `products.types.ts`) que el linter ya rechaza como errores.
- `useEffect` con dependencias faltantes (`isConnect`, `onGetTotalProducts`, `onGetProducts`) — posibles bucles o renders obsoletos.
- `useFetch` no tipa la respuesta de forma segura (`as T`, `error: any`, `message.description ?? error.message` con `any` implícito).
- No existen tests (ni unitarios ni de integración) en `frontend/`.
- Estilos en `Slider.module.css` sobrescriben clases internas de Nimbus mediante selectores `:global(...)` y `[class^="nimbus-..."]`, rompiendo el encapsulamiento del diseño system.
- Acceso directo a `document` y `window` en componentes (`ColorSwatchPicker`, `DarkModeProvider`, `Responsive`, `useFontLoader`), lo cual es un riesgo si el código migrara a un Worker o SSR.
- Mejora de componentes Nimbus duplicados o sobreequipados (p. ej. `Responsive` reimplementa breakpoints con JS en lugar de usar queries/CSS de Nimbus).

**Conclusión:** El código es funcional y está bien organizado en carpetas, pero presenta deuda técnica concentrada en tipado débil (`any`), efectos mal declarados y ausencia total de tests. La calidad es mantenible a corto plazo si se atienden los errores de lint y los `any`, pero el riesgo de regresión en formularios y llamadas API es medio-alto sin cobertura de tests.

---

## B. Matriz de evaluación

| Área | Estado | Evidencia | Prioridad |
|---|---|---|---|
| TypeScript | Parcial | `strict: true` y `tsc --noEmit` limpio, pero `any` en `DarkModeProvider.tsx:16`, `useFetch.ts:18`, `products.types.ts:23,38`; aserciones `as T` y `as SizeUnitVrein` | Alta |
| React | Parcial | Componentes cohesionados y data providers, pero `useEffect` sin dependencias correctas (`App.tsx:36`, `HomeDataProvider.ts:15`, `ProductsDataProvider.ts:13`); uso directo de `document`/`window` | Alta |
| Nimbus | Parcial | Uso correcto de `Page`, `Layout`, `Tabs`, `Card`, `ThemeProvider`; pero sobrescritura `:global(...)` en `Slider.module.css` y `Responsive` reimplementa breakpoints | Media |
| Arquitectura | Parcial | Separación de capas (pages/components/providers/services), pero falta tipado compartido entre módulos y hay lógica de negocio dispersa en providers | Media |
| Testing y validaciones | Deficiente | Ausencia total de tests (`*.test.*`, `*.spec.*`, `__tests__`); no hay scripts de test en `package.json` | Alta |

---

## C. Hallazgos detallados

Ordenados por severidad y luego por categoría.

### Crítica

Ninguno detectado con evidencia de impacto en producción.

### Alta

**TS-001 — Uso de `any` en contexto de tipado de respuesta API**
- Ubicación: `frontend/src/hooks/useFetch/useFetch.ts:18` y `frontend/src/pages/Products/products.types.ts:23,38`
- Problema: `catch (error: any)` y campos `values: any[]`, `alt: any[]` anulan el chequeo estático en los puntos de entrada de datos y en el modelo de producto.
- Impacto: errores de tipado no detectados en tiempo de compilación; riesgo de accesos a propiedades inexistentes en respuestas del backend.
- Recomendación: reemplazar `any` por `unknown` en el `catch` y hacer un guard de tipo antes de acceder; definir tipos concretos para `alt` y `values` en `IVariant`/`IImage` (o `Record<string, unknown>` si la estructura es dinámica).

**TS-002 — Aserción `null as any` en contexto de React Context**
- Ubicación: `frontend/src/app/DarkModeProvider/DarkModeProvider.tsx:16`
- Problema: `createContext<IDarkModeContext>(null as any)` fuerza un tipo nulo con `any`, desactivando el chequeo para todos los consumidores del contexto.
- Impacto: `useDarkMode()` devuelve un contexto tipado como `any` si no se valida; posible `null` en runtime sin aviso de TS.
- Recomendación: usar `createContext<IDarkModeContext | undefined>(undefined)` y tipar el hook con un guard o valor por defecto seguro.

**REACT-001 — `useEffect` con dependencias faltantes (exhaustive-deps)**
- Ubicación: `frontend/src/app/App.tsx:15-36` (`isConnect`), `frontend/src/pages/Home/HomeDataProvider.ts:15` (`onGetTotalProducts`), `frontend/src/pages/Products/ProductsDataProvider.ts:13` (`onGetProducts`)
- Problema: los efectos dependen de funciones/estado declarados en el componente pero no los incluyen en el array de dependencias, ni usan `useCallback`.
- Impacto: React lanza advertencia en desarrollo; en runtime puede ejecutar efectos con valores obsoletos (stale closures) o disparar llamadas redundantes.
- Recomendación: envolver las funciones en `useCallback` con sus dependencias correctas o incluirlas en el array del `useEffect`.

**REACT-002 — Llamadas a `localStorage` y `window` sin comprobación de entorno**
- Ubicación: `frontend/src/app/DarkModeProvider/DarkModeProvider.tsx:38-42`, `frontend/src/hooks/useWindowWidth/useWindowWidth.ts:5-13`
- Problema: acceso directo a `localStorage`/`window.matchMedia`/`window.innerWidth` fuera de `useEffect` o sin comprobación `typeof window !== "undefined"`.
- Impacto: fallo en entornos sin DOM (SSR, pruebas, Workers). El linter no lo detecta porque `tsconfig` incluye `DOM`.
- Recomendación: encapsular el acceso a `window`/`localStorage` dentro de `useEffect` con comprobación de existencia, o usar un hook seguro que devuelva `null` en SSR.

**ARQ-001 — Ausencia total de pruebas automatizadas**
- Ubicación: `frontend/` (no existen `*.test.*`, `*.spec.*`, `__tests__`; `package.json` no tiene script `test`)
- Problema: no hay cobertura de unitario, integración ni E2E para componentes, hooks ni data providers.
- Impacto: cualquier cambio en `useFetch`, `HomeDataProvider` o `SliderDataProvider` viaja a producción sin red de seguridad; regresiones silenciosas en flujos de guardado de hash/estrategias.
- Recomendación: añadir Vitest/Jest + React Testing Library y cubrir al menos los data providers y el hook `useFetch`.

### Media

**TS-003 — Tipado débil en `useFetch` (`as T` y respuesta sin validación)**
- Ubicación: `frontend/src/hooks/useFetch/useFetch.ts:9-15,19-23`
- Problema: `axiosResponse?.data as T` hace una aserción no validada; el `catch` accede a `error.response?.data.message` sin tipar `error`.
- Impacto: si el backend devuelve una forma distinta, se propaga un tipo `T` ficticio y `message` puede ser `undefined`.
- Recomendación: definir `IApiError` con `message?: string` y `statusCode?: number`, usar un type guard, y devolver un tipo discriminado `{ ok: true; data: T } | { ok: false; error: IApiError }` en lugar de lanzar/rechazar con `any`.

**NIMBUS-001 — Sobrescritura de clases internas de Nimbus mediante CSS global**
- Ubicación: `frontend/src/pages/Slider/Slider.module.css` (líneas 57-111: `:global(#settingsTagsBDW)`, `:global(#disenocarrusel)`, `[class^="nimbus-..."]`)
- Problema: selectores `:global` y prefijos de clase de Nimbus (`nimbus-accordion_header__`, `nimbus-checkbox_container__`, `nimbus-select_container__`) acoplan el CSS a implementación interna del diseño system.
- Impacto: actualizar `@nimbus-ds/components` puede romper la apariencia si cambian los nombres de clase internos; rompe el encapsulamiento de tokens y variantes.
- Recomendación: usar props oficiales de Nimbus (`appearance`, `size`, `color`, `borderWidth`, `borderStyle`, `gap`, `padding`, `margin`) y evitar `:global` sobre clases internas; si es imprescindible, documentar el acoplo y versionarlo junto con Nimbus.

**NIMBUS-002 — Componente `Responsive` reimplementa breakpoints con JS en lugar de CSS/tokens**
- Ubicación: `frontend/src/components/Responsive/Responsive.tsx:14-28`
- Problema: lee `tokens.breakpoint.md.value`, parsea `"px"` y compara con `window.innerWidth` vía `useWindowWidth`.
- Impacto: duplica la lógica de breakpoints de Nimbus, sincronía manual con el diseño system y costo de render condicional.
- Recomendación: usar media queries CSS o el sistema de responsive props de Nimbus (si disponible en la versión instalada) en lugar de renderizar `mobileContent`/`desktopContent` por JS.

**REACT-003 — Renderizado de listas con `key={index}` en componentes de lista de slider/banners**
- Ubicación: `frontend/src/pages/Slider/components/Extras/StrategyCarouselForm.tsx:243` (`key={index}`), `StrategyBannerForm.tsx:243`
- Problema: `key={index}` en listas mutables (agregar/eliminar filas) puede causar reasignación incorrecta de estado en inputs `Select`.
- Impacto: pérdida de foco o valores desalineados al reordenar/eliminar filas.
- Recomendación: usar un identificador estable (p. ej. `banner_number`/`slider_number` o un UUID generado al crear la fila) como `key`.

**REACT-004 — Componente `FontRow` ejecuta efecto de carga de fuente durante el render**
- Ubicación: `frontend/src/pages/Slider/components/FontPicker/FontRow.tsx:10`
- Problema: `useFontLoader(props.font)` se invoca directamente en el cuerpo del componente (efecto secundario durante el render), violando las Rules of Hooks.
- Impacto: React puede advertir o comportarse de forma impredecible; cargas de fuente duplicadas o fuera de ciclo.
- Recomendación: mover `useFontLoader` al componente padre (`FontList`) dentro de un `useEffect` correcto, o usar `useMemo`/`useEffect` en `FontRow`.

### Baja

**TS-004 — Inconsistencia entre `IHomeDataProvider.totalProducts: string` y uso numérico**
- Ubicación: `frontend/src/pages/Home/home.types.ts:4` y `HomeDataProvider.ts:9,24`
- Problema: `totalProducts` se declara como `string` (`useState('0')`) pero se le asigna `${response.content.total}` (template de number) y se renderiza con `?? 0`.
- Impacto: confusión semántica; posible comparación accidental entre string y number.
- Recomendación: unificar en `number | null` o mantener `string` con intención documentada y conversión explícita.

**NIMBUS-003 — Import repetido de `@nimbus-ds/styles/dist/index.css` en múltiples componentes**
- Ubicación: `Slider.tsx:2`, `Banner.tsx:10`, `Carousel.tsx:2`, `Modal.tsx:9`, `StrategyBannerForm.tsx:15`, `StrategyCarouselForm.tsx:15`, `StrategyModalForm.tsx:12`
- Problema: la hoja de estilos de Nimbus se importa ya en `main.tsx:4`; volver a importarla en cada componente es redundante.
- Impacto: tamaño de bundle innecesario y posible orden de estilos no determinista.
- Recomendación: mantener la importación única en `main.tsx` y eliminar las duplicadas.

**REACT-005 — Mensajes de error en español mezclados con código en inglés y portugués**
- Ubicación: `HomeDataProvider.ts:31`, `ProductsDataProvider.ts:26,50`, etc. (textos en español/portugués); nombres de variables en inglés.
- Problema: no hay consistencia de idioma en strings de UI ni uso centralizado de `useTranslation` para todos los mensajes de error/toast.
- Impacto: difícil mantenimiento de i18n; textos hardcodeados escapan al detector de idioma.
- Recomendación: mover todos los strings visibles al usuario (incluidos toasts y alerts de error) a los archivos de locale de i18next.

**ARQ-002 — Lógica de negocio dispersa en `*DataProvider` sin separación de servicio**
- Ubicación: `frontend/src/pages/*/*DataProvider.ts`
- Problema: los providers mezclan estado local, llamadas a `useFetch` y manejo de toasts, sin una capa de servicio intermedia.
- Impacto: difícil de testear de forma aislada y de reutilizar fuera del componente.
- Recomendación: extraer llamadas API a un servicio tipado (p. ej. `sliderService`, `bannerService`) y que los providers solo orquesten estado.

---

## D. Patrones correctamente aplicados

1. **Tipado estricto de TypeScript habilitado** (`tsconfig.json:18` `strict: true`, `noUnusedLocals`, `noUnusedParameters`). El proyecto compila sin errores con `tsc --noEmit`, lo que demuestra que la mayoría del código respeta el sistema de tipos.
2. **Separación de capas con data providers** (`HomeDataProvider`, `ProductsDataProvider`, `SliderDataProvider`, `BannersDataProvider`, `ModalsDataProvider`). Aíslan el estado y el fetching del render, facilitando el uso de `children` como función (render props) y la reutilización.
3. **Uso de tipos dedicados por dominio** (`slider.types.ts`, `products.types.ts`, `home.types.ts`, `responsive.types.ts`) con interfaces y uniones discriminadas (`StrategyType`, `SliderStrategyType`, `ColorPickerVrein`, `TagPositionVrein`).
4. **Composición de Nimbus correcta**: `Page` + `Page.Header` + `Page.Body`, `Layout` + `Layout.Section`, `Card` + `Card.Header`/`Card.Body`/`Card.Footer`, `Tabs` + `Tabs.Item`, `ToastProvider`/`ErrorBoundary` de nexo en `App.tsx`.
5. **Manejo de estados de carga, éxito y error** en formularios de slider (`isLoadingHash`, `isSavingHash`, `hashSuccessMessage`, `hashErrorMessage`) con `Alert` y `Spinner` de Nimbus.
6. **Uso de `useCallback` y `useMemo`** en `DarkModeProvider` para establecer el valor del contexto y evitar recreaciones innecesarias.
7. **Aliado de rutas `@/*`** consistente entre `tsconfig.json` y `vite.config.ts`.
8. **Sincronización de ruta con el iframe de TiendaNube** mediante `NexoSyncRoute` y `syncPathname` / `ACTION_NAVIGATE_SYNC`, respetando el contrato del SDK.

---

## E. Patrones incorrectos o inconsistentes

| Patrón | Ubicación | Convención esperada | Motivo |
|---|---|---|---|
| `any` en contexto y `catch` | `DarkModeProvider.tsx:16`, `useFetch.ts:18` | `unknown` + type guard / tipo concreto | Evita el chequeo estático en puntos críticos. |
| `null as any` | `DarkModeProvider.tsx:16` | `createContext<T \| undefined>(undefined)` | El contexto puede ser `null` sin aviso. |
| `useEffect` sin dependencias correctas | `App.tsx:36`, `HomeDataProvider.ts:15`, `ProductsDataProvider.ts:13` | Incluir dependencias o `useCallback` | Renders con valores obsoletos. |
| `key={index}` en listas mutables | `StrategyCarouselForm.tsx:243`, `StrategyBannerForm.tsx:243` | ID estable | Reasignación de estado incorrecta en inputs. |
| Efecto durante render | `FontRow.tsx:10` | `useEffect` en padre | Viola Rules of Hooks. |
| `:global` sobre clases internas Nimbus | `Slider.module.css:57-111` | Props de estilo de Nimbus | Acoplo frágil a versiones del diseño system. |
| CSS de Nimbus reimportado | Varios componentes de Slider | Una sola importación en `main.tsx` | Redundancia de bundle. |
| Breakpoints en JS | `Responsive.tsx:14` | Media queries / props responsive de Nimbus | Duplicación de lógica de diseño. |

---

## F. Plan de mejora priorizado

### Prioridad inmediata (errores y riesgos importantes)

| Acción | Beneficio | Esfuerzo | Archivos |
|---|---|---|---|
| Eliminar `any` en `useFetch` y `products.types.ts`; usar `unknown` + type guards | Tipado seguro en respuestas API | Bajo | `src/hooks/useFetch/useFetch.ts`, `src/pages/Products/products.types.ts` |
| Reemplazar `null as any` en `DarkModeContext` por `undefined` con tipado seguro | Evitar `null` silencioso en contexto | Bajo | `src/app/DarkModeProvider/DarkModeProvider.tsx` |
| Corregir dependencias de `useEffect` (`isConnect`, `onGetTotalProducts`, `onGetProducts`) con `useCallback` | Prevenir stale closures y llamadas redundantes | Bajo | `src/app/App.tsx`, `src/pages/Home/HomeDataProvider.ts`, `src/pages/Products/ProductsDataProvider.ts` |
| Mover `useFontLoader` fuera del render de `FontRow` | Cumplir Rules of Hooks | Bajo | `src/pages/Slider/components/FontPicker/FontRow.tsx`, `FontList.tsx` |

### Mejoras de corto plazo (consistencia, tipado, Nimbus)

| Acción | Beneficio | Esfuerzo | Archivos |
|---|---|---|---|
| Unificar `totalProducts` como `number` en `Home` | Consistencia de tipos | Bajo | `src/pages/Home/home.types.ts`, `HomeDataProvider.ts` |
| Reemplazar `key={index}` por ID estable en listas de slider/banners | Evitar bugs de estado en listas | Bajo | `StrategyCarouselForm.tsx`, `StrategyBannerForm.tsx` |
| Consolidar import de `@nimbus-ds/styles` en `main.tsx` | Reducir bundle | Bajo | `main.tsx` + componentes Slider |
| Mover strings de UI/toasts a locales de i18next | Mantenibilidad de i18n | Medio | `src/pages/Home/HomeDataProvider.ts`, `ProductsDataProvider.ts`, `Slider.tsx` |
| Extraer capa de servicio tipada para llamadas API | Separación UI/datos | Medio | Nueva carpeta `src/services/`, `*DataProvider.ts` |

### Mejoras estructurales (refactorizaciones justificadas, tests, arquitectura)

| Acción | Beneficio | Esfuerzo | Archivos |
|---|---|---|---|
| Añadir Vitest + React Testing Library y tests para `useFetch`, data providers y formularios | Red de seguridad contra regresiones | Alto | `frontend/` (nuevos archivos de test) |
| Reemplazar `Responsive` por media queries o props responsive de Nimbus | Eliminar JS duplicado de breakpoints | Medio | `src/components/Responsive/` |
| Eliminar `:global` sobre clases internas de Nimbus en `Slider.module.css` | Acoplo estable al diseño system | Medio | `src/pages/Slider/Slider.module.css` |

---

## G. Validaciones ejecutadas

| Comando | Resultado | Observación |
|---|---|---|
| `npx tsc --noEmit` (frontend) | Éxito, sin errores de compilación | TypeScript estricto pasa limpio. |
| `npx eslint . --ext ts,tsx --max-warnings 0` | 4 errores, 3 advertencias | Errores: `no-explicit-any` en `DarkModeProvider.tsx:16`, `useFetch.ts:18`, `products.types.ts:23,38`. Advertencias: `react-hooks/exhaustive-deps` en `App.tsx:36`, `HomeDataProvider.ts:15`, `ProductsDataProvider.ts:13`. |
| Build (`npm run build` / `vite build`) | No ejecutado | Requeriría `tsc && vite build`; no se ejecutó por ser comando de build que genera artefactos en `dist/`. |
| Tests | No ejecutados | No existen tests ni script de test en `package.json`. |

---

## H. Limitaciones de la auditoría

- No se ejecutó el build de Vite ni se inspeccionó la salida en `dist/` para evitar generar artefactos y por restricción de no modificar el repositorio.
- No existen tests ni herramientas de testing configuradas en `frontend/`, por lo que no se pudo validar comportamiento en runtime ni cobertura.
- No se pudo consultar documentación oficial de Nimbus dentro del repositorio ni verificar versiones exactas de APIs de componentes contra docs remotas (restricción de no asumir APIs no verificadas); las observaciones sobre Nimbus se basan únicamente en los imports y usos observados en el código fuente.
- No se inspeccionó el paquete `@tiendanube/nexo` en `node_modules` para confirmar firmas de tipos de `connect`, `getSessionToken`, `syncPathname`, `suscribe`, `goTo`, `navigateHeader`, `navigateHeaderRemove`; se inferió del uso en el código.
- No se verificó comportamiento en Web Worker ni SSR (el frontend es una SPA de navegador; el acceso a `document`/`window` fue señalado como riesgo potencial, no como error comprobado en este contexto).
- No se compararon las traducciones de `es-ar.ts` y `pt-br.ts` para detectar claves faltantes; solo se observó que ambas existen y tienen estructura similar.
- No se ejecutó `prettier --check` ni se verificó formato de archivos.
