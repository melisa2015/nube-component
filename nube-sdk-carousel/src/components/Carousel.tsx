import { Box, Fragment, SideScroll, Text } from "@tiendanube/nube-sdk-jsx";
import { styled, theme } from "@tiendanube/nube-sdk-ui";
import type {
  ProductDetails,
  NubeSDK,
  NubeSDKState,
  SizeUnit
} from "@tiendanube/nube-sdk-types";
import { ISaveDesignPayloadVrein } from "../types";
import { getCardTags } from "../utils/tags";
import { cardDataRender } from "../utils/cardDataRender";
import { resolveGap, calcCardWidth } from "../utils/carouselHelpers";
import { CardItem } from "./Card";

interface Props {
  products: ProductDetails[];
  title?: string;
  sectionId: string;
  settings: ISaveDesignPayloadVrein;
  nube: NubeSDK;
  locale?: "es" | "pt" | "en";
  variant?: "default" | "modal";
}

const Container = styled(Box)`
  margin: 0 auto;
  position: relative;
  gap: 32px;
  align-items: flex-start;
`;

const ContainerModal = styled(Container)`
  max-width: 100%;
`;

const Title = styled(Text)`
  font-family: ${theme.heading.font};
  font-weight: ${theme.heading.fontWeight};
  
  letter-spacing: ${theme.heading.letterSpacing};
  color: ${theme.color.text.high};
`;

const SideScrollCustom = styled(SideScroll)`
  width: 100%;
  display: flex;
  flex-wrap: nowrap;
  overflow-x: auto;
  position: relative;
  grid-template-columns: none !important;

  .nube-side-scroll-nav[aria-label="Scroll right"] {
    border: 1px solid;
    width: 4%;
    position: absolute;
    left: 96%;
    top: 50%;
    z-index: 99;
    background: ${theme.color.main.background};
    color: ${theme.color.main.foreground};
    border: 1px solid ${theme.border.color};
    border-radius: ${theme.border.radius};
  }
  .nube-side-scroll-nav[aria-label="Scroll left"] {
    border: 1px solid;
    width: 4%;
    position: absolute;
    left: 2%;
    top: 50%;
    z-index: 99;
    background: ${theme.color.main.background};
    color: ${theme.color.main.foreground};
    border: 1px solid ${theme.border.color};
    border-radius: ${theme.border.radius};
  }

  .nube-side-scroll-content.nube-side-scroll-content-no-scrollbar {
    justify-content: flex-start;
    padding: 0;
    gap: 0;
  }
`;

const SideScrollModal = styled(SideScrollCustom)`
  .nube-side-scroll-nav[aria-label="Scroll right"] {
    right: 0;
  }

  .nube-side-scroll-nav[aria-label="Scroll left"] {
    left: 0;
  }
`;

export function Carousel({
  products,
  title,
  sectionId,
  settings,
  nube,
  locale = "es",
  variant = "default"
}: Props) {
  console.log("PRODUCTOS: ", products);
  const initialState: Readonly<NubeSDKState> = nube.getState();

  const cards = products
    .filter((p) => p.images?.length && p.variants?.length)
    .map((product) => ({
      product,
      data: cardDataRender(product, locale, initialState)
    }));

  console.log("CARDS:", cards.length, cards[0]?.product);
  console.log("SETTINGS:", JSON.stringify(settings?.settings));

  const { carousel, tags, card, typography } = settings.settings;

  const {
    freeShippingTag,
    discountTag,
    shippingPosition,
    discountPosition,
    discountDisplay,
    discountIsInfoPosition
  } = getCardTags(tags);

  const { value: gapvalue, unit: gapunit } = resolveGap(carousel.gap.desktop);

  const widthstate = initialState.device.screen.innerWidth;
  const isDesktop = widthstate > 767;

  const ALLOWED_UNITS: readonly SizeUnit[] = ["em", "rem", "px", "%"];

  const titleGapDefault = { value: 32, unit: "px" };
  const { value: titleGapValue, unit: titleGapUnit } = resolveGap(
    (isDesktop ? carousel.titleGap?.desktop : carousel.titleGap?.mobile) ??
      titleGapDefault
  );
  const safeTitleGapUnit: SizeUnit = ALLOWED_UNITS.includes(titleGapUnit as SizeUnit)
    ? (titleGapUnit as SizeUnit)
    : "px";
  const titleGapCss = `${titleGapValue}${safeTitleGapUnit}`;

  const sideGapDefault = { value: 16, unit: "px" };
  const { value: sideGapValue, unit: sideGapUnit } = resolveGap(
    (isDesktop ? carousel.sideGap?.desktop : carousel.sideGap?.mobile) ??
      sideGapDefault
  );
  const safeSideGapUnit: SizeUnit = ALLOWED_UNITS.includes(sideGapUnit as SizeUnit)
    ? (sideGapUnit as SizeUnit)
    : "px";
    
  const cardGapDefault = {
    top: { value: 16, unit: "px" as const },
    bottom: { value: 8, unit: "px" as const },
    between: { value: 16, unit: "px" as const },
  };
  const cardGapDevice = isDesktop
    ? (carousel.cardGap?.desktop ?? cardGapDefault)
    : (carousel.cardGap?.mobile ?? cardGapDefault);

  const items = Math.max(
    1,
    Number(widthstate > 767 ? carousel.items.desktop : carousel.items.mobile) ||
    (widthstate > 767 ? 5 : 2)
  );

  const cardWidth = calcCardWidth(items, gapvalue, gapunit);

  const isModal = variant === "modal";
  const Wrapper = isModal ? ContainerModal : Container;
  const SideScrollWrapper = isModal ? SideScrollModal : SideScrollCustom;

  const safeUnit: SizeUnit = ALLOWED_UNITS.includes(gapunit as SizeUnit)
    ? (gapunit as SizeUnit)
    : "px";

  console.log("CARDS/WIDTH/ITEMS:", cards.length, cardWidth, items);

  return (
    <Wrapper
      style={{
        gap: titleGapCss,
        ...(!isModal && {
          maxWidth: `calc(100% - ${sideGapValue * 2}${safeSideGapUnit})`,
        }),
      }}
      direction="col"
      id={`${sectionId}`}
    >
      {title ? (
        <Title heading={5} style={{ fontSize: `${typography.titles.fontSize}px` }}>
          {title}
        </Title>
      ) : <Fragment />}

      <SideScrollWrapper
        hideScrollbar
        gap={`${gapvalue}${safeUnit}`}
        width="100%"
        style={{ padding: 0 }}
      >
        {cards.map(({ product: p, data }) => (
          <CardItem
            key={p.id}
            product={p}
            data={data}
            sectionId={sectionId}
            width={cardWidth}
            discountDisplay={discountDisplay}
            discountIsInfoPosition={discountIsInfoPosition}
            discountTag={discountTag}
            freeShippingTag={freeShippingTag}
            discountPosition={discountPosition}
            shippingPosition={shippingPosition}
            cardOrder={card.order}
            typography={typography}
            cardGap={cardGapDevice}
          />
        ))}
      </SideScrollWrapper>
    </Wrapper>
  );
}