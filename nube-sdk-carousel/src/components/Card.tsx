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
  CardData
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
}

const ImageContainer = styled(Box)`
  position: relative;
`;

const ImageCard = styled(Image)`
  object-fit: cover;
`;

const InfoCard = styled(Column)`
  display: flex;
  flex-direction: column;
  position: relative;
`;

export const LinkCard = styled(Link)`
  position: relative;
  flex: 0 0 auto;
  background: ${theme.color.main.background};
  --border-radius: ${theme.border.radius};
  overflow: hidden;
  text-decoration: none;
`;

const Name = styled(Text)`
  font-family: ${theme.typography.body.font};
  font-size: ${theme.typography.base.fontSize};
  line-height: ${theme.typography.base.lineHeight};
  color: ${theme.color.text.high};
  margin-top: 0px !important;
  text-transform: uppercase;
  text-overflow: ellipsis;
  overflow: hidden;
  -webkit-line-clamp: 2;
  display: -webkit-box;
  -webkit-box-orient: vertical;
`;

const PriceNormal = styled(Text)`
  margin: 0 !important;
  font-size: ${theme.typography.base.fontSize};
  line-height: ${theme.typography.base.lineHeight};
`;

const PriceDisc = styled(Text)`
  color: ${theme.color.text.low};
  text-decoration: line-through;
  font-size: ${theme.typography.sm.fontSize};
  line-height: ${theme.typography.sm.lineHeight};
`;

const Porcentage = styled(Text)`
  color: ${theme.color.accent};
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
  cardOrder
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
        width,
        border: `1px solid ${theme.border.color}`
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
        ) : <></>}

        {showFreeShippingTag ? (
          <ProductTag
            text="GRATIS"
            tag={freeShippingTag ?? {}}
            position={shippingPosition}
            icon={<FreeShippingIcon color={freeShippingTag?.text} />}
          />
        ) : <></>}
      </ImageContainer>
      <InfoCard>
        <Name>
          {data.name}
        </Name>
        {data.formattedPromo ? (
          <Row style={{ order: orderMap.pricedisc }}>
            <PriceDisc>{data.formattedPromo}</PriceDisc>
          </Row>
        ) : <></>}

        {discountDisplay === "infocard" &&
          data.formattedPercentOff &&
          discountTag ? (
          <Porcentage
            background={discountTag.background}
            color={discountTag.text}
            style={{
              order: orderMap.porcentage,
              width: "max-content"
            }}
          >
            {data.formattedPercentOff}
          </Porcentage>
        ) : <></>}

        <PriceNormal style={{ order: orderMap.price }}>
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
        ) : <></>}
      </InfoCard>
    </LinkCard>
  );
}
