import { useState } from "react";
import { Box, Icon, Text } from "@nimbus-ds/components";
import { FontList } from "./FontList";
import { ChevronUpIcon } from "@nimbus-ds/icons";

type Props = {
  value?: string;
  onChange: (font: string) => void;
};

export function FontPicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Box
      position="relative"
      width="100%"
    >
      <Box
        borderWidth="1"
        borderStyle="solid"
        borderColor="neutral-interactive"
        borderRadius="2"
        padding="2"
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        style={{
          cursor: "pointer",
          background: "#fff",
        }}
        onClick={() => setOpen((prev) => !prev)}
      >
        <Text color={value ? "neutral-textHigh" : "neutral-textLow"}>
          {value ?? "Seleccionar fuente"}
        </Text>

        <Text
          style={{
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform .2s",
          }}
        >
          <Icon
            source={<ChevronUpIcon size="small" />}
            color="neutral-interactive"
          />
        </Text>
      </Box>
      {open && (
        <Box
          zIndex="900"
          position="absolute"
          width="100%"
          mt="1"
          style={{
            background: "#fff",
            border: "1px solid #ddd",
            borderRadius: 4,
            boxShadow: "0 8px 24px rgba(0,0,0,.15)",
            overflow: "hidden",
          }}
        >
          <FontList
            value={value}
            onChange={(font) => {
              onChange(font);
              setOpen(false);
            }}
          />
        </Box>
      )}
    </Box>
  );
}