import { useMemo, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Box, Input } from "@nimbus-ds/components";
import { fonts } from "./fonts";
import { FontRow } from "./FontRow";

type Props = {
  value?: string;
  onChange: (font: string) => void;
};

export function FontList({ value, onChange }: Props) {
  const [search, setSearch] = useState("");

  const parentRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    return fonts.filter((font) =>
      font.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  const rowVirtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 48,
  });

  return (
    <Box
      backgroundColor="neutral-surface"
      borderRadius="2"
      overflow="hidden"
    >
      {/* Buscador */}
      <Box
        padding="2"
        borderBottomWidth="1"
        borderStyle="solid"
        borderColor="neutral-interactive"
      >
        <Input
          placeholder="Buscar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Box>

      <div
        ref={parentRef}
        style={{
          height: 220,
          overflowY: "auto",
        }}
      >
        <div
          style={{
            height: rowVirtualizer.getTotalSize(),
            position: "relative",
          }}
        >
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const font = filtered[virtualRow.index];

            return (
              <Box
                key={font}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <FontRow
                  font={font}
                  selected={font === value}
                  onSelect={() => onChange(font)}
                />
              </Box>
            );
          })}
        </div>
      </div>
    </Box>
  );
}