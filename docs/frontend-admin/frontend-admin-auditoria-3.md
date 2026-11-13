# Auditoría 3 – Stack tecnológico y ecosistema de dependencias (Technology Stack & Dependencies Audit)

## Alcance y metodología
- Revisión de la documentación inicial (`docs/init-frontend-admin.md`), auditoría de calidad (`docs/frontend-admin-auditoria-1.md`) y auditoría de arquitectura (`docs/frontend-admin-auditoria-2.md`).
- Análisis estático del código fuente del paquete `frontend/` (directorios `src`, archivos TypeScript/JSX).
- Identificación de problemas de uso del stack, integración Nimbus, dependencias y posibles mejoras, sin modificar código ni archivos de configuración.

## Evaluación general del stack tecnológico
| Categoría | Tecnologías instaladas | Cumplimiento de convenciones |
|-----------|-----------------------|------------------------------|
| **Framework** | React 18.2.0 | Usa hooks, componentes funcionales, alias `@/` → `src/` (Vite). Cumple con buenas prácticas. |
| **Bundler / Build** | Vite 4.4.5 | Configuración correcta, salida ESM para Web Worker. |
| **Lenguaje** | TypeScript 5.0.2 (ES2020) | Estricto (`strict` mode), tipado correcto. |
| **UI Componentes** | @nimbus-ds/components, patterns, styles, tokens, icons | Uso mayoritario de componentes oficiales; se respeta el design system. |
| **Enrutamiento** | react-router-dom 6.15.0 | Rutas definidas en `Router.tsx`; actualmente solo `/` → `Slider`. Limitado, pero funcional. |
| **HTTP Client** | axios 1.4.0 | Interceptor agrega token; uso adecuado. |
| **i18n** | i18next 23.4.5, i18next-browser-languagedetector 7.1.0 | Implementación correcta, detector de idioma activo. |
| **Estado global** | React Context (DarkModeContext), custom `useFetch` hook | Context usado sólo para modo oscuro (sin consumo real). |
| **Testing** | No test files found | Ausencia de pruebas en este paquete. |
| **Calidad** | ESLint 8.45.0, reglas `max-warnings 0`, TypeScript strict | Cumple con estándares de calidad. |

En general, el stack está alineado con las recomendaciones de React 18 y @nimbus-ds, pero presenta algunos cuellos de botella de arquitectura y uso de dependencias.

## Integración con Nimbus de Tiendanube
- **Componentes oficiales**: Se utilizan componentes como `Layout`, `Page`, `Card`, `Input`, `Button`, `Spinner`, `Alert` de `@nimbus-ds/components`. Uso correcto de props y variantes.
- **Hooks y utilidades**: No se aprovechan hooks específicos de Nimbus (`useTheme`, `useColorMode`) que podrían simplificar la gestión de temas; se recurre a un `DarkModeContext` propio que no se consume.
- **Estilos y tokens**: Se emplean los tokens y estilos de `@nimbus-ds/styles` y `@nimbus-ds/tokens` para la mayoría de los estilos, manteniendo consistencia visual.
- **Web Worker (nube-sdk-carousel)**: El proyecto genera `dist/main.min.js` en formato ESM, requisito de Nimbus; sin embargo, el código del worker no está incluido en este paquete, por lo que la integración se maneja fuera del alcance de la auditoría.
- **Compatibilidad**: La versión de Nimbus instalada (`5.59.0` para components, `9.65.0` para styles) es compatible con React 18.2 según la documentación oficial.

