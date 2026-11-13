import { Box, Text, Fragment } from "@tiendanube/nube-sdk-jsx";
import type { NubeComponent } from "@tiendanube/nube-sdk-types";

interface ProductTagProps {
  text: string;
  tag?: {
    text?: string;
    background?: string;
  };
  position: Record<string, string | number>;
  icon?: NubeComponent;
}

export function ProductTag({
  text,
  tag,
  position,
  icon,
}: ProductTagProps) {
  return (
    <Box
      alignItems="center"
      gap="4px"
      borderRadius="4px"
      color={tag?.text}
      background={tag?.background}
      style={{
        padding: "2px 4px",
        position: "absolute",
        zIndex: 9,
        ...position,
      }}
    >
      {icon ? <Fragment>{icon}</Fragment> : <></>}

      <Text
        styled="margin: 0"
        color={tag?.text}
        background={tag?.background}
      >
        {text}
      </Text>
    </Box>
  );
}
