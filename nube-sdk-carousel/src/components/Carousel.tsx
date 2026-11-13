import { Box, Fragment, SideScroll, Text } from "@tiendanube/nube-sdk-jsx";
import { styled, theme } from "@tiendanube/nube-sdk-ui";
import type {
  ProductDetails,
  NubeSDK,
  NubeSDKState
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

  @media(min-width: 576px) {
      max-width:540px
  }
  @media(min-width: 768px) {
      max-width:720px;
  }
`;

/**
 * El carrusel del modal no puede heredar el clamp de ancho del de página: el
 * <dialog> ya tiene su propio ancho (92% de la pantalla, hasta 1000px, con
 * padding -- ver renderSlotTypeModal) y el clamp de 540/720px lo dejaba más
 * angosto que el modal, descentrado.
 *
 * El CSS de la variante se concatena después del de `Container`, así que gana
 * en empate de especificidad y pisa los dos max-width de los media queries.
 *
 * Solo se pisan sizing y positioning. El gap del Container base (32px) se
 * deja como está: §14.9 de docs/NUBESDK_GUIDELINES.md prohíbe espacings
 * literales y el theme del SDK no expone ninguno, así que un valor propio acá
 * sería una excepción sin registro.
 */
const ContainerModal = styled(Container)`
  max-width: 100%;
`;

const Title = styled(Text)`
  font-family: ${theme.heading.font};
  font-weight: ${theme.heading.fontWeight};
  text-transform: ${theme.heading.textTransform};
  letter-spacing: ${theme.heading.letterSpacing};
  color: ${theme.color.text.high};
`;

const SideScrollCustom = styled(SideScroll)`
  width: 100%;
  display: flex !important;
  flex-wrap: nowrap !important;
  overflow-x: auto !important;

  .nube-side-scroll-nav[aria-label="Scroll right"] {
    position: absolute;
    right: -35px;
  }
  .nube-side-scroll-nav[aria-label="Scroll left"] {
    position: absolute;
    left: -35px;
  }

  .nube-side-scroll-content.nube-side-scroll-content-no-scrollbar {
    justify-content: left;
  }
`;

/**
 * Las flechas del SideScroll se posicionan con `absolute` respecto al
 * Container. En el carrusel de página quedan colgando fuera a propósito
 * (-35px); dentro del <dialog> se salen del modal, así que van pegadas al
 * borde de la caja.
 */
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
  const initialState: Readonly<NubeSDKState> = nube.getState();

  const cards = products
    .filter((p) => p.images?.length && p.variants?.length)
    .map((product) => ({
      product,
      data: cardDataRender(product, locale, initialState)
    }));

  const { carousel, tags, card } = settings.settings;

  // Obtener cucardas
  const {
    freeShippingTag,
    discountTag,
    shippingPosition,
    discountPosition,
    discountDisplay,
    discountIsInfoPosition
  } = getCardTags(tags);

  // Obtener gap de items
  const { value: gapvalue, unit: gapunit } = resolveGap(carousel.gap.desktop);

  // Obtener ancho de pantalla
  const widthstate = initialState.device.screen.innerWidth;
  const items = Math.max(
    1,
    Number(widthstate > 767 ? carousel.items.desktop : carousel.items.mobile) ||
    (widthstate > 767 ? 5 : 2)
  );

  const cardWidth = calcCardWidth(items, gapvalue, gapunit);

  // Cuántas cards entran por fila y su ancho siguen viniendo del diseño de la
  // tienda en las dos variantes: lo único que distingue al modal es el marco
  // (clamp, gap, flechas), que es el que no puede ser el de una página.
  const isModal = variant === "modal";
  const Wrapper = isModal ? ContainerModal : Container;
  const SideScrollWrapper = isModal ? SideScrollModal : SideScrollCustom;

  return (
    <Wrapper direction="col" id={`${sectionId}`}>
      {title ? (
        <Title heading={5}>
          {title}
        </Title>
      ) : (
        <Fragment />
      )}

      <SideScrollWrapper hideScrollbar gap={`${gapvalue}${gapunit}`}>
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
          />
        ))}
      </SideScrollWrapper>
    </Wrapper>
  );
}
