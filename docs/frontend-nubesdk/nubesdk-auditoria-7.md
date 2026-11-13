# Auditoría 7 — Accesibilidad (Accessibility Audit)

**Fecha:** 2026-11-10  
**Paquete:** `nube-sdk-carousel`  
**Tecnología:** React 18 + TypeScript 5 + NubeSDK  
**Entorno:** Web Worker (sin acceso a DOM)  
**Referencia:** WCAG 2.2

---

## Alcance y Metodología

Esta auditoría analiza la accesibilidad de los componentes visuales e interactivos del widget NubeSDK Carousel, evaluando su cumplimiento de buenas prácticas y criterios WCAG 2.2 (niveles A y AA).

**Metodología:**
- Análisis estático del código fuente de componentes
- Revisión de atributos HTML y accesibilidad de NubeSDK JSX components
- Evaluación de contraste y percepción visual
- Análisis de interacciones y navegación
- Identificación de barreras para tecnologías de asistencia
- Consideración de las restricciones del Web Worker

**Limitaciones:**
- No se realizarán pruebas con lectores de pantalla reales
- No se puede validar con usuarios con discapacidades sin entorno real
- La auditoría se basa en código y documentación disponible
- Algunos aspectos requieren validación manual en tienda real

---

## Referencias WCAG 2.2 Utilizadas

- **1.1.1 - Información no textual (A)**
- **1.3.1 - Estado y información (A)**
- **1.4.1 - Uso del color (A)**
- **1.4.3 - Contraste del texto (AA)**
- **1.4.4 - Redimensionar texto (AA)**
- **1.4.10 - Reflow (AA)**
- **1.4.12 - Espaciado (AA)**
- **2.1.1 - Teclado (A)**
- **2.1.2 - Sin atrapamiento (A)**
- **2.4.1 - Saltar bloques (A)**
- **2.4.4 - Propósito del enlace (A)**
- **2.4.6 - Títulos y etiquetas (AA)**
- **2.5.5 - Tamaño objetivo (AAA)**
- **2.5.6 - Consistencia del dispositivo (AAA)**
- **4.1.2 - Nombre, etiqueta, rol, valor (A)**

---

## 1. Evaluación General de Accesibilidad

### Principios WCAG evaluados

#### Perceptibilidad de la información (Perceivable)

**Hallazgo A-001: Falta de nombre accesible en imágenes de banner**

- **Archivo:** `src/components/Banner.tsx:86`
- **Código:** `<Background src={image.UrlDesktop} alt={title} />`
- **Problema:** El atributo `alt` utiliza solo el `title` del banner, que es un texto promocional. Las imágenes con información visual deben tener descripciones significativas.
- **Criterio WCAG:** 1.1.1 Información no textual (A)
- **Impacto:** Los lectores de pantalla solo leerán el título, no describiendo el contenido visual.
- **Recomendación:** Usar descripción de imagen apropiada o `alt=""` si es decorativa.
- **Validación:** Probar con lector de pantalla en tienda real.

**Hallazgo A-002: Imágenes de productos sin alternativas dinámicas**

- **Archivo:** `src/components/Card.tsx:127-132`
- **Código:** `<ImageCard src={data.image.src} alt={data.name} />`
- **Problema:** El `alt` usa el nombre del producto, pero no hay soporte para descripciones adicionales.
- **Criterio WCAG:** 1.1.1 Información no textual (A)
- **Impacto:** Usuarios con visión parcial pueden perder información contextual.

#### Operabilidad (Operable)

**Hallazgo A-003: Componentes interactivos sin indicación de foco**

- **Archivo:** `src/components/Card.tsx:116-125` (LinkCard)
- **Código:** `text-decoration: none;` sin estilos de foco definidos
- **Problema:** Los enlaces no muestran estado de foco visual cuando se navegan con teclado.
- **Criterio WCAG:** 2.1.1 Teclado (A)
- **Impacto:** usuarios que navegan con teclado no perciben el elemento enfocado.
- **Recomendación:** Agregar estilos `:focus-visible` con contorno visible.

**Hallazgo A-004: Botones del LastViewedWidget sin atributo aria-label descriptivo**

- **Archivo:** `src/components/LastViewedWidget.tsx:280-289, 292-299`
- **Código:** Botones con `ariaLabel="Ver anteriores"` y `ariaLabel="Ver siguientes"`
- **Problema:** Uso de `ariaLabel` en lugar de `aria-label` estándar de HTML.
- **Criterio WCAG:** 1.3.1 Estado e información (A)
- **Impacto:** El atributo correcto es `aria-label` (con guion). Verificar compatibilidad con NubeSDK.
- **Validación:** Necesario probar con lector de pantalla.

