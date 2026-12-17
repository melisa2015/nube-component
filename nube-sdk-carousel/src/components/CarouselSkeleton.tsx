import { Box, Column, Fragment } from "@tiendanube/nube-sdk-jsx";
import { styled, theme } from "@tiendanube/nube-sdk-ui";
import { shimmerCss } from "../utils/shimmer";
import { resolveGap, calcCardWidth } from "../utils/carouselHelpers";
import type { NubeSDK, SizeUnit } from "@tiendanube/nube-sdk-types";
import type { ISaveDesignPayloadVrein } from "../types";

interface Props {
  key: string;
  nube: NubeSDK;
  sectionId: string;
  variant?: "carousel" | "banner";
  showTitle?: boolean;
  items?: { desktop: number; mobile: number };
  gap?: { value: number; unit: "px" | "em" | "rem" };
  settings?: ISaveDesignPayloadVrein;
}

// Mismo Container que en components/Carousel.tsx: sin paddings propios,
// la separación título/carrusel la da el `gap` del contenedor. El max-width
// espeja el step del banner (widthstate - 48): 100% del slot menos 48px de
// holgura lateral, centrado con margin: 0 auto.
const Container = styled(Box)`
  max-width: calc(100% - 48px);
  margin: 0 auto;
  position: relative;
  gap: 32px;
  align-items: flex-start;
`;

const TitleBar = styled(Box)`
  width: 100%;
  max-width: 50%;
  height: 22px;
  border-radius: ${theme.border.radius};
  ${shimmerCss}
`;

// Fila del skeleton: Box hijo directo del Container, mismo canal que el
// TitleBar (su width: 100% sí resuelve contra el Container). No se usa
// SideScroll: un placeholder no necesita flechas ni scroll, y el track
// interno del host dejaba el % de las SkeletonCard sin ancho definido
// contra el cual resolverse (las cards skeleton no tienen ancho intrínseco
// que termine la cadena, a diferencia de las cards reales con imagen/texto).
const SkeletonRow = styled(Box)`
  width: 100%;
  display: flex;
  flex-wrap: nowrap;
  overflow: hidden;
`;

// Mismos tokens de borde/fondo que LinkCard en components/Card.tsx. Es Box
// (no Column) con el flex-col por CSS: así el style.width calc() se aplica
// por el mismo canal que el resto de los Box del skeleton.
const SkeletonCard = styled(Box)`
  display: flex;
  flex-direction: column;
  position: relative;
  flex: 0 0 auto;
  background: ${theme.color.main.background};
  border: 1px solid ${theme.box.border.color};
  border-radius: ${theme.box.border.radius};
  overflow: hidden;
`;

const SkeletonImage = styled(Box)`
  aspect-ratio: 1;
  width: 100%;
  ${shimmerCss}
`;

// Paddings/gap literales, equivalentes a los de InfoCard en Card.tsx
// (16px arriba, 8px abajo) más el inset lateral del placeholder (8px).
const SkeletonInfo = styled(Column)`
  padding-top: 16px;
  padding-bottom: 8px;
  padding-left: 8px;
  padding-right: 8px;
  gap: 8px;
`;

const SkeletonLine = styled(Box)`
  height: 14px;
  border-radius: 2px;
  ${shimmerCss}
`;

// Mismas dimensiones que BannerContainer en components/Banner.tsx (sin
// max-width propio: el banner real ocupa el 100% del slot).
const BannerSkeletonBox = styled(Box)`
  position: relative;
  width: 100%;
  min-width: 100%;
  min-height: 280px;
  border-radius: ${theme.border.radius};
  overflow: hidden;
  flex-shrink: 0;
  ${shimmerCss}
`;
/**
 * Placeholder mostrado en un slot mientras se resuelve la configuración
 * y los productos del carrusel (fetch de diseño + slider + productos),
 * o mientras se resuelve un banner (fetch a /smartimage/tracking/public).
 *
 * variant="banner" siempre renderiza una única card grande, sin importar
 * cuántas imágenes termine trayendo el banner real.
 */
export function CarouselSkeleton({
  key,
  nube,
  sectionId,
  variant = "carousel",
  showTitle = true,
  items,
  gap,
  settings
}: Props) {
  if (variant === "banner") {
    return <BannerSkeletonBox id={`skeleton-${sectionId}`} />;
  }
  const state = nube.getState();
  const widthstate = state.device.screen.innerWidth;
  const isDesktop = widthstate > 767;
  const settingsCarousel = settings?.settings?.carousel;

  // Misma derivación de items/gap que en components/Carousel.tsx: items
  // desde settings.carousel.items (fallback 5/2) y gap desde gap.desktop.
  // Precedencia: props explícitas items/gap > settings > defaults (4/2, 12px).
  const settingsItems = settingsCarousel
    ? Math.max(
        1,
        Number(isDesktop ? settingsCarousel.items.desktop : settingsCarousel.items.mobile) ||
          (isDesktop ? 5 : 2)
      )
    : undefined;
  const count = items
    ? Math.max(1, Number(isDesktop ? items.desktop : items.mobile) || (isDesktop ? 4 : 2))
    : settingsItems ?? (isDesktop ? 4 : 2);

  const gapSource = gap ?? settingsCarousel?.gap?.desktop ?? { value: 12, unit: "px" };
  const { value: gapvalue, unit: gapunit } = resolveGap(gapSource);
  const cardWidth = calcCardWidth(count, gapvalue, gapunit);
  const placeholders = Array.from({ length: count });

  // Misma sanitización de unidad que en components/Carousel.tsx.
  const ALLOWED_UNITS: readonly SizeUnit[] = ["em", "rem", "px", "%"];
  const safeUnit: SizeUnit = ALLOWED_UNITS.includes(gapunit as SizeUnit)
    ? (gapunit as SizeUnit)
    : "px";

  return (
    <Container direction="col" id={`skeleton-${sectionId}`} key={`skeleton-${key}`} width="100%">
      {showTitle ? <TitleBar /> : <Fragment />}

      <SkeletonRow direction="row" width="100%" gap={`${gapvalue}${safeUnit}`}>
        {placeholders.map((_, index) => (
          <SkeletonCard
            key={`skeleton-card-${index}`}
            style={{ width: cardWidth }}
          >
            <SkeletonImage />
            <SkeletonInfo>
              <SkeletonLine style={{ width: "90%" }} />
              <SkeletonLine style={{ width: "60%" }} />
              <SkeletonLine style={{ width: "40%" }} />
            </SkeletonInfo>
          </SkeletonCard>
        ))}
      </SkeletonRow>
    </Container>
  );
}