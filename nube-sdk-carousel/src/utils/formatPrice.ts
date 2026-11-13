const priceFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export function formatPrice(
  value: number | string | null | undefined
) {
  if (value === null || value === undefined) return;
  const numberValue = typeof value === "string" ? Number(value) : value;
  return priceFormatter.format(numberValue);
}