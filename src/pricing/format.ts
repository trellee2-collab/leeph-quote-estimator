export function formatMoney(cents: number): string {
  const negative = cents < 0;
  const abs = Math.abs(Math.round(cents));
  const dollars = Math.floor(abs / 100);
  const remainder = abs % 100;
  const grouped = dollars.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const body =
    remainder === 0 ? `$${grouped}` : `$${grouped}.${remainder.toString().padStart(2, "0")}`;
  return negative ? `-${body}` : body;
}

export function formatRange(lowCents: number, highCents: number): string {
  return `${formatMoney(lowCents)}–${formatMoney(highCents)}`;
}

export function formatCarePrice(cents: number, interval: "month" | "year"): string {
  return interval === "month" ? `${formatMoney(cents)}/mo` : `${formatMoney(cents)}/yr`;
}
