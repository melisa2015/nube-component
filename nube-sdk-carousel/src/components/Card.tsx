import {
  Column,
  Image,
  Box,
  Text,
  Row,
  Link
} from "@tiendanube/nube-sdk-jsx";
import { styled, theme } from "@tiendanube/nube-sdk-ui";
import type { ProductDetails } from "@tiendanube/nube-sdk-types";
import { ProductTag } from "./ProductTag";
import { FreeShippingIcon } from "../constants/icons";
import {
  CardElementIdVrein,
  discountDisplay,
  CardData,
  ITypographySettingsVrein,
  ICardGapVrein
} from "../types";

interface ProductCardProps {
  key: number;
  product: ProductDetails;
  data: CardData;
  sectionId: string;
  width: string;
  discountTag?: { text?: string; background?: string };
  freeShippingTag?: { text?: string; background?: string };
  discountPosition: Record<string, string | number>;
  shippingPosition: Record<string, string | number>;
  discountDisplay: discountDisplay;
  discountIsInfoPosition: boolean;
  cardOrder: CardElementIdVrein[];
  typography: ITypographySettingsVrein;
  cardGap: ICardGapVrein;
}

const ImageContainer = styled(Box)`
  position: relative;
  background: ${theme.color.main.background};
`;

const ImageCard = styled(Image)`
  object-fit: cover;
  border-radius: ${theme.box.border.radius};
`;

const InfoCard = styled(Column)`
  display: flex;
  flex-direction: column;
  position: relative;
  color: ${theme.color.main.foreground};
`;

export const LinkCard = styled(Link)`
  position: relative;
  flex: 0 0 auto;
  background: ${theme.color.main.background};
  color: ${theme.color.main.foreground};
  border: 1px solid ${theme.box.border.color};
  border-radius: ${theme.box.border.radius};
  overflow: hidden;
  text-decoration: none;
  transition: border-color 150ms ease, box-shadow 150ms ease;

  &:hover {
    border-color: ${theme.color.accent};
    box-shadow: 0 4px 12px ${theme.color.accent.opacity(10)};
  }
`;

const Name = styled(Text)`
  font-family: ${theme.typography.body.font};
  font-size: ${theme.typography.base.fontSize};
  line-height: ${theme.typography.base.lineHeight};
  color: ${theme.color.text.high};
  margin-top: 0;
  text-overflow: ellipsis;
  overflow: hidden;
  -webkit-line-clamp: 2;
  display: -webkit-box;
  -webkit-box-orient: vertical;
`;

const PriceNormal = styled(Text)`
  margin: 0;
  font-family: ${theme.typography.body.font};
  line-height: ${theme.typography.base.lineHeight};
  color: ${theme.color.text.high};
`;

const PriceDisc = styled(Text)`
  margin: 0;
  font-family: ${theme.typography.body.font};
  color: ${theme.color.text.low};
  text-decoration: line-through;
  font-size: ${theme.typography.sm.fontSize};
  line-height: ${theme.typography.sm.lineHeight};
`;

const Porcentage = styled(Text)`
  font-family: ${theme.typography.body.font};
  color: ${theme.color.accent};
  background: ${theme.color.accent.opacity(10)};
  border-radius: ${theme.border.radius};
  padding: 2px 6px;
  font-size: ${theme.typography.md.fontSize};
  line-height: ${theme.typography.md.lineHeight};
`;

export function CardItem({
  key,
  product,
  data,
  sectionId,
  width,
  discountTag,
  freeShippingTag,
            discountPosition,
            shippingPosition,
            discountDisplay,
            discountIsInfoPosition,
            cardOrder,
            typography,
            cardGap
          }: ProductCardProps) {
  const showFreeShippingTag = product.free_shipping && freeShippingTag;

  const orderMap = cardOrder.reduce(
    (acc, item, index) => {
      acc[item] = index + 1;
      return acc;
    },
    {} as Record<CardElementIdVrein, number>
  );

  return (
    <LinkCard
      id={`container-card-${product.id}`}
      key={`card-${key}`}
      href={`${data.url.split("?")[0]}productos/${product.handle.es}?productId=${product.id}&shelfId=${sectionId}&type=bdw`}
      variant="transparent"
      style={{
        width
      }}
    >
      <ImageContainer>
        <ImageCard
          src={data.image.src}
          alt={data.name}
          width="100%"
          height="auto"
        />
        {discountDisplay === "tag" &&
        !discountIsInfoPosition &&
        data.formattedPercentOff &&
        discountTag ? (
          <ProductTag
            text={data.formattedPercentOff}
            tag={discountTag}
            position={discountPosition}
          />
        ) : (
          <></>
        )}

        {showFreeShippingTag ? (
          <ProductTag
            text="GRATIS"
            tag={freeShippingTag ?? {}}
            position={shippingPosition}
            icon={<FreeShippingIcon color={freeShippingTag?.text} />}
          />
        ) : (
          <></>
        )}
      </ImageContainer>

      <InfoCard
        style={{
          gap: `${cardGap.between.value}${cardGap.between.unit}`,
          paddingTop: `${cardGap.top.value}${cardGap.top.unit}`,
          paddingBottom: `${cardGap.bottom.value}${cardGap.bottom.unit}`,
        }}
      >
        <Name>{data.name}</Name>

        {data.formattedPromo ? (
          <Row style={{ order: orderMap.pricedisc }}>
            <PriceDisc>{data.formattedPromo}</PriceDisc>
          </Row>
        ) : (
          <></>
        )}

        {discountDisplay === "infocard" &&
        data.formattedPercentOff &&
        discountTag ? (
          <Porcentage
            background={discountTag.background ?? theme.color.accent.opacity(10)}
            color={discountTag.text ?? theme.color.accent.toValue()}
            style={{
              order: orderMap.porcentage,
              width: "max-content"
            }}
          >
            {data.formattedPercentOff}
          </Porcentage>
        ) : (
          <></>
        )}

        <PriceNormal
          style={{
            order: orderMap.price,
            fontWeight: typography.precios.fontWeight,
            fontSize: `${typography.precios.fontSize}px`
          }}
        >
          {data.formattedPrice}
        </PriceNormal>

        {discountDisplay === "tag" &&
        discountIsInfoPosition &&
        data.formattedPercentOff &&
        discountTag ? (
          <ProductTag
            text={data.formattedPercentOff}
            tag={discountTag}
            position={discountPosition}
          />
        ) : (
          <></>
        )}
      </InfoCard>
    </LinkCard>
  );
}