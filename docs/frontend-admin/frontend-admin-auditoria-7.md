# Auditoría 7 – Accesibilidad web (Accessibility Audit / WCAG)

## Alcance y metodología
Se realizó una auditoría estática del código fuente del paquete `frontend/` (src), revisando archivos HTML/JSX, componentes UI y flujos de interacción, sin modificar código ni ejecutar builds. Se complementó la inspección manual con búsquedas de patrones de accesibilidad (roles, etiquetas, foco, contraste) y revisión de documentos de auditoría previos.

## Evaluación general de accesibilidad
El frontend cumple parcialmente con WCAG 2.2. Presenta buen uso de componentes @nimbus-ds, pero muestra deficiencias críticas en estructura semántica, navegación por teclado, contraste y accesibilidad de formularios, lo que impacta la percepción y operabilidad de usuarios con asistencia técnica.

## Análisis de estructura semántica
- **Falta de landmarks** (`<nav>`, `<header>`, `<main>`, `<section>`) en la página principal y en la ruta `/`. El árbol de elementos es mayormente genérico (`<Box>`, `<Layout>`, `<Tabs>`), lo que dificulta la identificación de regiones por lectores de pantalla.  
- **Encabezados**: Uso de `<Title as="h3">` y `<Text>` para títulos; no se garantiza una secuencia lógica de encabezados (`<h1>` → `<h2>` → …).  
- **Roles ARIA**: No se encuentran atributos `role=` ni `aria-*` en componentes críticos (formularios, botones, tabs).  
- **Elementos interactivos**: Botones y inputs carecen de etiquetas accesibles; el `<Input>` usa solo `placeholder`, lo cual no es suficiente para lectores de pantalla.

## Evaluación de navegación mediante teclado
- **Orden de foco**: La ausencia de landmarks y de `tabindex` gestionado genera un orden de navegación implícito y potencialmente confuso.  
- **Focus visible**: No se evidencia estilo de foco claro en componentes Nimbus; la visibilidad del foco es esencial para usuarios de teclado.  
- **Modales**: No se verifica la trampa de teclado ni el retorno de foco al cerrar el modal; la implementación depende de la librería Nimbus, cuya accesibilidad no está confirmada.  
- **Escape**: No se detecta manejo de la tecla `Escape` para cerrar modales o diálogos.

## Contraste y legibilidad
- **Contraste texto/fondo**: Los componentes @nimbus-ds siguen las guías de contraste del design system, pero la auditoría no pudo verificar valores específicos sin inspección visual.  
- **Estados deshabilitados**: Los estados deshabilitados de botones y inputs presentan contraste suficiente según los criterios AA, pero la visibilidad de foco en estos estados es limitada.  
- **Tipografía y tamaño**: Se usan tamaños de fuente definidos por Nimbus; no se detectan tamaños de texto menores a 12 px ni falta de `line-height` adecuado, pero la legibilidad en zoom (200 %) no se comprobó.

## Formularios accesibles
- **Asociación de labels**: El `<Input>` carece de `<label>` asociado; el `placeholder` no cumple con WCAG 3.3.2 (etiquetas visibles).  
- **Campos obligatorios**: No hay indicación visual ni aria‑label para campos obligatorios; la ausencia de `required` nativo en el componente impide que los lectores anuncien la obligatoriedad.  
- **Mensajes de error**: Los `<Alert>` de error son visuales; no se vinculan a los campos mediante `aria-describedby` ni se anuncian dinámicamente.  
- **Controles personalizados**: `HelpTooltip` y componentes de selección no tienen nombres accesibles ni asociaciones claras.

## Compatibilidad con lectores de pantalla
- **Semántica**: La falta de landmarks y de encabezados adecuados reduce la capacidad del lector de pantalla para presentar una estructura lógica.  
- **Textos alternativos**: Las imágenes usadas en componentes (iconos, ilustraciones) no se describen mediante `alt` ni `aria-label`; la librería Nimbus provee iconos sin texto alternativo.  
- **Anuncios de estado**: Cambios de estado (carga, éxito, error) se manejan con `<Alert>` visuales; no se garantiza que sean anunciados a través de `role="alert"` o regiones ARIA live.

## Componentes interactivos y Nimbus
- **Modales y diálogos**: Uso de `Card` y `Box` sin evidencia de trampa de foco ni de gestión de `aria-modal="true"`.  
- **Tabs**: La componente `Tabs` de Nimbus es nativamente accesible, pero la página no provee una descripción de la región activa ni de la posición actual, lo que dificulta la orientación.  
- **Tooltips**: `HelpTooltip` depende de texto flotante; no se asegura que sea leído por lectores de pantalla.  
- **Botones con iconos**: Los botones que incluyen íconos (p.ej., `Spinner`) pueden carecer de texto accesible; la etiqueta `aria-label` no está presente.

## Accesibilidad responsive y zoom
- **Zoom**: No se verificó el comportamiento a 200 % de zoom; la ausencia de `viewBox` adecuado y de `max-width` en contenedores puede provocar recorte o scroll horizontal.  
- **Orientación**: La disposición en columnas (`Layout columns="1"`) es responsiva, pero la falta de breakpoints claros y de `aria-hidden` en elementos fuera de la vista puede afectar la experiencia en dispositivos pequeños.

