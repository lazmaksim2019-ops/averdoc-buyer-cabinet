const rubleFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  minimumFractionDigits: 0
});

export function formatRubleFromKopecks(kopecks: number): string {
  return rubleFormatter.format(kopecks / 100);
}

export function formatRubleExactFromKopecks(kopecks: number): string {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    minimumFractionDigits: 2
  }).format(kopecks / 100);
}

export function formatInt(value: number): string {
  return new Intl.NumberFormat("ru-RU").format(value);
}