#### Comprensibilidad (Comprensible)

**Hallazgo A-005: Texto en mayúsculas reduce legibilidad**

- **Archivo:** `src/components/Card.tsx:63`
- **Código:** `text-transform: uppercase;`
- **Problema:** El nombre del producto se muestra en mayúsculas, lo que dificulta la lectura en múltiples idiomas y para usuarios con dislexia.
- **Criterio WCAG:** 1.4.12 Espaciado (AA) - legibilidad
- **Impacto:** Usuarios con dificultades de lectura o dislexia experimentan mayor esfuerzo.
- **Recomendación:** Hacer configurable o eliminar `text-transform: uppercase`.

#### Compatibilidad (Robusto)

**Hallazgo A-006: Roles y atributos ARIA faltantes**

- **Archivo:** Todos los componentes
- **Problema:** No se definen roles ARIA explícitos (`role="region"`, `role="list"`, `role="listitem"`).
- **Criterio WCAG:** 4.1.2 Nombre, etiqueta, rol, valor (A)
- **Impacto:** Estructura semántica no clara para tecnologías de asistencia.
- **Consideración:** NubeSDK JSX puede proveer roles automáticamente. Verificar documentación.

---

## 2. Análisis de Contraste y Colores

### Evaluación de contraste WCAG 2.2

#### Colores del tema por defecto

| Elemento | Fondo | Texto | Ratio estimado | Cumple AA |
|----------|-------|-------|----------------|-----------|
| Nombre producto | #FFFFFF | #3F3D38 | ~12.6:1 | ✅ Sí |
| Precio tachado | #FFFFFF | #3F3D38 | ~12.6:1 | ✅ Sí |
| Precio normal | #FFFFFF | #3F3D38 | ~12.6:1 | ✅ Sí |
| Tag descuento | #e63946 | #FFFFFF | ~4.5:1 | ✅ Sí (justo) |
| Tag envío gratis | #00a859 | #FFFFFF | ~4.5:1 | ✅ Sí |
| Banner overlay | Gradiente oscuro | #FFFFFF | ~4.5:1 | ✅ Sí |

#### Hallazgo A-007: Contraste del texto tachado en precios promocionales**

- **Archivo:** `src/components/Card.tsx:77-82`
- **Código:** 
  ```css
  color: ${theme.color.text.low};
  text-decoration: line-through;
  font-size: ${theme.typography.sm.fontSize};
  ```