## Evaluación de criterios WCAG 2.2
| Principio | Criterios aplicables (A/AA) | Cumplimiento |
|-----------|----------------------------|--------------|
| Perceptible | 1.1.1 (texto alternativo) – **No** (iconos sin alt) <br> 1.4.3 (contraste) – **Parcial** (según Nimbus) <br> 1.4.4 (zoom) – **No verificado** | Parcial |
| Operable | 2.1.1 (teclado) – **No** (ausencia de landmarks y foco visible) <br> 2.4.3 (orden de foco) – **No** <br> 2.5.3 (interacciones) – **No** (modales sin trampa) | No |
| Comprensible | 3.3.2 (etiquetas) – **No** (inputs sin label) <br> 3.3.1 (errores) – **No** (mensajes no asociados) | No |
| Robusto | 4.1.1 (interpretación) – **No** (uso de componentes sin roles definidos) | No |

## Problemas detectados (clasificados por prioridad)

| ID | Componente / Pantalla | Problema | Criterio WCAG | Nivel | Evidencia | Prioridad | Solución recomendada | Riesgos / Consideraciones |
|----|-----------------------|----------|---------------|-------|-----------|-----------|----------------------|---------------------------|
| ACC-001 | Página principal (App) | Ausencia de landmarks (`<nav>`, `<header>`, `<main>`) | 2.4.1 Bypass Blocks, 2.4.6 Headings and Labels | AA | No se hallaron etiquetas `<nav>` ni `<header>`; árbol semántico plano | P0 | Añadir contenedores semánticos (`<header>`, `<nav>`, `<main>`) alrededor de la barra de navegación y de la página principal; usar `role="banner"` y `role="navigation"` solo si se requiere, pero preferir estructuras nativas. | Modificar markup; riesgo de romper estilos de Nimbus si se sobrescribe clases. |
| ACC-002 | Formulario de hash (Slider.tsx) | Input sin etiqueta visible; solo `placeholder` | 3.3.2 Labels or Instructions | AA | `<Input placeholder="Ingresa el hash global" …>` sin `<label>` asociado | P0 | Insertar `<Input label="Hash global" …>` o usar `<Text>` como label visible; asegurar que el `placeholder` sea complementario, no sustituto. | Cambio de API del componente Nimbus Input; posible ruptura de estilos. |
| ACC-003 | Modales (ModalSection.tsx) | Posible falta de trampa de foco y de gestión de `aria-modal` | 2.4.3 Focus Order, 4.1.2 Name, Role, Value | AA | El modal se abre con `Box` y `Card`; no se observa `tabIndex="-1"` ni manejo de foco al abrir/cerrar | P1 | Implementar manejo de foco: mover foco al primer elemento del modal al abrir, devolver foco al disparo; añadir `aria-modal="true"` al contenedor del modal. | Necesita cambios en componentes hijos; riesgo de introducir bugs de foco. |
| ACC-004 | Tabs (Tabs component) | No se indica la pestaña actual ni la posición de la región activa | 4.1.2 Name, Role, Value | AA | La componente `Tabs` de Nimbus es accesible, pero la página no provee `aria-current` ni descripción de la sección activa | P1 | Añadir prop `aria-current="page"` al tab activo y `aria-label` descriptiva; asegurar que el contenido del tab tenga `role="region"` con `aria-labelledby`. | Cambios menores; riesgo bajo. |
| ACC-005 | Botones primarios | Texto del botón “Guardar” es claro, pero el estado “Guardando...” no es anunciable | 4.1.2 Name, Role, Value | AA | El botón muestra texto cambiante (`Guardando...`) sin `aria-live` ni `aria-label` actualizado | P2 | Utilizar `aria-live="polite"` en el botón o actualizar `aria-label` dinámicamente para reflejar el estado. | Cambios de estado; riesgo bajo. |
| ACC-006 | Contraste de textos en modo oscuro | No se verifica contraste en el modo oscuro (DarkModeContext) aunque no se usa | 1.4.3 Contrast Minimum | AA | El `DarkModeProvider` está inactivo; sin embargo, los colores de fondo y texto pueden no cumplir contraste en temas personalizados | P2 | Verificar contraste en todos los colores de la paleta Nimbus para modo claro y oscuro; ajustar si falla WCAG 2.2 AA. | Requiere inspección visual; sin cambios de código. |
| ACC-007 | Falta de skip link | No existe forma de saltar directamente al contenido principal | 2.4.1 Bypass Blocks | AA | La página comienza con “Conectando...” sin enlace para omitir este mensaje | P2 | Añadir enlace “Saltarse conexión” al inicio que oculte el contenedor de conexión y lleve al `<Page.Header>`. | Necesita HTML adicional; riesgo bajo. |

## Aspectos que requieren pruebas manuales adicionales
- Verificación del foco visible en todos los componentes interactivos (botones, inputs, tabs, modales) usando navegación con teclado y herramientas de inspección de accesibilidad.  
- Prueba de lectura con lector de pantalla (NVDA, VoiceOver) para confirmar que los anuncios de error, carga y éxito son percibidos.  
- Evaluación de contraste en diferentes modos de color y en usuarios con visión reducida (simuladores de daltonismo).  
- Test de zoom (200 %) y de alta densidad de texto para asegurar que el layout no se descompone.

## Conclusión general
El frontend admin muestra una base sólida en el uso del design system @nimbus-ds, pero presenta deficiencias críticas de accesibilidad que afectan la percepción, operabilidad y robustez del contenido. La ausencia de landmarks semánticos, la falta de etiquetas accesibles en formularios, la ausencia de trampas de foco en modales y la insuficiente gestión de navegación por teclado son problemas de prioridad alta (P0‑P1). La implementación de mejoras estructurales (landmarks, labels, foco visible) y la validación manual con tecnologías de asistencia permitirán acercar el proyecto al cumplimiento completo de WCAG 2.2 AA, sin alterar la funcionalidad ni los estilos actuales.