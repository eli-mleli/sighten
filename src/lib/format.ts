const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** ISO date to "30 Dec 2022". Built by hand so server and client always agree. */
export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
}

export function formatMonth(iso: string) {
  const [y, m] = iso.split("-");
  return `${MONTHS[Number(m) - 1]} ${y}`;
}

export function formatPrice(value: number) {
  if (value >= 1000) return `$${Math.round(value).toLocaleString("en-US")}`;
  return `$${value.toFixed(value < 0.1 ? 3 : 2)}`;
}

export function formatAxisPrice(value: number) {
  if (value >= 1e6) return `$${+(value / 1e6).toFixed(1)}M`;
  if (value >= 1000) return `$${+(value / 1000).toFixed(1)}K`;
  return value >= 1 ? `$${+value.toFixed(1)}` : `$${+value.toFixed(2)}`;
}

/** Large moves read better as a multiple: +513% but 714×. */
export function formatMultiple(multiple: number) {
  if (multiple >= 10) return `${Math.round(multiple).toLocaleString("en-US")}×`;
  const pct = (multiple - 1) * 100;
  const abs = Math.abs(pct);
  return `${pct >= 0 ? "+" : "−"}${abs >= 100 ? Math.round(abs) : abs.toFixed(1)}%`;
}

export const formatRate = (rate: number) => `${Math.round(rate * 100)}%`;

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
