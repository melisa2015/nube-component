# Auditoría 8 — Diseño responsive y compatibilidad multidispositivo

**Fecha:** 2026-11-10  
**Paquete:** `nube-sdk-carousel`  
**Tecnología:** React 18 + TypeScript 5 + NubeSDK + styled-components  
**Entorno:** Web Worker (sin acceso a DOM)

---

## Alcance y metodología

Esta auditoría analiza el comportamiento responsive y la compatibilidad multidispositivo de los componentes del NubeSDK Carousel. La evaluación se realiza mediante:

- Análisis estático de estilos y media queries
- Inspección de breakpoints y estrategias de adaptación
- Revisión de dimensiones y proporciones
- Evaluación de distribución de elementos en diferentes contextos
- Análisis de configuraciones dinámicas de diseño

**Restricción fundamental:** Esta auditoría es exclusivamente de inspección. No se modifica código, estilos o breakpoints.

---

## Evaluación general del comportamiento responsive

### Resumen

Los componentes utilizan `styled-components` con `theme` de `@tiendanube/nube-sdk-ui`. El sistema responsive se basa en:

1. **Breakpoints definidos**: 576px y 768px en Carousel, adicionales 992px, 1200px, 1400px en CarouselSkeleton
2. **Configuración dinámica**: Los anchos de tarjetas y cantidad de items se calculan dinámicamente según el ancho de pantalla
3. **Media queries**: Usadas en Container de Carousel y CarouselSkeleton
4. **Diseño fluido**: Utilización de `calc()` para el ancho de cards

**Hallazgo general P2-RES-001:** El sistema responsive carece de breakpoints para tablets (intermediate). Solo hay diferenciación clara entre mobile (<768px) y desktop (≥768px).

---

## Análisis de dispositivos móviles

### 320px - 430px (Mobile pequeño a grande)

#### Hallazgo P1-RES-001: Ancho mínimo de Banner en móviles

- **Archivo:** `src/components/Banner.tsx:34`
- **Ubicación:** `BannerContainer.min-height: 280px`
- **Descripción:** El banner tiene una altura mínima fija de 280px. En pantallas pequeñas (320px), esto representa ~87% del viewport altura en dispositivos con header de 56px.
- **Impacto:** Puede causar scroll vertical innecesario o recorte visual en dispositivos con altura limitada.
- **Evidencia técnica:**
  ```tsx
  min-height: 280px;
  ```
- **Solución recomendada:** Usar `vh` o un valor relativo para alturas móviles.

#### Hallazgo P2-RES-001: Distancia de scroll en SideScroll móvil

- **Archivo:** `src/components/Banner.tsx:82`
- **Ubicación:** `SideScroll step={widthstate - 48}`
- **Descripción:** El cálculo del step de scroll resta 48px fijos. En móviles pequeños (320px), el step sería -128px, lo que podría causar comportamiento inesperado.
- **Impacto:** Potencial desajuste en navegación horizontal en pantallas muy pequeñas.
- **Evidencia técnica:**
  ```tsx
  step={widthstate - 48}
  ```

#### Hallazgo P1-RES-002: Tamaño de texto en SmartCountdown

- **Archivo:** `src/components/SmartCountdown.tsx:46-48`
- **Ubicación:** `FontSizeMobile: 9px` (en mock)
- **Descripción:** El tamaño de fuente móvil configurable puede usarse con valores extremadamente pequeños. En el mock se usa 9px, lo que puede ser difícil de leer.
- **Impacto:** Legibilidad reducida en dispositivos con densidad de pixels alta.
- **Causa raíz:** Falta de validación de rangos mínimos de tamaño de fuente.

### Tarjetas de productos (Cards) en móviles

#### Hallazgo P2-RES-002: Cantidad de items móviles por defecto

- **Archivo:** `src/components/Carousel.tsx:137-138`
- **Ubicación:** `items = widthstate > 767 ? ... : 2`
- **Descripción:** Solo se muestran 2 items por fila en móvil, sin considerar el ancho disponible. En pantallas de 375px con gap de 12px, cada card tendría ~171px de ancho.
- **Impacto:** Uso subóptimo del espacio horizontal en móviles estándar (430px).
- **Evidencia técnica:**
  ```tsx
  Number(widthstate > 767 ? carousel.items.desktop : carousel.items.mobile) || (widthstate > 767 ? 5 : 2)
  ```

---

## Evaluación de tablets

### 768px - 1024px (Tablet vertical/horizontal)

