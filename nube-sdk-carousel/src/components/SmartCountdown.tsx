import { Text } from "@tiendanube/nube-sdk-jsx";
import { styled } from "@tiendanube/nube-sdk-ui";
import type { NubeSDK } from "@tiendanube/nube-sdk-types";
import type { SmartCountdown as SmartCountdownConfig } from "../types";

interface SmartCountdownProps {
  key: string;
  config: SmartCountdownConfig;
  nube: NubeSDK;
  text: string | undefined;
}

const CountdownText = styled(Text)`
  position: absolute;
  z-index: 2;
`;

const GRID_POSITIONS = {
  "1.1": { top: "20px", left: "20px" },
  "1.2": { top: "20px", left: "50%", transform: "translateX(-50%)" },
  "1.3": { top: "20px", right: "20px" },

  "2.1": { top: "50%", left: "20px", transform: "translateY(-50%)" },
  "2.2": { top: "50%", left: "50%", transform: "translate(-50%, -50%)" },
  "2.3": { top: "50%", right: "20px", transform: "translateY(-50%)" },

  "3.1": { bottom: "20px", left: "20px" },
  "3.2": { bottom: "20px", left: "50%", transform: "translateX(-50%)" },
  "3.3": { bottom: "20px", right: "20px" },
} as const;

export function SmartCountdown({
  key,
  config,
  nube,
  text
}: SmartCountdownProps) {

  const width = nube.getState().device.screen.innerWidth;
  const isMobile = width < 768;

  const positionKey = isMobile
    ? config.PositionMobile
    : config.PositionDesktop;

  const fontSize = isMobile
    ? config.FontSizeMobile
    : config.FontSizeDesktop;

  const position =
    GRID_POSITIONS[positionKey as keyof typeof GRID_POSITIONS] ??
    GRID_POSITIONS["1.1"];

  return (
    <CountdownText
      key={key}
      style={{
        color: config.FontColor,
        fontSize: `${fontSize}px`,
        ...position,
      }}
    >
      {text}
    </CountdownText>
  );
}