## Análisis de dependencias y paquetes
| Tipo | Paquetes | Comentario |
|------|----------|------------|
| **Directas** | `@nimbus-ds/components`, `@nimbus-ds/icons`, `@nimbus-ds/patterns`, `@nimbus-ds/styles`, `@nimbus-ds/tokens`, `@tanstack/react-virtual`, `@tiendanube/nexo`, `axios`, `i18next`, `i18next-browser-languagedetector`, `react`, `react-dom`, `react-i18next`, `react-router-dom`, `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `@uiw/react-color`, `webfontloader`, `@types/*`, `typescript`, `vite`, `vite-plugin-node-polyfills`, `vite-plugin-svgr` | Todas son usadas; ninguna parece redundante. |
| **Transitivas** | mayor parte de las dependencias anteriores (p. ej., `react`, `react-dom` son transitivas para `@nimbus-ds/*`). | No se detectaron paquetes transitivos sin uso. |
| **Herramientas de desarrollo** | `eslint`, `@typescript-eslint/*`, `vite`, `vite-plugin-node-polyfills`, `vite-plugin-svgr` | Configuración actual es adecuada; falta Prettier pero ESLint cubre formateo. |
| **Posibles mejoras** | - `@tiendanube/nexo` versión `1.0.0-rc.7` (pre‑release) – verificar estabilidad.<br>- `@dnd-kit/*` versiones actuales; asegurar compatibilidad con React 18.<br>- Evaluar si `@tanstack/react-virtual` se usa realmente (solo importado pero sin uso evidente). | |

## Problemas detectados (clasificados por prioridad)

| Prioridad | Problema | Ubicación | Evidencia | Justificación | Solución recomendada | Riesgos / Impacto |
|-----------|----------|-----------|-----------|---------------|----------------------|-------------------|
| **P0** | **DarkModeProvider innecesario** | `frontend/src/app/DarkModeProvider/DarkModeProvider.tsx` (líneas 54‑56) | El contexto y proveedor nunca se consumen para cambiar temas; UI siempre usa `"base"` (doc auditoría 1 y 2). | Añade complejidad sin beneficio; rompe separación de responsabilidades. | Eliminar `DarkModeProvider`, `DarkModeContext` y sus imports. Verificar que ningún otro módulo importe `DarkModeContext` antes de eliminar. | Posible ruptura de componentes que importan directamente el contexto; riesgo bajo después de auditoría de imports. |
| **P1** | **Lógica duplicada en providers de datos** | `frontend/src/pages/Slider/dataprovider/*.ts` (ej. `SliderDataProvider.ts` líneas 81‑84, `ModalsDataProvider.ts`, `BannersDataProvider.ts`) | Cada provider implementa su propio `useEffect` para fetch, manejo de carga y error. | Duplicación dificulta mantenimiento y genera inconsistencias. | Extraer lógica común a un hook genérico `useDataProvider` o utilidades reutilizables. | Refactorización puede introducir bugs; requiere pruebas unitarias o de integración. |
| **P2** | **Inconsistencia en nomenclatura (typo)** | `frontend/src/pages/Slider/components/Extras/DesingGeneral.tsx` (línea 8) | Nombre `DesingGeneral` contiene falta de ortografía; exportación y imports usan ese nombre. | Afecta legibilidad y búsquedas. | Renombrar a `DesignGeneral`, actualizar exportación y todos los imports. | Riesgo bajo; solo cambia nombre de archivo y export. |
| **P2** | **Constantes exportadas de alcance limitado** | `frontend/src/pages/Slider/utils/strategysconfig.ts` (líneas 12‑82) | Constantes como `idCarouselOptions`, `slotCarouselOptions`, etc., exportadas pero solo usadas por `StrategyCarouselForm` y `StrategyBannerForm`. | Acoplamiento estrecho; riesgo de código muerto si los componentes se eliminan. | Mover constantes al archivo del componente que las usa o eliminarlas si no se reutilizan. | Cambios en rutas de importación pueden romper builds; validar ausencia de otros consumidores. |
| **P3** | **Falta de capa de servicios dedicada** | `frontend/src/app/Axios/Axios.ts` y `frontend/src/hooks/useFetch.ts` | Lógica HTTP mezclada con estado de UI; no existe servicio que encapsule endpoints. | Dificulta testing, mocking y evolución de APIs. | Crear servicios de API (p. ej., `SliderService`, `BannerService`) que envuelvan llamadas axios y permitan inyección de dependencias. | Necesita modificar muchos lugares donde se usa `useFetch`; riesgo moderado. |
| **P3** | **Router demasiado limitado** | `frontend/src/app/Router/Router.tsx` (líneas 1‑12) | Sólo ruta `/` → `Slider`; no hay rutas para otras secciones de la admin. | Aplicación monolítica; difícil escalar. | Organizar rutas por dominio (`/settings`, `/carousels`, `/banners`) y usar `lazy` import para cargar cada sección. | Cambios en navegación pueden afectar deep links y SEO; pruebas de navegación requeridas. |

## Oportunidades de aprovechamiento del ecosistema
- **Uso de componentes Nimbus**: Evaluar reemplazo de componentes UI personalizados por los componentes oficiales de `@nimbus-ds` (p. ej., `Form`, `Select`, `Checkbox`) para reducir código y mantener consistencia.
- **Hooks de Nimbus**: Aprovechar `useTheme`, `useColorMode` o `usePrefersColorScheme` si están disponibles en la versión 5.x para gestionar temas sin contexto propio.
- **Gestión de estado**: Si la complejidad crece, considerar un estado global externo (Zustand, Jotai) en lugar de múltiples Contexts.
- **Validación de formularios**: Integrar una librería de validación ligera (Yup, @hookform/resolvers) para evitar validación manual y mejorar UX.
- **Virtualización**: Si se manejan listas largas (p. ej., catálogos de productos), usar `@tanstack/react-virtual` para optimizar rendimiento.
- **Testing**: Añadir pruebas unitarias (Jest + React Testing Library) para los hooks y componentes críticos, cubriendo casos de error y carga.
- **Prettier**: Incorporar Prettier o configurar ESLint para formateo automático, reduciendo inconsistencias de estilo.

## Riesgos y posibles impactos de implementar las recomendaciones
- **Eliminación del DarkModeProvider**: Puede romper componentes que importan directamente `DarkModeContext`; requiere auditoría de imports y posible actualización a `useTheme` de Nimbus.
- **Refactorización de providers**: Cambios en la lógica de fetch pueden introducir regresiones; se recomienda cobertura de pruebas.
- **Renombrado de componentes**: Cambios de nombre pueden generar errores de compilación si no se actualizan todas las referencias; usar búsqueda global y reemplazo seguro.
- **Creación de capa de servicios**: Necesita modificar la arquitectura de los hooks y posiblemente actualizar la API de `useFetch`; riesgo moderado pero mejora mantenibilidad.
- **Reorganización del router**: Cambios en rutas pueden afectar la navegación profunda y la experiencia de usuario; pruebas de carga y navegación son esenciales.
- **Actualización de dependencias pre‑release**: Si se actualiza `@tiendanube/nexo` a una versión estable, puede haber cambios de ruptura en la API del Web Worker; evaluar antes de actualizar.

## Aspectos que requieren investigación adicional
1. Verificar si algún componente fuera del árbol de `Slider` importa `DarkModeContext`; de ser así, la eliminación completa del proveedor no es viable.
2. Evaluar la viabilidad de introducir una capa de servicios sin romper la arquitectura actual de `useFetch`.
3. Confirmar que la versión `1.0.0-rc.7` de `@tiendanube/nexo` es estable o si se debe esperar una versión estable antes de considerar actualizaciones.
4. Analizar el uso real de `@tanstack/react-virtual` y demás dependencias opcionales para determinar su necesidad.
5. Verificar la existencia de directrices oficiales de Nimbus DS respecto a la gestión de temas y si `DarkModeContext` está alineado o redundante.

## Conclusión general
El stack tecnológico del frontend admin está alineado con las mejores prácticas de React 18 y @nimbus-ds, sin embargo, presenta cuellos de botella de arquitectura (DarkModeProvider innecesario, providers de datos duplicados, router limitado) y algunas dependencias que, aunque están presentes, no se aprovechan al máximo (p. ej., hooks de tema, virtualización). La adopción de las mejoras sugeridas permitirá reducir la complejidad, mejorar la mantenibilidad y alinear mejor el proyecto con los patrones recomendados por los mantenedores de @nimbus-ds y React. No se requieren cambios estructurales drásticos; la mayoría de las recomendaciones son refactorizaciones locales que pueden implementarse de forma incremental.