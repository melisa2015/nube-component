import {
  Box,
  Image,
  Fragment,
  SideScroll
} from "@tiendanube/nube-sdk-jsx";
import { styled, theme } from "@tiendanube/nube-sdk-ui";
import type { NubeSDK, NubeSDKState } from "@tiendanube/nube-sdk-types";
import { SmartCountdown } from "./SmartCountdown";
import type {
  SmartCountdown as SmartCountdownConfig,
  BannerImage
} from "../types";

interface BannerProps {
  sectionId: string;
  title: string;
  images: BannerImage[];
  smartCountdown?: SmartCountdownConfig;
  onClick?: (args: { state: NubeSDKState }) => void;
  nube: NubeSDK;
  currentText?: string;
}

const Container = styled(Box)`
  max-width: 100%;
  position: relative;
`;

const BannerContainer = styled(Box)`
  position: relative;
  width: 100%;
  min-width: 100%;
  min-height: 280px;
  overflow: hidden;
  border-radius: ${theme.border.radius};
  flex-shrink: 0;
`;

const Background = styled(Image)`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const Overlay = styled(Box)`
  position: absolute;
  inset: 0;
  background: linear-gradient(
    135deg,
    rgba(0, 0, 0, 0.65) 0%,
    rgba(0, 0, 0, 0.25) 100%
  );
`;

export function Banner({
  sectionId,
  title,
  images,
  smartCountdown,
  nube,
  currentText
}: BannerProps) {
  if (!images?.length) {
    return <Fragment />;
  }

  const initialState: Readonly<NubeSDKState> = nube.getState();
  const widthstate = initialState.device.screen.innerWidth;
  const shouldRenderCountdown =
    smartCountdown?.Enabled === true;

  return (
    <Container id={`${sectionId}`}>
      <SideScroll
        gap={0}
        hideScrollbar
        width="100%"
        step={widthstate - 48}
      >
        {images.map((image, index) => (
          <BannerContainer key={index}>
            <Background src={image.UrlDesktop} alt={title} />
            <Overlay />
            {shouldRenderCountdown && smartCountdown ? (
              <SmartCountdown
                key={`${currentText}-${Date.now()}`}
                config={smartCountdown} nube={nube} text={currentText}
              />
            ) : (
              <Fragment />
            )}
          </BannerContainer>
        ))}
      </SideScroll>
    </Container>
  );
}