import { Box, Text, Fragment } from "@tiendanube/nube-sdk-jsx";
import { StyleSheet, theme } from "@tiendanube/nube-sdk-ui";
import type { NubeComponent, NubeComponentStyle } from "@tiendanube/nube-sdk-types";

interface ProductTagProps {
  text: string;
  tag?: {
    text?: string;
    background?: string;
  };
  position: Record<string, string | number>;
  icon?: NubeComponent;
}

const styles = StyleSheet.create({
  labelText: {
    margin: 0,
    fontFamily: theme.typography.body.font,
    fontSize: theme.typography.xs.fontSize,
    lineHeight: theme.typography.xs.lineHeight,
  },
});

export function ProductTag({
  text,
  tag,
  position,
  icon,
}: ProductTagProps) {
  const resolvedColor = tag?.text ?? theme.label.foreground;
  const resolvedBackground = tag?.background ?? theme.label.background;

  const boxStyle: NubeComponentStyle = {
    borderRadius: theme.border.radius,
    padding: "2px 4px",
    position: "absolute",
    zIndex: 9,
    ...position,
  };

  return (
    <Box
      alignItems="center"
      gap="4px"
      color={resolvedColor}
      background={resolvedBackground}
      style={boxStyle}
    >
      {icon ? <Fragment>{icon}</Fragment> : <Fragment />}

      <Text
        color={resolvedColor}
        background={resolvedBackground}
        style={styles.labelText}
      >
        {text}
      </Text>
    </Box>
  );
}