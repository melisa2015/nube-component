import { Box, Column, Fragment, SideScroll } from "@tiendanube/nube-sdk-jsx";
import { styled, theme } from "@tiendanube/nube-sdk-ui";
import { themeCustom } from "./theme";
import { shimmerCss } from "../utils/shimmer";
import { resolveGap, calcCardWidth } from "../utils/carouselHelpers";
import type { NubeSDK } from "@tiendanube/nube-sdk-types";

interface Props {
  key: string;
  nube: NubeSDK;
  sectionId: string;
  variant?: "carousel" | "banner";
  showTitle?: boolean;
  items?: { desktop: number; mobile: number };
  gap?: { value: number; unit: "px" | "em" | "rem" };
}

const Container = styled(Box)`
  border: 1px solid ${theme.border.color};
  id: ContainerSkeleton;
  max-width: 100%;
  margin: 0 auto;
  position: relative;
  padding: 0 ${themeCustom.spacing.gutterContainer};
  padding-top: ${themeCustom.spacing.s4};
  padding-bottom: ${themeCustom.spacing.s4};
  @media (min-width: 576px) {
    max-width: 540px;
  }
  @media (min-width: 768px) {
    max-width: 720px;
  }
  @media (min-width: 992px) {
    max-width: 960px;
  }
  @media (min-width: 1200px) {
    max-width: 1140px;
  }
  @media (min-width: 1400px) {
    max-width: 1300px;
  }
`;

const TitleBar = styled(Box)`
  width: 220px;
  max-width: 50%;
  height: 22px;
  border-radius: ${themeCustom.radius.small};
  margin-bottom: ${themeCustom.spacing.base};
  ${shimmerCss}
`;

const SideScrollCustom = styled(SideScroll)`
  width: 100%;
  display: flex !important;
  flex-wrap: nowrap !important;
  overflow-x: auto !important;
`;

const SkeletonCard = styled(Column)`
  flex: 0 0 auto;
  border-radius: ${theme.border.radius};
  overflow: hidden;
  border: 1px solid ${theme.border.color};
`;

const SkeletonImage = styled(Box)`
  aspect-ratio: 1;
  width: 100%;
  ${shimmerCss}
`;

const SkeletonInfo = styled(Column)`
  padding-top: ${themeCustom.spacing.base};
  padding-bottom: ${themeCustom.spacing.s2};
  padding-left: ${themeCustom.spacing.s2};
  padding-right: ${themeCustom.spacing.s2};
  gap: ${themeCustom.spacing.s2};
`;

const SkeletonLine = styled(Box)`
  height: 14px;
  border-radius: 2px;
  ${shimmerCss}
`;

// Mismas dimensiones que BannerContainer en components/Banner.tsx (sin
// max-width propio: el banner real ocupa el 100% del slot).
const BannerSkeletonBox = styled(Box)`
  id: BannerSkeletonBox;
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
  items = { desktop: 4, mobile: 2 },
  gap = { value: 12, unit: "px" }
}: Props) {
  if (variant === "banner") {
    return <BannerSkeletonBox id={`skeleton-${sectionId}`} />;
  }
  const state = nube.getState();
  const widthstate = state.device.screen.innerWidth;
  const count = widthstate > 767 ? items.desktop : items.mobile;

  const { value: gapvalue, unit: gapunit } = resolveGap(gap);
  const cardWidth = calcCardWidth(count, gapvalue, gapunit);
  const placeholders = Array.from({ length: count });

  return (
    <Container direction="col" id={`skeleton-${sectionId}`} key={`skeleton-${key}`} width="100%">
      {showTitle ? <TitleBar /> : <Fragment />}

      <SideScrollCustom hideScrollbar gap={`${gap.value}${gap.unit}`}>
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
      </SideScrollCustom>
    </Container>
  );
}