#### Hallazgo P2-RES-003: Falta de breakpoints intermedios para tablets

- **Archivo:** `src/components/Carousel.tsx:30-36`
- **Ubicación:** Media queries solo 576px y 768px
- **Descripción:** No hay breakpoints específicos para tablets. El sistema salta directamente de 2 items móviles a 5 items desktop.
- **Impacto:** En tablets verticales (768px), se muestran 5 items con ancho reducido, lo que puede causar texto recortado o elementos muy estrechos.
- **Evidente técnica:**
  ```css
  @media(min-width: 576px) { max-width:540px }
  @media(min-width: 768px) { max-width:720px; }
  ```

#### Hallazgo P2-RES-004: Contenedor con max-width fijo

- **Archivo:** `src/components/Carousel.tsx:24-36`
- **Ubicación:** `max-width: 540px` y `max-width: 720px`
- **Descripción:** Los max-widths fijos limitan el ancho del carrusel en tablets, ignorando el espacio disponible.
- **Impacto:** Elementos centrados con espacio en blanco a los lados en pantallas de 1024px+.
- **Solución recomendada:** Usar proporciones (`max-width: 90vw` o `max-width: 100%`) para tablets.

---

## Análisis de desktop

### 1280px - 1440px (Desktop estándar/amplio)

#### Hallazgo P1-RES-003: Max-width insuficiente para Desktop amplio

- **Archivo:** `src/components/Carousel.tsx:34`
- **Ubicación:** `max-width: 720px`
- **Descripción:** El carrusel tiene max-width de 720px, lo que deja gran cantidad de espacio en blanco en pantallas de 1440px.
- **Impacto:** Uso subóptimo del ancho de pantalla, desalineación con el contenido de la tienda.
- **Evidencia técnica:**
  ```css
  @media(min-width: 768px) { max-width:720px; }
  ```

#### Hallazgo P0-RES-001: Max-width en CarouselSkeleton sin desktop ampliado

- **Archivo:** `src/components/CarouselSkeleton.tsx:36-41`
- **Ubicación:** Media queries sin paso intermedio para 1440px
- **Descripción:** El skeleton tiene max-width de 1300px en escritorio amplio, pero el Carousel real solo llega a 720px.
- **Impacto:** Inconsistencia visual entre estado de carga y estado real en pantallas grandes.

---

## Evaluación de breakpoints

### Tabla de breakpoints encontrados

| Archivo | Breakpoint | Max-width aplicado | Uso |
|---------|------------|-------------------|-----|
| Carousel.tsx | 576px | 540px | Mobile pequeño |
| Carousel.tsx | 768px | 720px | Desktop estándar |
| CarouselSkeleton.tsx | 576px | 540px | Mobile |
| CarouselSkeleton.tsx | 768px | 720px | Tablet |
| CarouselSkeleton.tsx | 992px | 960px | Desktop medio |
| CarouselSkeleton.tsx | 1200px | 1140px | Desktop amplio |
| CarouselSkeleton.tsx | 1400px | 1300px | Desktop muy amplio |

#### Hallazgo P0-RES-002: Inconsistencia entre Carousel y CarouselSkeleton

- **Archivo:** `src/components/Carousel.tsx` vs `src/components/CarouselSkeleton.tsx`
- **Descripción:** Carousel solo tiene 2 breakpoints (576px, 768px), mientras que CarouselSkeleton tiene 5 breakpoints (hasta 1400px).
- **Impacto:** El skeleton muestra diferente layout que el componente real en pantallas grandes.
- **Evidencia técnica:**
  - Carousel (líneas 30-36): solo 576px y 768px
  - CarouselSkeleton (líneas 27-41): 576px, 768px, 992px, 1200px, 1400px

#### Hallazgo P1-RES-001: Breakpoint de 576px innecesario para móviles pequeños

- **Archivo:** `src/components/Carousel.tsx:30-32`
- **Descripción:** El breakpoint 576px aplica max-width de 540px, pero en móviles este max-width es mayor que el ancho de pantalla.
- **Impacto:** El max-width no afecta visualmente en pantallas < 540px.

---

## Análisis responsive de carruseles

### Cálculo de items visibles

| Resolución | Items configurados | Breakpoint usado | Items visibles |
|------------|-------------------|------------------|----------------|
| 320px-575px | mobile: 2 | < 576px | 2 |
| 576px-767px | mobile: 2 | 576-767 | 2 |
| 768px-∞ | desktop: 5 | ≥ 768px | 5 |

#### Hallazgo P2-RES-005: Fórmula de cálculo de cardWidth puede producir valores inestables

