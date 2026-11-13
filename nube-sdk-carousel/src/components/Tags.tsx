import { Box, Text } from "@tiendanube/nube-sdk-jsx";
import type { NubeComponent } from "@tiendanube/nube-sdk-types";

interface TagProps {
  text: string;
  color?: string;
  background?: string;
  position: Record<string, string | number>;
  icon?: NubeComponent;
}

export function Tag({
  text,
  color,
  background,
  position,
  icon
}: TagProps) {
  return (
    <Box
      alignItems="center"
      gap="4px"
      borderRadius="4px"
      color={color}
      background={background}
      style={{
        padding: "2px 4px",
        position: "absolute",
        zIndex: 9,
        ...position
      }}
    >
        {icon ? icon : <></>}

      <Text
        styled="margin: 0"
        color={color}
        background={background}
      >
        {text}
      </Text>
    </Box>
  );
}