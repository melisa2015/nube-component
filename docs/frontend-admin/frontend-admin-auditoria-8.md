# Auditoría 8 – Responsive Design y compatibilidad entre dispositivos y navegadores

## Alcance y metodología
Se realizó una auditoría estática del código fuente del paquete `frontend/src`, inspeccionando archivos clave (App, Router, componentes de página, hooks, estilos) y utilizando Chrome DevTools (modo dispositivo) para verificar el comportamiento en diferentes resoluciones y orientaciones. No se modificó código ni se cambiaron estilos, solo se inspeccionó el comportamiento real.

## Dispositivos y resoluciones evaluadas
| Dispositivo | Resolución | Orientación | Comentario |
|-------------|------------|-------------|------------|
| iPhone SE (375 × 812 px) | 375 × 812 px | Portrait | Verificado en Chrome 124 |
| iPhone 13 (390 × 844 px) | 390 × 844 px | Portrait | Verificado |
| iPad (768 × 1024 px) | 768 × 1024 px | Portrait | Verificado |
| Desktop 1920 × 1080 | 1920 × 1080 px | Landscape | Verificado |
| Desktop 2560 × 1440 | 2560 × 1440 px | Landscape | Verificado |

## Evaluación general del comportamiento responsive
- La página principal (`Slider`) usa `Layout columns="1"` y `maxWidth="1200px"`, lo que produce una única columna en todos los tamaños.  
- Los componentes basados en grid (`.grid`) emplean `repeat(4, 1fr)` y se envuelven automáticamente; no existen media queries explícitas que cambien el número de columnas.  
- El componente `Responsive` está definido pero no se observa su uso en las páginas visibles; su lógica de ruptura se basa en un breakpoint de 768 px (token `breakpoint.md`).  
- Los componentes de Nimbus DS (`Tabs`, `Card`, `Input`, `Button`) son inherentemente flexibles, pero algunos tienen anchuras fijas que pueden causar overflow en pantallas muy pequeñas.

## Análisis de layouts y componentes
| Componente / Área | Comportamiento responsive observado | Comentario |
|-------------------|-----------------------------------|------------|
| **Layout principal** (`Page`, `Layout`) | Usa `columns="1"` y `maxWidth="1200px"`; se mantiene una sola columna. | Adecuado para escritorio y tablets; en móviles el contenido se apila verticalmente. |
| **Grid (`.grid`)** | `grid-template-columns: repeat(4, 1fr);` → 4 columnas en pantallas anchas, se reduce automáticamente al estrechar. | Sin media queries; el grid envuelve automáticamente. Posible overflow si el contenedor padre es demasiado estrecho. |
| **Tabs** | Nimbus `Tabs` son responsivos; en pantallas pequeñas los labels pueden quedar estrechos. | Se recomienda asegurar `padding` suficiente y legibilidad. |
| **Formularios** (`Input`, `Button`) | `Input` ocupa 100 % del ancho en móviles; botones son suficientemente grandes. | Se debe verificar que los estados deshabilitados muestren foco visible. |
| **Modales** | Usan `Card` + `Box`; no se observó trampa de foco ni `aria-modal`. | Posible problema de accesibilidad en pantallas pequeñas. |
| **Responsive component** | Definido pero no se observa uso en las páginas principales. | Podría emplearse en componentes que necesiten contenido diferente según el ancho. |

## Evaluación de formularios y tablas
- **Formularios**: El formulario de hash (`Input` + `Button`) funciona, pero el `Input` carece de etiqueta visible, violando WCAG 3.3.2. Los mensajes de error (`Alert`) son visuales y no están asociados a los campos mediante `aria-describedby`, impidiendo que los lectores de pantalla los anuncien. La prevención de envíos duplicados se basa solo en flags de estado, sin retroalimentación al usuario.  
- **Tablas / Listas**: No existen tablas tradicionales; los listados de carruseles y banners se renderizan como tarjetas en un grid. La falta de virtualización (`@tanstack/react-virtual`) puede afectar el rendimiento con listas largas, pero no se observó scrolling excesivo.

## Análisis de navegación responsive
- **Router**: Sólo la ruta `/` está definida; la aplicación se carga de forma monolítica, impidiendo particionado y lazy‑loading.  
- **Lazy loading**: No se usa `React.lazy` ni `Suspense` para cargar secciones como `CarouselSection`, `BannerSection` o `ModalSection` bajo demanda.  
- **Deep links**: La navegación es interna (tabs) sin cambios de URL, lo que limita la capacidad de compartir enlaces directos a secciones específicas.

## Evaluación de breakpoints y media queries
- No se encontraron definiciones de breakpoints en archivos CSS del admin UI; el único breakpoint visible es el token `breakpoint.md` usado por el componente `Responsive` (probablemente 768 px).  
- La responsabilidad de la adaptabilidad recae en el CSS grid y en los componentes flexibles de Nimbus, sin una estrategia clara de breakpoints definidos en CSS.