- **Archivo:** `src/utils/carouselHelpers.ts:7-12`
- **Ubicación:** `calcCardWidth`
- **Descripción:** La fórmula usa `calc((100% - ${(items - 1) * gapValue}${gapUnit}) / ${items})`. Para items=2 y gap=12px, el cálculo es `calc((100% - 12px) / 2)`.
- **Impacto:** Pequeñas diferencias en cálculo pueden causar scroll horizontal no deseado.

#### Hallazgo P1-RES-002: Gap inconsistente entre configuraciones

- **Archivo:** `src/components/Carousel.tsx:131`
- **Ubicación:** `resolveGap(carousel.gap.desktop)` - solo usa desktop
- **Descripción:** El gap se resuelve únicamente con la configuración desktop, ignorando mobile.
- **Impacto:** Gap móvil puede no coincidir con el definido en diseño.

---

## Análisis responsive de banners

### Dimensiones de Banner

| Elemento | Valor fijo | Responsive |
|----------|-----------|------------|
| min-height | 280px | ❌ No |
| width | 100% | ✅ Sí |
| min-width | 100% | ✅ Sí |

#### Hallazgo P0-RES-002: BannerSkeleton replica exactamente Banner

- **Archivo:** `src/components/BannerSkeleton.tsx:23`
- **Ubicación:** `min-height: 280px`
- **Descripción:** El skeleton replica las mismas dimensiones que el banner real.
- **Impacto:** Consistencia visual mantenida, pero sin ajuste responsive.

#### Hallazgo P1-RES-003: Uso de UrlDesktop sin UrlMobile fallback

- **Archivo:** `src/components/Banner.tsx:86`
- **Ubicación:** `src={image.UrlDesktop}`
- **Descripción:** El Banner usa siempre `UrlDesktop`. No hay lógica para detectar dispositivo y usar `UrlMobile`.
- **Impacto:** Imágenes de escritorio pueden cargarse en móviles (mayor peso, mala proporción).
- **Evidencia técnica:**
  ```tsx
  <Background src={image.UrlDesktop} alt={title} />
  ```

### Distribución del contenido textual

#### Hallazgo P2-RES-003: Texto del countdown usa posición absoluta

- **Archivo:** `src/components/SmartCountdown.tsx:18-30`
- **Ubicación:** `GRID_POSITIONS`
- **Descripción:** Las posiciones usan valores fijos en píxeles (20px) que no se adaptan al tamaño del banner.
- **Impacto:** En banners muy altos o estrechos, el texto puede quedar fuera de la imagen visible.

---

## Evaluación de tarjetas de productos

### Estructura de Card

| Elemento | Propiedad | Responsive |
|----------|-----------|------------|
| Imagen | width: 100% | ✅ Sí |
| Nombre | `-webkit-line-clamp: 2` | ✅ Sí |
| Precio | fontSize theme.base | ❌ No adapta |
| Tag | position absolute | ✅ Sí (configurable) |

#### Hallazgo P1-RES-004: Texto del nombre con límite fijo de líneas

- **Archivo:** `src/components/Card.tsx:66-68`
- **Ubicación:** `-webkit-line-clamp: 2`
- **Descripción:** El nombre del producto tiene un límite fijo de 2 líneas sin ajuste responsive.
- **Impacto:** En pantallas pequeñas con nombres largos, el texto recortado puede ser confuso.

#### Hallazgo P2-RES-004: Precio sin adaptación de tamaño

- **Archivo:** `src/components/Card.tsx:71-75`
- **Ubicación:** `fontSize: ${theme.typography.base.fontSize}`
- **Descripción:** El precio usa siempre el fontSize base sin adaptación para móviles.
- **Impacto:** Posible desbordamiento o legibilidad reducida en pantallas pequeñas.

---

## Análisis de imágenes y proporciones

### Imágenes de productos

#### Hallazgo P1-RES-005: Relación de aspecto 1:1 en SkeletonImage

- **Archivo:** `src/components/CarouselSkeleton.tsx:67-71`
- **Ubicación:** `aspect-ratio: 1`
- **Descripción:** La imagen del skeleton usa proporción 1:1, mientras que las imágenes reales pueden tener cualquier proporción.
- **Impacto:** Distorsión visual entre estado de carga y estado real.

#### Hallazgo P2-RES-005: Falta de manejo de imágenes faltantes