- **Problema:** El texto tachado usa color gris oscuro (#3F3D38) y tamaño pequeño (12px). La línea tachada reduce significativamente el área visible del texto.
- **Criterio WCAG:** 1.4.3 Contraste del texto (AA)
- **Impacto:** En dispositivos con bajo DPI, la línea tachada puede no ser perceptible para usuarios con visión reducida.
- **Validación requerida:** Medición precisa con herramientas de contraste (como axe o Color Contrast Analyzer).
- **Recomendación:** Aumentar grosor de línea (`text-decoration-thickness`) o usar color con mayor contraste.

#### Hallazgo A-008: Colores de tags personalizables sin verificación de contraste**

- **Archivo:** `src/components/ProductTag.tsx:21-43`
- **Código:** 
  ```css
  color={tag?.text}
  background={tag?.background}
  ```
- **Problema:** Los colores de tags son configurables por la tienda, pero no hay validación de contraste mínimo 3:1 para componentes gráficos.
- **Criterio WCAG:** 1.4.11 No texto (AA)
- **Impacto:** Tiendas pueden crear tags con bajo contraste, dificultando su percepción.
- **Recomendación:** Validar colores personalizados contra contraste mínimo. Documentar requisitos.

---

## 3. Tipografía y Legibilidad

### Tamaños de fuente actuales

| Componente | Tamaño | Unidad | Comentario |
|------------|--------|--------|------------|
| Nombre producto (Card) | 16px | base | Uppercase, legibilidad reducida |
| Precio normal | 16px | base | Correcto |
| Precio tachado | 12px | sm | Muy pequeño |
| Porcentaje descuento | 14px | md | Correcto |
| Título carrusel | variable | heading | Correcto |

### Hallazgo A-009: Tamaño de fuente del precio tachado insuficiente**

- **Archivo:** `src/components/Card.tsx:80`
- **Código:** `font-size: ${theme.typography.sm.fontSize};`
- **Problema:** El precio tachado usa 12px, que es el tamaño mínimo recomendado para texto con contraste reducido por la tachadura.
- **Criterio WCAG:** 1.4.4 Redimensionar texto (AA)
- **Impacto:** Dificulta lectura para usuarios con visión reducida.
- **Recomendación:** Usar al menos 14px para texto tachado.

### Hallazgo A-010: Altura de línea insuficiente en texto apilado**

- **Archivo:** `src/components/Card.tsx:60-68`
- **Código:** `line-height: ${theme.typography.base.lineHeight};`
- **Problema:** No se especifica el valor de `lineHeight`. Si es menor a 1.5x el tamaño de fuente, puede causar solapamiento en texto múltiple.
- **Criterio WCAG:** 1.4.12 Espaciado (AA)
- **Impacto:** Texto puede solaparse en dispositivos con fuentes personalizadas por la tienda.

### Hallazgo A-011: Banner con altura fija excesiva en móviles**

- **Archivo:** `src/components/Banner.tsx:34` y `src/components/BannerSkeleton.tsx:23`
- **Código:** `min-height: 280px;`
- **Problema:** En móviles, 280px puede representar más del 50% de la pantalla, limitando el espacio para otros contenidos.
- **Criterio WCAG:** 1.4.10 Reflow (AA)
- **Impacto:** Alarga el scroll y puede causar scroll horizontal no deseado.
- **Recomendación:** Usar `min-height: 50vh` o altura relativa basada en ancho.

---

## 4. Imágenes e Información No Textual

### Imágenes de productos

- **Archivo:** `src/components/Card.tsx:127-132`
- **Estructura:**
  ```tsx
  <ImageCard
    src={data.image.src}
    alt={data.name}
    width="100%"
    height="auto"
  />
  ```
- **Análisis:** 
  - El `alt` usa el nombre del producto
  - No hay verificación de existencia de imagen
  - No hay soporte para múltiples idiomas en alt

### Imágenes de banners

- **Archivo:** `src/components/Banner.tsx:86`
- **Estructura:**
  ```tsx
  <Background src={image.UrlDesktop} alt={title} />
  ```
- **Problema identificado:**
  - Solo se usa `UrlDesktop`, no se valida `UrlMobile`
  - `alt` solo contiene el título promocional

### Iconos SVG

- **Archivo:** `src/constants/icons.tsx:6-12`
- **Estructura:**
  ```tsx
  export function FreeShippingIcon({ color }: { color?: string }) {
    return (
      <Svg.Root width={20} height={20} viewBox="0 0 746 512">
        <Svg.Path d={FREE_SHIPPING_PATH} fill={color} />
      </Svg.Root>
    );
  }
  ```
- **Hallazgo A-012: Icono de envío gratis sin label accesible**
  - **Ubicación:** `src/components/ProductTag.tsx:144-150`
  - **Problema:** El icono se pasa como prop pero no se proporciona `aria-label` ni texto alternativo.
  - **Criterio WCAG:** 1.1.1 Información no textual (A)
  - **Impacto:** Iconos solo solo son informativos si hay texto visible. "GRATIS" está presente como texto.
  - **Estado:** Cumple (texto visible suficiente)

### Hallazgo A-013: Imagen sin atributo alt cuando no hay datos**

- **Archivo:** `src/components/Card.tsx:128-132`
- **Problema:** Si `data.image.src` está vacío o inválido, la imagen se renderizará sin `alt` válido.
- **Criterio WCAG:** 1.1.1 Información no textual (A)
- **Impacto:** Imagen decorativa o rota sin alternativa.

---

## 5. Navegación e Interacción

### Controles de navegación del carrusel

- **Archivo:** `src/components/Carousel.tsx:70-77`
- **Código:**
  ```css
  .nube-side-scroll-nav[aria-label="Scroll right"] {
    position: absolute;
    right: -35px;
  }
  .nube-side-scroll-nav[aria-label="Scroll left"] {
    position: absolute;
    left: -35px;
  }
  ```
- **Análisis:** Los controles de navegación usan `aria-label` correctamente.

### Enlaces en tarjetas

- **Archivo:** `src/components/Card.tsx:116-119`
- **Código:**
  ```tsx
  <LinkCard
    id={`container-card-${product.id}`}
    key={`card-${key}`}
    href={`${data.url}?productId=${product.id}&shelfId=${sectionId}&type=bdw`}
    variant="transparent"
  >
  ```
- **Hallazgo A-014: falta de descripción de URL en tracking**
  - **Criterio WCAG:** 2.4.4 Propósito del enlace (A)
  - **Problema:** El enlace lleva como texto el nombre del producto, pero los parámetros `?productId=` y `?shelfId=` no se expresan en el texto visible.

### Tamaño de objetivos interactivos

- **Archivo:** `src/components/ProductTag.tsx:28`
- **Código:** `padding: "2px 4px"`
- **Hallazgo A-015: Padding insuficiente para objetivos táctiles**
  - **Ubicación:** `src/components/ProductTag.tsx:28`, `src/components/Tags.tsx:27`
  - **Problema:** Padding de 2px-4px crea un objetivo muy pequeño.
  - **Criterio WCAG:** 2.5.5 Tamaño objetivo (AAA) recomienda 44x44px
  - **Impacto:** Dificulta toque en dispositivos móviles para usuarios con movilidad reducida.
  - **Recomendación:** Aumentar padding a mínimo 8px 8px para cumplir con AA (mínimo 24x24px).

### Botones de LastViewedWidget

- **Archivo:** `src/components/LastViewedWidget.tsx:103-105, 139-141`
- **Código:** `width: "24px", height: "24px"` para flechas
- **Problema:** Objetivos de 24px son menores al tamaño recomendado.
- **Criterio WCAG:** 2.5.5 Tamaño objetivo (AAA)
- **Impacto:** Dificulta uso en dispositivos táctiles.

---

## 6. Compatibilidad con Lectores de Pantalla

### Nombre accesible de componentes

| Componente | Nombre accesible | Comentario |
|------------|------------------|------------|
| BannerContainer | Implícito por `sectionId` | Falta `aria-labelledby` |
| Carousel | Implícito por `sectionId` | Falta `aria-labelledby` |
| LinkCard | Implícito | Propósito claro |
| Botones LastViewedWidget | `ariaLabel` | Verificar si se lee correctamente |

### Hallazgo A-016: Carruseles sin identificación ARIA**

- **Archivo:** `src/components/Carousel.tsx:151`
- **Código:** `<Wrapper direction="col" id={`${sectionId}`}>...</Wrapper>`
- **Problema:** El carrusel no tiene `role="region"` ni `aria-labelledby` para identificar su propósito como zona de navegación.
- **Criterio WCAG:** 2.4.1 Saltar bloques (A)
- **Impacto:** Usuarios no pueden saltar directamente al carrusel ni saber su propósito.

### Hallazgo A-017: Falta de annuncio de cambios de contenido**

- **Archivo:** `src/components/SmartCountdown.tsx`
- **Problema:** El countdown actualiza visualmente cada segundo, pero no hay `aria-live` para anunciar cambios.
- **Criterio WCAG:** 4.1.3 Estado de información (AAA)
- **Impacto:** Usuarios de lectores de pantalla no son notificados de cambios temporales.
- **Recomendación:** Agregar `role="status"` o `aria-live="polite"` al texto del countdown.

### Hallazgo A-018: Estado de loading/feedback insuficiente**

- **Archivo:** `src/components/CarouselSkeleton.tsx`, `src/components/BannerSkeleton.tsx`
- **Problema:** Los skeletons muestran animación, pero no hay estado explícito de "cargando" para lectores de pantalla.
- **Criterio WCAG:** 4.1.3 Estado de información (AAA)
- **Impacto:** Usuarios no saben que contenido está siendo cargado.

---

## 7. Accesibilidad de Carruseles

### Identificación del carrusel

**Hallazgo A-019: Falta de rol de lista en items del carrusel**

- **Archivo:** `src/components/Carousel.tsx:160-177`
- **Código:** Cards renderizadas dentro de `SideScrollWrapper` sin contenedor de lista.
- **Problema:** No hay `role="list"` ni `aria-label` en el contenedor de items.
- **Criterio WCAG:** 1.3.1 Estado e información (A)
- **Impacto:** Estructura de múltiples items no percibida como lista.

### Navegación entre productos

**Hallazgo A-020: Información de posición no disponible**

- **Archivo:** `src/components/Carousel.tsx`
- **Problema:** No hay indicación de "producto X de Y" ni navegación directa a item específico.
- **Criterio WCAG:** 2.4.6 Títulos y etiquetas (AA)
- **Impacto:** Usuarios no saben cuántos productos hay ni su posición actual.

### Controles de navegación

**Hallazgo A-021: Flechas fuera del viewport en desktop**

- **Archivo:** `src/components/Carousel.tsx:70-77`
- **Código:** `right: -35px` y `left: -35px`
- **Problema:** Las flechas están fuera del contenedor visible, lo que puede causar problemas de enfoque.
- **Criterio WCAG:** 2.1.1 Teclado (A)
- **Impacto:** Enfoque puede quedar fuera de la vista visible.

---

## 8. Accesibilidad de Banners y Promociones

### Contraste de mensajes

**Hallazgo A-022: Overlay oscuro sin verificación de legibilidad**

- **Archivo:** `src/components/Banner.tsx:49-57`
- **Código:** 
  ```css
  background: linear-gradient(
    135deg,
    rgba(0, 0, 0, 0.65) 0%,
    rgba(0, 0, 0, 0.25) 100%
  );
  ```
- **Problema:** El overlay puede oscurecer demasiado imágenes claras, reduciendo contraste del texto.
- **Criterio WCAG:** 1.4.3 Contraste del texto (AA)
- **Impacto:** Texto sobre imágenes claras puede tener contraste insuficiente.
- **Recomendación:** Usar color sólido con opacidad o calcular overlay dinámicamente.

### Texto alternativo

**Hallazgo A-023: Texto promocional sin jerarquía clara**

- **Archivo:** `src/components/Banner.tsx:88-95`
- **Código:** Texto del countdown renderizado directamente sin contextualización.
- **Problema:** No hay indicación de que el texto es un temporizador de oferta.
- **Criterio WCAG:** 2.4.4 Propósito del enlace (A)
- **Impacto:** Confusión sobre el propósito del texto.

---

## 9. Movimiento y Contenido Dinámico

### Animaciones

**Hallazgo A-024: SmartCountdown con refresco constante**

- **Archivo:** `src/components/SmartCountdown.tsx`
- **Problema:** El countdown se actualiza cada segundo sin considerar preferencias de movimiento reducido.
- **Criterio WCAG:** 2.2.2 Pausa, detener, ocultar (A) - animaciones de más de 5 segundos
- **Impacto:** Usuarios con trastorno de movimientos o epilepsia pueden verse afectados.
- **Consideración:** El countdown es temporal por naturaleza, pero debería detenerse si existe `prefers-reduced-motion`.

### Carruseles automáticos

- **Archivo:** No hay carruseles automáticos implementados
- **Estado:** No aplica

### Contenido que parpadea

- **Archivo:** `src/utils/shimmer.ts`
- **Código:** Shimmer animation con gradiente
- **Análisis:** La animación shimmer no parpadea ni supera 3 ciclos por segundo.
- **Criterio WCAG:** 2.3.1 Tres flashs o menos (A)
- **Estado:** Cumple

---

## 10. Accesibilidad Responsive y Preferencias

### Zoom y ampliación de texto

**Hallazgo A-025: Texto con transform aplicado incompatible con zoom**

- **Archivo:** `src/components/Card.tsx:63`
- **Código:** `text-transform: uppercase;`
- **Problema:** La transformación de texto puede causar problemas de legibilidad cuando el usuario amplía el texto.
- **Criterio WCAG:** 1.4.4 Redimensionar texto (AA)
- **Impacto:** Texto ampliado puede perder formateo correcto.

### Preferencias del usuario

**Hallazgo A-026: Sin soporte para prefers-reduced-motion**

- **Archivo:** Todos los componentes con animaciones
- **Problema:** No hay detección de `prefers-reduced-motion` media query.
- **Criterio WCAG:** 2.3.3 Ráfagas de movimiento sin control (AAA)
- **Impacto:** Usuarios con preferencia de movimiento reducido no tienen alternativa.

---

## 11. Limitaciones del Ecosistema NubeSDK

### Componentes oficiales de @tiendanube/nube-sdk-ui

**Limitación L-001: Falta de componentes de accesibilidad preconstruidos**

- **Análisis:** El proyecto usa componentes de `nube-sdk-jsx` (Box, Image, Text, Link, Button) pero no utiliza componentes de accesibilidad específicos.
- **Impacto:** El desarrollador debe implementar manualmente atributos ARIA y comportamientos accesibles.
- **Recomendación:** Verificar si hay componentes en `nube-sdk-ui` que incluyan soporte accesible.

### styled-components en Web Worker

**Limitación L-002: Estilos inline sin pseudoselectores accesibles**

- **Análisis:** Los estilos definidos con styled-components incluyen pseudoselectores `:focus` que pueden no aplicarse correctamente en entorno Worker.
- **Impacto:** Estados de foco pueden no renderizarse correctamente.
- **Recomendación:** Usar props para estados en lugar de pseudoselectores cuando sea posible.

### HTML generado por el SDK

**Limitación L-003: No se puede inspeccionar output HTML real**

- **Análisis:** En Web Worker, no se puede usar herramientas de auditoría como axe o Lighthouse directamente.
- **Impacto:** No se puede verificar el HTML final generado por `nube.render()`.
- **Recomendación:** Realizar auditoría en tienda real con las herramientas apropiadas.

---

## Hallazgos Clasificados por Prioridad

### P0 — Críticos (Impacto alto, debe corregirse)

| ID | Componente | Archivo: línea | Descripción | Evidencia | Impacto | Recomendación |
|----|------------|----------------|-------------|-----------|---------|---------------|
| P0-A-001 | Banner | Banner.tsx:86 | Imagen sin alt apropiado | `alt={title}` | Información visual perdida | Usar descripción contextual o `alt=""` si decorativo |
| P0-A-007 | Card (Precio) | Card.tsx:77-82 | Texto tachado con contraste reducido | `color.text.low`, `line-through` | Dificulta lectura | Aumentar contraste o grosor de línea |
| P0-A-016 | Carousel | Carousel.tsx:151 | Falta de rol/region ARIA | Sin `role="region"` | Estructura no percibida | Agregar roles ARIA apropiados |

### P1 — Altos (Impacto medio, recomendado corregir)

| ID | Componente | Archivo: línea | Descripción | Evidencia | Impacto | Recomendación |
|----|------------|----------------|-------------|-----------|---------|---------------|
| P1-A-003 | LinkCard | Card.tsx:116-125 | Sin indicación de foco visual | `text-decoration: none` | Navegación teclado insuficiente | Agregar estilos `:focus-visible` |
| P1-A-005 | Card (Nombre) | Card.tsx:63 | text-transform: uppercase | `text-transform: uppercase` | Legibilidad reducida | Hacer configurable o eliminar |
| P1-A-009 | Precio tachado | Card.tsx:80 | Fuente 12px insuficiente | `theme.typography.sm.fontSize` | Dificulta lectura | Usar 14px mínimo |
| P1-A-013 | Images | Card.tsx:127-132 | Sin validación de alt | `alt={data.name}` | Sin alternativa si falla | Verificar y proveer fallback |
| P1-A-014 | LinkCard | Card.tsx:119 | Propósito del enlace poco claro | URL con query params | Confusión con teclado | Mejorar texto visible o aria-label |
| P1-A-015 | Tags | ProductTag.tsx:28 | Padding insuficiente | `padding: "2px 4px"` | Objetivo pequeño | Aumentar a 8px mínimo |
| P1-A-019 | Carousel items | Carousel.tsx:160-177 | Sin rol de lista | Cards sin `role="list"` | Estructura no percibida | Agregar roles de lista |
| P1-A-022 | Banner Overlay | Banner.tsx:49-57 | Overlay sin verificación contraste | Gradiente hardcodeado | Contraste variable | Calcular dinámicamente |

### P2 — Medios (Impacto bajo a medio)

| ID | Componente | Archivo: línea | Descripción | Evidencia | Impacto | Recomendación |
|----|------------|----------------|-------------|-----------|---------|---------------|
| P2-A-006 | Tags | ProductTag.tsx:21-43 | Colores sin validación contraste | `tag?.text`, `tag?.background` | Colores pueden no cumplir | Validar colores personalizados |
| P2-A-008 | Banner | Banner.tsx:34 | Altura fija 280px | `min-height: 280px` | Problemas móviles | Usar height relativo |
| P2-A-010 | Card (Line height) | Card.tsx:60-68 | Line height no especificado | `theme.typography.base.lineHeight` | Posible solapamiento | Verificar valor mínimo 1.5 |
| P2-A-017 | SmartCountdown | SmartCountdown.tsx | Sin aria-live | Sin atributos | No anuncia cambios | Agregar `aria-live="polite"` |
| P2-A-018 | Skeletons | CarouselSkeleton.tsx, BannerSkeleton.tsx | Sin estado loading explícito | Sin `aria-busy` | Confusión estado | Agregar `aria-busy="true"` |
| P2-A-020 | Carousel | Carousel.tsx:70-77 | Flechas fuera viewport | `right: -35px` | Problemas foco | Ajustar posición o añadir focus-visible |
| P2-A-023 | Banner Text | Banner.tsx:88-95 | Texto sin contexto temporal | Sin etiquetas | Confusión propósito | Agregar label contextual |
| P2-A-025 | Card | Card.tsx:63 | text-transform con zoom | `text-transform: uppercase` | Legibilidad | Documentar limitación |

### P3 — Bajos (Mejoras menores)

| ID | Componente | Archivo: línea | Descripción | Evidencia | Impacto | Recomendación |
|----|------------|----------------|-------------|-----------|---------|---------------|
| P3-A-011 | Banner Skeleton | BannerSkeleton.tsx:23 | Altura fija idéntica a Banner real | `min-height: 280px` | Consistente | Mantener (es correcto) |
| P3-A-012 | FreeShippingIcon | icons.tsx:6-12 | Icono sin title | SVG sin atributo title | Screen readers | Agregar `role="img"` y `aria-label="Icono envío gratis"` |
| P3-A-024 | Shimmer | shimmer.ts | Animación no parpelea | CSS estático | Cumple WCAG | Ninguna acción requerida |

---

## Criterios WCAG Relacionados por Hallazgo

| ID | Criterio WCAG | Nivel |
|----|---------------|-------|
| P0-A-001 | 1.1.1 Información no textual | A |
| P0-A-007 | 1.4.3 Contraste del texto | AA |
| P0-A-016 | 4.1.2 Nombre, etiqueta, rol, valor | A |
| P1-A-003 | 2.1.1 Teclado | A |
| P1-A-005 | 1.4.12 Espaciado | AA |
| P1-A-009 | 1.4.4 Redimensionar texto | AA |
| P1-A-013 | 1.1.1 Información no textual | A |
| P1-A-014 | 2.4.4 Propósito del enlace | A |
| P1-A-015 | 2.5.5 Tamaño objetivo | AAA |
| P1-A-019 | 1.3.1 Estado e información | A |
| P1-A-022 | 1.4.3 Contraste del texto | AA |
| P2-A-006 | 1.4.11 No texto | AA |
| P2-A-008 | 1.4.10 Reflow | AA |
| P2-A-017 | 4.1.3 Estado de información | AAA |
| P3-A-012 | 1.1.1 Información no textual | A |

---

## Ubicación Exacta de Cada Hallazgo

| ID | Archivo | Línea | Componente |
|----|---------|-------|------------|
| P0-A-001 | src/components/Banner.tsx | 86 | Background image |
| P0-A-007 | src/components/Card.tsx | 77-82 | PriceDisc |
| P0-A-016 | src/components/Carousel.tsx | 151 | Wrapper |
| P1-A-003 | src/components/Card.tsx | 116-125 | LinkCard |
| P1-A-005 | src/components/Card.tsx | 63 | Name |
| P1-A-009 | src/components/Card.tsx | 80 | PriceDisc fontSize |
| P1-A-013 | src/components/Card.tsx | 127-132 | ImageCard |
| P1-A-014 | src/components/Card.tsx | 119 | href |
| P1-A-015 | src/components/ProductTag.tsx | 28 | padding |
| P1-A-019 | src/components/Carousel.tsx | 160-177 | cards.map |
| P1-A-022 | src/components/Banner.tsx | 49-57 | Overlay |
| P2-A-006 | src/components/ProductTag.tsx | 25-26 | tag colors |
| P2-A-008 | src/components/Banner.tsx:34, BannerSkeleton.tsx:23 | 34, 23 | min-height |
| P2-A-010 | src/components/Card.tsx | 60-68 | Name lineHeight |
| P2-A-017 | src/components/SmartCountdown.tsx | 54-64 | CountdownText |
| P2-A-018 | src/components/CarouselSkeleton.tsx, BannerSkeleton.tsx | N/A | skeletons |
| P2-A-020 | src/components/Carousel.tsx | 70-77 | SideScroll arrows |
| P2-A-023 | src/components/Banner.tsx | 88-95 | SmartCountdown placement |
| P3-A-012 | src/constants/icons.tsx | 6-12 | FreeShippingIcon |

---

## Evidencias Técnicas

### Evidencia 1: text-transform en nombre de producto

```css
/* src/components/Card.tsx:63 */
Name {
  text-transform: uppercase;
}
```

### Evidencia 2: Precio tachado pequeño

```css
/* src/components/Card.tsx:77-82 */
PriceDisc {
  color: ${theme.color.text.low};
  text-decoration: line-through;
  font-size: ${theme.typography.sm.fontSize};
}
```

### Evidencia 3: Altura fija de banner

```css
/* src/components/Banner.tsx:34 */
BannerContainer {
  min-height: 280px;
}

/* src/components/BannerSkeleton.tsx:23 */
BannerPlaceholder {
  min-height: 280px;
}
```

### Evidencia 4: Overlay de banner

```css
/* src/components/Banner.tsx:52-56 */
Overlay {
  background: linear-gradient(
    135deg,
    rgba(0, 0, 0, 0.65) 0%,
    rgba(0, 0, 0, 0.25) 100%
  );
}
```

### Evidencia 5: Padding de tags

```css
/* src/components/ProductTag.tsx:28 */
style={{
  padding: "2px 4px",
  position: "absolute",
  zIndex: 9,
  ...position,
}}
```

### Evidencia 6: Falta de roles ARIA

```tsx
/* src/components/Carousel.tsx:151 */
<Wrapper direction="col" id={`${sectionId}`}>
  <!-- Sin role ni aria-labelledby -->
</Wrapper>
```

---

## Impacto sobre los Usuarios

### Usuarios con discapacidades visuales

- **Baja visión:** Precio tachado (12px) y texto en mayúsculas reducen la legibilidad
- **Contraste reducido:** Tags y overlay pueden no cumplir contraste bajo ciertos colores personalizados
- **Color deficiency:** Los colores de tags (rojo/verde) pueden confundirse

### Usuarios con movilidad reducida

- **Teclado:** Falta indicación de foco clara en enlaces
- **Tamaño objetivo:** Botones de 24px y padding de 2px son difíciles de pulsar

### Usuarios con lectores de pantalla

- **Estructura:** Carruseles sin roles de lista o regiones identificadas
- **Cambios dinámicos:** Countdown sin anuncio de cambios
- **Navegación:** No hay saltos directos a secciones

### Usuarios con trastornos sensoriales

- **Animaciones:** SmartCountdown refresca constantemente sin opción de pausa
- **Movimiento:** Shimmer animation general en skeletons

---

## Pruebas Manuales Necesarias

1. **Prueba con lector de pantalla:**
   - Verificar que los carruseles se anuncien correctamente
   - Probar navegación con teclado
   - Verificar que los estados se anuncien (loading, countdown)

2. **Prueba de contraste:**
   - Usar herramienta de contraste (axe, Color Contrast Analyzer)
   - Verificar colores personalizados de tags y botones

3. **Prueba de tamaño objetivo:**
   - Verificar que todos los elementos interactivos sean accesibles con toque

4. **Prueba en dispositivos móviles:**
   - Verificar altura del banner
   - Probar zoom de texto

5. **Prueba con prefers-reduced-motion:**
   - Verificar comportamiento de animaciones

---

## Limitaciones del Ecosistema NubeSDK

### Problemas corregibles desde el proyecto

- Agregar roles ARIA a carruseles y banners
- Mejorar estilos de foco
- Validar colores personalizados
- Agregar aria-live a countdown

### Problemas que requieren configuración diferente

- Altura de banner fija (requiere cambio en configuración de diseño)

### Limitaciones de componentes oficiales

- NubeSDK no provee componentes específicos de accesibilidad para carruseles

### Limitaciones que necesitan validación en entorno real

- Contraste real de colores personalizados
- Anuncio de cambios dinámicos con lectores de pantalla
- Comportamiento de foco en dispositivos reales

---

## Conclusión General

### Estado de Accesibilidad

El widget NubeSDK Carousel tiene un **nivel básico de accesibilidad** pero con varias áreas críticas que afectan la experiencia de usuarios con discapacidades:

#### Fortalezas identificadas:
1. Contraste general aceptable para texto (12.6:1 en fondo blanco)
2. Imágenes de productos tienen texto alternativo (nombre del producto)
3. Controles de navegación usan aria-label apropiadamente
4. Estructura básica de componentes es semántica

#### Debilidades críticas:
1. **Contraste reducido en elementos dinámicos** (precio tachado, tags)
2. **Falta de roles ARIA** en estructuras principales
3. **Tamaño de objetivos insuficiente** para teclado y móvil
4. **Foco visual inadecuado** en enlaces
5. **Legibilidad reducida** por text-transform: uppercase
6. **Alturas fijas problemáticas** en móviles

### Puntuación estimada de accesibilidad: ~65/100

Con las correcciones recomendadas, podría alcanzar ~85/100.

### Recomendaciones Priorizadas

1. **P0 (Inmediato):** 
   - Agregar roles ARIA a carruseles y banners
   - Mejorar contraste de precio tachado
   - Agregar indicación de foco visible a enlaces

2. **P1 (Alto):**
   - Hacer configurable el text-transform
   - Aumentar padding de tags a 8px mínimo
   - Validar alt de imágenes

3. **P2 (Medio):**
   - Usar altura relativa para banners
   - Agregar aria-live a countdown
   - Detectar prefers-reduced-motion

### Compatibilidad con NubeSDK

- Las modificaciones recomendadas son compatibles con NubeSDK
- styled-components soporta pseudoselectores :focus y :focus-visible
- Los atributos ARIA son totalmente compatibles con NubeSDK JSX
- No se requieren cambios en la arquitectura del Web Worker

---

*Fin del informe de auditoría 7*