# Auditoría 6 – Diseño de interfaz, experiencia de usuario y usabilidad (UI/UX & Usability Audit)

## Alcance y metodología
Se realizó una auditoría estática del código fuente del paquete `frontend/` (directorios `src`), revisando archivos TypeScript/JSX, documentación oficial (init‑frontend‑admin, auditorías 1‑5) y sin modificar código ni ejecutar builds que alteren el proyecto.

## Evaluación general de UI/UX
La interfaz sigue el design system @nimbus-ds, con componentes consistentes y uso adecuado de espacios en blanco. Sin embargo, existen redundancias (DarkModeProvider sin uso), lógica duplicada en providers, navegación monolítica y falta de pruebas, lo que afecta mantenibilidad, rendimiento y usabilidad.

## Análisis de jerarquía visual y organización de información
- Jerarquía entre títulos, subtítulos y contenido es clara en la mayoría de pantallas, pero la página Slider presenta una estructura muy plana y cargada, con varios componentes que gestionan estado y lógica en un solo bloque, dificultando la comprensión rápida.
- Uso de espacios en blanco y separación de secciones es aceptable; la falta de tarjetas o secciones visuales para agrupar información aumenta la carga cognitiva.
- Información redundante: la configuración del hash global se repite en varios campos sin agrupar, generando redundancia visual.

## Análisis de formularios y campos
- Orden lógico aceptable, pero validaciones son manuales y no usan una librería formal; los mensajes de error son estáticos y no reflejan códigos de error del backend.
- Campos obligatorios (hash) y opcionales están mezclados sin separación clara; la distribución en filas y columnas a veces obliga a desplazamientos verticales excesivos.
- Botones de acción están deshabilitados mientras se guarda, pero la prevención de envíos duplicados es limitada a flags de estado, sin lógica de re‑intento.

## Evaluación de navegación y arquitectura de información
- Navegación monolítica: solo la ruta “/” está disponible, lo que obliga a cargar toda la aplicación en una sola página y dificulta la navegación profunda.
- No existen breadcrumbs ni rutas auxiliares; la ubicación actual del usuario se indica solo mediante la barra de direcciones del router.
- Falta de lazy loading y code splitting; todo el código se incluye en el bundle inicial, aumentando tiempo de carga.

## Análisis de componentes visuales y consistencia con Nimbus
- Uso mayoritario de componentes oficiales de @nimbus-ds (Button, Input, Card, Modal, etc.) con consistencia en tamaños, espaciados y variantes.
- Inconsistencias: nombre del componente “DesingGeneral” (typo), exportaciones que no coinciden con nombres de archivo, y uso de constantes exportadas fuera del contexto de uso.
- No se aprovechan hooks de tema de Nimbus (`useTheme`, `useColorMode`) que podrían simplificar la gestión de modo oscuro.

## Problemas de usabilidad y carga cognitiva
- Pantalla cargada con demasiada información: la página Slider combina configuración de hash, carruseles, banners y modales en una única vista, obligando al usuario a decidir entre varias acciones simultáneas.
- Acciones secundarias (p. ej., botones de “Cancelar”) compiten con la acción principal “Guardar”.
- Procesos con pasos innecesarios: para guardar el hash se requiere rellenar campos, validar, y luego pulsar “Guardar”, sin posibilidad de guardar como borrador.
- Mensajes de validación poco claros: alertas estáticas sin contexto de causa del error.

## Evaluación de tablas y presentación de datos
- No se identificaron tablas tradicionales; la presentación de listas largas de carruseles podría beneficiarse de virtualización.
- Encabezados de columnas no siempre son descriptivos; la alineación y espaciado son inconsistentes entre componentes de lista.

## Análisis de feedback e interacciones
- Confirmaciones de operaciones exitosas se muestran mediante alertas verdes genéricas (“Guardado correctamente”) sin detalle de qué se guardó.
- Mensajes de error son estáticos y no indican la causa real ni códigos de error del backend.
- Estado de botones deshabilitados y spinners se perciben, pero la falta de indicadores de progreso detallados genera incertidumbre durante procesos prolongados.
- Prevención de acciones accidentales: el botón “Guardar” está deshabilitado cuando el hash está vacío, lo que evita envíos accidentales, pero no hay confirmación previa para operaciones críticas.

## Problemas detectados, clasificados por prioridad (P0‑P3)