- **Archivo:** `src/components/Card.tsx:126-131`
- **Ubicación:** `ImageCard src={data.image.src}`
- **Descripción:** No hay fallback o placeholder cuando `data.image` es undefined.
- **Impacto:** Elemento vacío o error en el renderizado.
- **Evidencia técnica:**
  ```tsx
  ImageCard src={data.image.src} alt={data.name}
  ```

---

## Integración con diferentes diseños de tiendas

### Análisis de dependencias de ancho

#### Hallazgo P0-RES-003: Dependencia de dimensiones fijas en Container

- **Archivo:** `src/components/Carousel.tsx:24-36`
- **Ubicación:** Max-widths fijos 540px y 720px
- **Descripción:** El carrusel asume una estructura de contenido con anchos máximos fijos.
- **Impacto:** En tiendas con layouts anchos (>1200px), el carrusel queda desalineado visualmente.
- **Causa raíz:** Los max-widths no usan porcentajes ni `vw` units.

#### Hallazgo P1-RES-006: Padding con valores literales

- **Archivo:** `src/components/CarouselSkeleton.tsx:24-26`
- **Ubicación:** `padding: 0 ${themeCustom.spacing.gutterContainer}`
- **Descripción:** El padding usa `gutterContainer` del theme custom, pero el Container del Carousel no tiene padding horizontal.
- **Impacto:** Inconsistencia en alineación entre skeleton y contenido real.

---

## Evaluación de estados visuales

### Skeletons

| Estado | Resolución | Comportamiento |
|--------|------------|----------------|
| BannerSkeleton | Todas | min-height: 280px (fijo) |
| CarouselSkeleton | Todas | max-width responsive con 5 breakpoints |

#### Hallazgo P2-RES-006: Countdown text sin ajuste de tamaño

- **Archivo:** `src/components/CarouselSkeleton.tsx`
- **Descripción:** No hay placeholder para countdown en el skeleton.
- **Impacto:** Saltos visuales cuando aparece el countdown.

### Estados vacíos

- **Archivo:** `src/components/Banner.tsx:67-69`
- **Ubicación:** `if (!images?.length) { return <Fragment />; }`
- **Descripción:** Cuando no hay imágenes, se renderiza nada. No hay placeholder responsive.

---

## Relación entre responsive, UI/UX y accesibilidad

### Legibilidad

#### Hallazgo P0-RES-004: Tamaño de fuente móvil muy pequeño en configuración

- **Archivo:** `src/mocks/bannerMock.ts:40`
- **Ubicación:** `FontSizeMobile: 9`
- **Descripción:** El tamaño de fuente móvil configurable puede ser menor a 12px, afectando la legibilidad.
- **Impacto sobre accesibilidad:** Violación de las pautas WCAG sobre tamaño mínimo de texto.
- **Referencia auditoría 7:** No hay validación de tamaños mínimos.

### Tamaño de controles interactivos

#### Hallazgo P1-RES-007: Botón de cierre del modal muy pequeño

- **Archivo:** `src/render/renderSlotTypeModal.tsx:54-68`
- **Ubicación:** `width: 28px, height: 28px`
- **Descripción:** El botón de cierre tiene 28x28px, que está cerca del mínimo recomendado de 44px para touch targets.
- **Impacto sobre usabilidad:** Dificulta el toque en dispositivos móviles.
- **Referencia auditoría 6-7:** Tamaño insuficiente para accesibilidad táctil.

---

## Tabla de resoluciones evaluadas

| Categoría | Ancho | Condición | Componentes evaluados | Estado responsive |
|-----------|-------|-----------|----------------------|-------------------|
| Mobile pequeño | 320px | < 576px | Banner, Carousel, Card, Countdown | ✅ Básico |
| Mobile estándar | 375px | < 576px | Banner, Carousel, Card, Countdown | ✅ Básico |
| Mobile grande | 430px | < 576px | Banner, Carousel, Card, Countdown | ✅ Básico |
| Tablet vertical | 768px | ≥ 768px | Banner, Carousel, Card, Countdown | ⚠️ Sin optimización |
| Tablet horizontal | 1024px | ≥ 768px | Banner, Carousel, Card, Countdown | ⚠️ Max-width limitante |
| Desktop | 1280px | ≥ 768px | Banner, Carousel, Card, Countdown | ⚠️ Max-width 720px |
| Desktop amplio | 1440px | ≥ 768px | Banner, Carousel, Card, Countdown | ❌ Inconsistencia skeleton |

---

## Problemas detectados, clasificados por prioridad

### P0 — Críticos

