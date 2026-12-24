const cad = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

export function formatPrice(price: number | null): string {
  if (price === null || price === undefined) return "Price on request";
  return `CA${cad.format(Number(price))}`;
}