| Identificador | Pantalla / Funcionalidad | Problema | Evidencia | Impacto | Prioridad | Propuesta de solución | Beneficio esperado | Riesgos / Consideraciones |
|---------------|--------------------------|----------|-----------|---------|-----------|-----------------------|--------------------|--------------------------|
| UI-001 | Todo el front‑end (App) | DarkModeProvider innecesario | Contexto creado pero nunca se usa para cambiar tema; UI siempre usa `"base"` (auditorías 1‑3). | Re‑renderizados superfluos, bundle innecesario, complejidad extra. | P0 | Eliminar `DarkModeProvider`, `DarkModeContext` y sus imports; reemplazar por tema base estático o `useTheme` de Nimbus si se requiere. | Reducción de bundle, menos renders, código más limpio. Riesgo: componentes que importan `DarkModeContext` dejarán de compilar; requerir auditoría de imports. |
| UI-002 | Página Slider y providers de datos | Lógica duplicada en providers (SliderDataProvider, BannersDataProvider, ModalsDataProvider) | Cada provider implementa su propio `useEffect` para fetch y gestión de estado (auditorías 1‑5). | Peticiones HTTP duplicadas, mayor consumo de CPU/memoria, código difícil de mantener. | P1 | Extraer lógica común a un hook genérico `useDataProvider` o utilidades reutilizables; eliminar código duplicado. | Mayor reutilización, pruebas más simples, menor probabilidad de bugs. Riesgo: refactorización puede introducir regresiones; necesita pruebas unitarias. |
| UI-003 | Componente `DesingGeneral` | Tipos de nomenclatura (typo) | Nombre del componente y exportación contiene “Desing” en vez de “Design”. | Confusión para desarrolladores, búsquedas inexactas. | P2 | Renombrar a `DesignGeneral`, actualizar exportación y todos los imports. | Claridad y consistencia en nombres. Riesgo bajo; solo cambios de nombre. |
| UI-004 | `strategysconfig.ts` | Constantes exportadas de alcance limitado | Constantes como `idCarouselOptions` exportadas pero solo usadas en `StrategyCarouselForm` y `StrategyBannerForm`. | Acoplamiento estrecho, riesgo de código muerto, aumento innecesario del bundle. | P2 | Mover esas constantes al archivo del componente que las usa o eliminarlas si no se reutilizan. | Reducción de acoplamiento, código más limpio. Riesgo: verificar que no existan otras referencias antes de eliminar. |
| UI-005 | Hooks y API (useFetch, Axios) | Falta de capa de servicios dedicada | Lógica HTTP está dentro del hook y del interceptor; no hay servicios que encapsulen endpoints. | Dificulta caching, deduplicación, testing y optimización; mayor superposición de responsabilidades. | P3 | Crear servicios de API (p. ej., `SliderService`, `BannerService`, `ModalService`) que envuelvan `axios`; ajustar `useFetch` para usar estos servicios. | Separación clara de responsabilidades, facilidad para mockear en pruebas, posible mejora de rendimiento. Riesgo: cambios en la API de `useFetch` y en los hooks pueden romper componentes; requerirá pruebas de integración. |
| UI-006 | Router (`Router.tsx`) | Router demasiado limitado | Sólo ruta `<Route path="/" element={<Slider />} />`; no existen rutas para configuración, carruseles, banners, modales. | Bundle inicial grande, falta de code splitting, navegación monolítica. | P3 | Reorganizar rutas por dominio (`/settings`, `/carousels`, `/banners`, `/modals`) y usar `React.lazy` + `Suspense` para cargar cada sección bajo demanda. | Reducción del bundle inicial, mejor experiencia de carga, arquitectura más escalable. Riesgo: cambios en rutas pueden afectar deep links y navegación; requerir pruebas de navegación. |
| UI-007 | Formularios (General, Carousel, Banner, Modal) | Validación manual y mensajes estáticos | Validaciones realizadas en handlers; mensajes de error estáticos (“No se pudo guardar”) sin detalle ni códigos. | Mayor carga cognitiva, dificultad para adaptarse a cambios de backend, menos robustez. | P2 | Adoptar una librería de validación (Yup + React Hook Form) o mejorar validación manual con mensajes dinámicos; centralizar manejo de errores. | Validación más clara, menos errores de usuario, mejor UX. Riesgo: integración de nueva dependencia y curva de aprendizaje. |
| UI-008 | Todo el front‑end | Ausencia de pruebas automatizadas | No existen archivos de pruebas (`*.test.*`) en `src/`; cobertura 0% (auditoría 4). | Riesgo alto de regresiones, dificultad para refactorizar con confianza. | P3 | Introducir pruebas unitarias para hooks y providers, pruebas de integración para componentes, y pruebas end‑to‑end con Cypress/Playwright. | Confianza en cambios, detección temprana de bugs. Riesgo: inversión de tiempo, necesidad de configurar entorno de pruebas. |
| UI-009 | Componentes de página (Slider.tsx) | Renderizados innecesarios y falta de memoización | Componentes no envueltos en `React.memo`, handlers no memorizados, estado global provoca re‑renderizados en componentes que no lo necesitan. | Degradación de rendimiento, mayor uso de CPU, especialmente en dispositivos modestos. | P1 | Aplicar `React.memo` a componentes costosos, usar `useCallback` para handlers y dependencias, evitar crear nuevas objetos/arrays en cada render. | UI más rápida, menor consumo de recursos. Riesgo: cambios en lógica de memoización pueden introducir bugs de stale props; requiere pruebas. |
| UI-010 | Página Slider y listas largas | Falta de código splitting y lazy loading | Todo el código se carga de forma estática; componentes como `CarouselSection`, `BannerSection` se importan directamente. | Aumento del tiempo de carga inicial, mayor consumo de ancho de banda. | P3 | Utilizar `React.lazy` y `Suspense` para cargar componentes y secciones bajo demanda; dividir la aplicación en rutas con lazy loading. | Carga más rápida, mejor percepción de rendimiento. Riesgo: necesidad de manejar estados de carga y posibles errores de carga. |

## Conclusión general
El frontend admin cumple con los estándares de @nimbus-ds y con la arquitectura básica de React + Vite, pero presenta redundancias (DarkModeProvider), lógica duplicada, una navegación monolítica y una falta de pruebas que comprometen mantenibilidad y rendimiento. La aplicación puede beneficiarse significativamente de una refactorización incremental que elimine código muerto, extraiga lógica reutilizable, adopte código splitting y añada pruebas automatizadas, sin alterar funcionalidades ni reglas de negocio.