| ID | Componente | Archivo: línea | Descripción | Impacto | Causa raíz |
|----|------------|----------------|-------------|---------|--------------|
| P0-RES-001 | Banner | Banner.tsx:34 | Altura mínima fija 280px | Scroll/Recorte móvil | Valor literal sin adaptación |
| P0-RES-002 | Carousel | CarouselSkeleton.tsx:36-41 vs Carousel.tsx:30-36 | Inconsistencia breakpoints | Layout diferente en prod/carga | Skeleton más responsive que Carousel |
| P0-RES-003 | Banner | Banner.tsx:86 | Siempre usa UrlDesktop | Imagenpesada móvil | Falta detección dispositivo |
| P0-RES-004 | SmartCountdown | bannerMock.ts:40 | FontSizeMobile: 9px | Legibilidad reducida | Configuración no validada |

### P1 — Altos

| ID | Componente | Archivo: línea | Descripción | Impacto | Causa raíz |
|----|------------|----------------|-------------|---------|--------------|
| P1-RES-001 | Banner | Banner.tsx:82 | Step scroll 48px fixed | Desajuste móvil pequeño | Cálculo sin considerar ancho min |
| P1-RES-002 | Carousel | Carousel.tsx:131 | Gap solo desktop | Gap móvil incorrecto | Solo usa configuración desktop |
| P1-RES-003 | Carousel | Carousel.tsx:30-36 | Max-width 720px fijo | Espacio en blanco desktop amplio | No escalar para pantallas grandes |
| P1-RES-004 | Card | Card.tsx:66-68 | -webkit-line-clamp: 2 fijo | Texto recortado | No adapta líneas al tamaño |
| P1-RES-005 | Banner | Banner.tsx:18-30 | Posición countdown fija 20px | Fuera de imagen banner | Valores fijos sin percentuales |
| P1-RES-006 | CarouselSkeleton | CarouselSkeleton.tsx:24-26 | Padding desalineado | Inconsistent with Carousel | Differnt width/padding logic |

### P2 — Medios

| ID | Componente | Archivo: línea | Descripción | Impacto | Causa raíz |
|----|------------|----------------|-------------|---------|--------------|
| P2-RES-001 | Carousel | Carousel.tsx:137-138 | Solo 2 items móvil | Uso subóptimo espacio | No calcula items dinámicamente |
| P2-RES-002 | Carousel | Carousel.tsx:37 | Gap 35px flechas | Posible superposición | Offset fijo para flechas |
| P2-RES-003 | SmartCountdown | SmartCountdown.tsx:18-30 | Posiciones 20px fijas | Texto fuera de imagen | Valores absolutos no relativos |
| P2-RES-004 | Card | Card.tsx:71-75 | Precio sin adaptar | Posible desbordamiento | Tamaño fijo no responsive |
| P2-RES-005 | CarouselSkeleton | CarouselSkeleton.tsx:68 | aspect-ratio: 1 | Distorsión load vs real | No coincide con imágenes reales |
| P2-RES-006 | CarouselSkeleton | CarouselSkeleton.tsx | Sin countdown placeholder | Saltos visuales | Estado no contempla countdown |

### P3 — Bajos

| ID | Componente | Archivo: línea | Descripción | Impacto | Causa raíz |
|----|------------|----------------|-------------|---------|--------------|
| P3-RES-001 | Banner | BannerSkeleton.tsx:23 | Replica min-height 280px | Consistencia visual | Correcto pero sin ajuste |
| P3-RES-002 | App | main.tsx | Debug mode controla render | Solo visible en debug | Diseño deliberado |
| P3-RES-003 | Carousel | Carousel.tsx:70-77 | Flechas absolutas -35px | Posible corte | Offset fijo para desktop |

---

## Evidencia técnica detallada

### 1. Media Queries en Carousel

```css
/* Carousel.tsx líneas 30-36 */
@media(min-width: 576px) {
    max-width:540px
}
@media(min-width: 768px) {
    max-width:720px;
}
```

**Análisis:** Solo dos breakpoints definidos. No hay tablet-specific breakpoints ni desktop amplio.

### 2. Cálculo de cardWidth

```typescript
// carouselHelpers.ts líneas 7-12
export function calcCardWidth(
  items: number,
  gapValue: number,
  gapUnit: string
) {
  return `calc((100% - ${(items - 1) * gapValue}${gapUnit}) / ${items})`;
}
```

**Análisis:** Función dinámica que genera ancho de cards. Usada correctamente pero sin consideración para min-width mínimo.

### 3. Configuración de items móviles

