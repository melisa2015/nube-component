import { Box, SideScroll } from "@tiendanube/nube-sdk-jsx";
import { styled } from "@tiendanube/nube-sdk-ui";
import type { NubeSDK } from "@tiendanube/nube-sdk-types";
import { shimmerCss } from "../utils/shimmer";

interface Props {
  key: string;
  sectionId: string;
  nube: NubeSDK;
}

const Container = styled(Box)`
  flex-direction: column;
  margin: 10px 30px;
`;

const SideScrollCustom = styled(SideScroll)``;

const BannerPlaceholder = styled(Box)`
  position: relative;
  width: 100%;
  min-width: 100%;
  min-height: 280px;
  border-radius: 16px;
  overflow: hidden;
  flex-shrink: 0;
  ${shimmerCss}
`;

export function BannerSkeleton({ key, sectionId, nube }: Props) {
  const state = nube.getState();
  const width = state.device.screen.innerWidth;

  return (
    <Container id={`skeleton-${sectionId}`} key={`skeleton-${key}`}>
      <SideScrollCustom gap={0} hideScrollbar width="100%" step={width - 48}>
        <BannerPlaceholder />
      </SideScrollCustom>
    </Container>
  );
}
