export function resolveGap(gap: { value: number; unit: string }) {
  const value = Number(gap.value) || 12;
  const unit = gap.unit || "px";
  return { value, unit };
}

export function calcCardWidth(
  items: number,
  gapValue: number,
  gapUnit: string
) {
  return `calc((100% - ${(items - 1) * gapValue}${gapUnit}) / ${items})`;
}