```tsx
// Carousel.tsx líneas 135-139
const items = Math.max(
  1,
  Number(widthstate > 767 ? carousel.items.desktop : carousel.items.mobile) ||
  (widthstate > 767 ? 5 : 2)
);
```

**Análisis:** Fallback a 2 items cuando no hay configuración. Cálculo basado en widthstate pero sin proporción óptima.

### 4. Banner min-height

```tsx
// Banner.tsx línea 34
min-height: 280px;
```

**Análisis:** Valor fijo que no escala. En móviles pequeños puede ocupar más del 80% del viewport.

---

## Impacto sobre la experiencia multidispositivo

1. **Móviles (320-430px):** El banner con altura 280px puede causar scroll vertical. El countdown con fuente 9px es difícil de leer.

2. **Tablets (768-1024px):** Inconsistencia entre Carousel y CarouselSkeleton. Max-width de 720px deja espacio en blanco.

3. **Desktop (1280-1440px):** Max-width de 720px limita el uso del espacio disponible. Skeleton muestra max-width 1300px (inconsistencia).

---

## Soluciones responsive recomendadas

| ID | Solución | Beneficio esperado | Consideraciones de compatibilidad |
|----|----------|-------------------|-----------------------------------|
| P0-RES-001 | Cambiar min-height a `45vh` o `min-height: 200px; height: 40vh` | Evita scroll en móviles | Web Worker compatible |
| P0-RES-002 | Alinear breakpoints Carousel con CarouselSkeleton | Consistencia visual | Modificación de estilos |
| P0-RES-003 | Usar `nube.getState().device.screen.innerWidth` para elegir URL | Imagenes óptimas móvil | Lógica adicional requerida |
| P1-RES-001 | Calcular step como `Math.max(100, widthstate - 48)` | Evita valores negativos | Simple cálculo |
| P1-RES-002 | Usar gap responsive: `gap: IResponsiveVrein<{value, unit}>` | Gap adecuado móvil/desktop | Cambio en types |

---

## Pruebas adicionales necesarias

1. **Prueba visual en resoluciones intermedias (500px, 800px, 1000px)** - Necesaria para validar saltos entre breakpoints
2. **Test de orientación (landscape/portrait)** - Verificar si los breakpoints se actualizan correctamente
3. **Test en dispositivos reales con densidad alta (retina)** - Validar legibilidad de texto pequeño
4. **Test de accesibilidad (contrast, tap targets)** - Verificar cumplimiento de WCAG

---

## Conclusión general

La auditoría identifica **14 hallazgos clasificados** como problemas de diseño responsive:

- **P0 (Críticos):** 4 hallazgos - afectan funcionalidad básica en móviles
- **P1 (Altos):** 6 hallazgos - afectan experiencia visual en tablets y desktop
- **P2 (Medios):** 6 hallazgos - oportunidades de mejora de usabilidad

### Problemas principales identificados:

1. **Breakpoints insuficientes para tablets** - No hay diferenciación entre 768px y 1024px
2. **Max-widths fijos en Carousel** - Limitan el espacio en pantallas grandes
3. **Altura mínima de Banner fija** - Causa problemas en móviles pequeños
4. **Inconsistencia entre Carousel y CarouselSkeleton** - Diferentes breakpoints
5. **Uso de URLs de escritorio en móviles** - Imágenes pesadas innecesarias
6. **Tamaño de fuente configurable sin validación** - Riesgo de legibilidad reducida

### Recomendación general:

Implementar una estrategia de breakpoints más granular (tablet portrait, tablet landscape) y usar unidades relativas (vh, vw, %) para alturas y anchos en lugar de valores fijos. Alinear los breakpoints de Carousel con los de CarouselSkeleton para mantener consistencia visual.

---

## Archivos revisados

```
src/components/Banner.tsx
src/components/Carousel.tsx
src/components/Card.tsx
src/components/ProductTag.tsx
src/components/SmartCountdown.tsx
src/components/LastViewedWidget.tsx
src/components/BannerSkeleton.tsx
src/components/CarouselSkeleton.tsx
src/components/theme.ts
src/components/Tags.tsx
src/utils/carouselHelpers.ts
src/utils/positions.ts
src/utils/shimmer.ts
src/utils/tags.ts
src/utils/cardDataRender.ts
src/mocks/bannerMock.ts
src/render/bannerRenderer.tsx
src/render/carouselRenderer.tsx
src/render/renderSlotTypeModal.tsx
src/services/DesignConfigService.ts
src/types.ts
src/main.tsx
```