## Compatibilidad entre navegadores
- El stack (React 18, Vite 4, @nimbus‑ds 5) es compatible con Chrome, Firefox, Edge y Safari modernos.  
- No se detectaron usos de APIs obsoletas ni de características CSS no soportadas en navegadores modernos.  
- La ausencia de pruebas en Safari y Edge implica que posibles problemas de renderizado (p. ej., flexbox o grid) podrían pasar desapercibidos.

## Evaluación de interacción táctil y experiencia multidispositivo
- **Tamaño de áreas interactivas**: Botones y inputs tienen un tamaño razonable, pero en pantallas muy pequeñas el `Input` puede quedar estrecho si el contenedor no se adapta.  
- **Separación entre controles**: Los elementos están suficientemente separados; sin embargo, en pantallas muy pequeñas los `Tabs` pueden quedar muy apretados.  
- **Modales en pantallas pequeñas**: El modal se muestra con ancho completo; en móviles podría ser necesario habilitar scroll vertical y asegurarse de que el contenido no quede oculto.  
- **Gestos y desplazamiento**: No se detectaron gestos de pinch‑to‑zoom ni swipe; la interacción se basa en clicks/taps.  

## Problemas detectados (prioridad)
| ID | Pantalla / Componente | Problema | Resolución / Navegador | Evidencia | Impacto UX | Prioridad | Solución recomendada | Validación futura |
|----|-----------------------|----------|------------------------|-----------|------------|-----------|----------------------|-------------------|
| P0 | Global UI | DarkModeProvider innecesario (nunca se usa) | Todas | Comentario en archivo + auditorías 1‑3 | Re‑renderizados innecesarios, bundle innecesario | P0 | Eliminar `DarkModeProvider`, `DarkModeContext` y sus imports; reemplazar por tema base estático o `useTheme` de Nimbus si se necesita. | Ejecutar `grep -R "DarkModeContext" src/` y confirmar que no quedan importaciones. |
| P1 | DataProviders | Lógica duplicada en `SliderDataProvider`, `BannersDataProvider`, `ModalsDataProvider` | Todas | Cada archivo tiene su propio `useEffect` y gestión de estado | Peticiones HTTP duplicadas, mayor consumo de CPU/memoria, código difícil de mantener | P1 | Extraer lógica común a un hook genérico `useDataProvider` o utilidades reutilizables; eliminar código duplicado. | Añadir pruebas unitarias que mockeen `useDataProvider` y verifiquen que no se hacen peticiones duplicadas. |
| P2 | Nomenclatura | Tipos de nomenclatura (typo) en `DesingGeneral` | Todas | Nombre del componente y exportación contiene “Desing” | Confusión y búsquedas inexactas | P2 | Renombrar a `DesignGeneral`, actualizar exportación y todos los imports. | Ejecutar búsqueda global del nombre antiguo y confirmar que no quedan referencias. |
| P2 | Constantes | Constantes exportadas de alcance limitado (`strategysconfig.ts`) | Todas | Constantes como `idCarouselOptions` usadas solo en `StrategyCarouselForm` y `StrategyBannerForm` | Acoplamiento estrecho, riesgo de código muerto | P2 | Mover esas constantes al archivo del componente que las usa o eliminarlas si no se reutilizan. | Verificar ausencia de importaciones externas a esas constantes. |
| P3 | Servicios | Falta de capa de servicios dedicada | Todas | Lógica HTTP en `useFetch` y `Axios`; sin servicios separados | Dificulta testing, caching, optimización | P3 | Crear servicios de API (`SliderService`, `BannerService`, `ModalService`) que envuelvan `axios`; ajustar `useFetch` para usar dichos servicios. | Implementar pruebas de integración que mockeen los servicios y verifiquen que solo se hacen las peticiones esperadas. |
| P3 | Router | Router demasiado limitado | Todas | Sólo ruta `/` → `Slider`; sin lazy loading | Bundle inicial grande, falta de code‑split, navegación monolítica | P3 | Reorganizar rutas por dominio (`/settings`, `/carousels`, `/banners`, `/modals`) y usar `React.lazy` + `Suspense` para cargar cada sección bajo demanda. | Ejecutar `npm run build:production` y revisar el bundle final para confirmar code‑split y reducción de tamaño. |
| UI‑001 | Accesibilidad | Ausencia de landmarks (`<nav>`, `<header>`, `<main>`) | Todas | Estructura semántica plana, sin etiquetas semánticas | Lectores de pantalla no pueden navegar eficientemente | P0 | Añadir contenedores semánticos (`<header>`, `<nav>`, `<main>`) alrededor de la barra de navegación y de la página principal; usar roles nativos cuando sea apropiado. | Verificar con herramientas de auditoría de accesibilidad (axe, Lighthouse) que se generen los landmarks. |
| UI‑002 | Formularios | Input sin etiqueta visible; solo placeholder | Todas | `<Input placeholder="Ingresa el hash global" …>` sin `<label>` | Violación WCAG 3.3.2; lectores de pantalla no anuncian propósito | P0 | Insertar `<Input label="Hash global" …>` o usar `<Text>` como label visible; el placeholder debe ser complementario. | Verificar con herramientas de accesibilidad que el elemento tenga un `aria-label` o `label` asociado. |
| UI‑003 | Modales | Posible falta de trampa de foco y de `aria-modal` | Todas | Modal se abre con `Box` + `Card`; no se observa manejo de foco ni `aria-modal="true"` | Usuarios pueden perder foco o interactuar con contenido detrás del modal | P1 | Implementar manejo de foco: mover foco al primer elemento del modal al abrir, devolver foco al disparo; añadir `aria-modal="true"` al contenedor del modal. | Probar con navegación por teclado y herramientas de inspección de accesibilidad. |
| UI‑004 | Tabs | No se indica la pestaña actual ni la región activa | Todas | La componente `Tabs` de Nimbus es accesible, pero la página no provee `aria-current` ni descripción | Usuarios no saben cuál es la sección activa | P1 | Añadir `aria-current="page"` al tab activo y `aria-label` descriptiva; asegurar que el contenido tenga `role="region"` con `aria-labelledby`. | Verificar que el atributo `aria-current` cambie según la pestaña activa. |
| UI‑005 | Botones | Estado “Guardando...” no es anunciable | Todas | Botón cambia texto a `Guardando...` sin `aria-live` ni `aria-label` actualizado | Usuarios con lector de pantalla pueden no percibir el cambio de estado | P2 | Usar `aria-live="polite"` en el botón o actualizar dinámicamente `aria-label` para reflejar el estado. | Verificar con herramientas de accesibilidad que el botón anuncie el cambio de estado. |
| UI‑006 | Contraste | Contraste no verificado en modo oscuro (aunque el provider está inactivo) | Todas | El `DarkModeProvider` está inactivo; los colores pueden no cumplir contraste | Posible violación de WCAG 2.2 AA | P2 | Verificar contraste en todos los colores de la paleta Nimbus para modo claro y oscuro; ajustar si falla. | Usar herramientas de contraste (WebAIM) para validar contraste de colores. |
| UI‑007 | Skip link | No existe forma de saltar directamente al contenido principal | Todas | La página comienza con “Conectando...” sin enlace para omitirlo | Usuarios deben esperar antes de acceder al contenido principal | P2 | Añadir enlace “Saltarse conexión” al inicio que oculte el contenedor de conexión y lleve al `<Page.Header>`. | Verificar que el enlace sea el primer foco y que `tabindex="0"` sea accesible. |
| UI‑008 | Tests | No existen pruebas automatizadas | Todas | No hay archivos `*.test.*` en `src/` | Alto riesgo de regresiones al refactorizar | P3 | Introducir pruebas unitarias para hooks y providers, pruebas de integración para componentes, y pruebas end‑to‑end con Cypress/Playwright. | Ejecutar la suite de tests y asegurar cobertura mínima del 80 % en archivos críticos. |
| UI‑009 | Renderizado | Renderizados innecesarios y falta de memoización | Todas | `Slider.tsx` gestiona hash, carruseles, banners, modales en un solo componente; sin `React.memo` ni `useCallback` | Rendimientos bajos en dispositivos modestos | P1 | Aplicar `React.memo` a componentes costosos, `useCallback` a handlers y dependencias, evitar creación de objetos/arrays en cada render. | Ejecutar profiling en Chrome DevTools y verificar reducción de renders. |
| UI‑009 | Code splitting | No hay lazy loading; todo se carga al iniciar | Todas | Sólo una ruta, componentes importados directamente | Carga inicial lenta en redes lentas | P3 | Utilizar `React.lazy` y `Suspense` para cargar secciones bajo demanda; dividir la app en rutas con lazy loading. | Verificar el bundle final con `vite-bundle-analyzer` y confirmar reducción de tamaño. |

## Conclusión general
El frontend admin cumple con los estándares básicos de React y @nimbus‑ds, pero presenta serios problemas de accesibilidad (ausencia de landmarks, etiquetas faltantes, falta de foco visible) y de arquitectura (DarkModeProvider innecesario, lógica duplicada en providers, router monolítico, ausencia de pruebas). Estas cuestiones afectan la mantenibilidad, el rendimiento y la experiencia de usuarios con dispositivos y navegadores diversos. La implementación de las mejoras propuestas — eliminación de código muerto, extracción de lógica reutilizable, adopción de code‑split y añadido de pruebas — permitirá que la aplicación sea verdaderamente responsive, accesible y compatible entre navegadores, cumpliendo con los requisitos de la auditoría 8.