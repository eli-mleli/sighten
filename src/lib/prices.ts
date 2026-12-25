import snapshot from "@/data/prices.json";
import type { AssetSymbol } from "@/types";

/**
 * Daily reference prices. To move to a live provider, replace this module and
 * keep the same function signatures; nothing else reads the snapshot.
 */
const DAY = 86_400_000;
const assets = snapshot.assets as Record<AssetSymbol, { start: string; values: number[] }>;

export const AS_OF = snapshot.asOf;

export interface PricePoint {
  date: string;
  price: number;
}

const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const indexOf = (asset: AssetSymbol, date: string) =>
  Math.round((Date.parse(date) - Date.parse(assets[asset].start)) / DAY);
const lastIndex = (asset: AssetSymbol) => indexOf(asset, AS_OF);
const dateAt = (asset: AssetSymbol, i: number) => toIso(Date.parse(assets[asset].start) + i * DAY);

export const firstPriceDate = (asset: AssetSymbol) => assets[asset].start;

/** Null before the asset had a market, or after the snapshot. */
export function priceOn(asset: AssetSymbol, date: string): number | null {
  const i = indexOf(asset, date);
  return i < 0 || i > lastIndex(asset) ? null : assets[asset].values[i];
}

export const latestPrice = (asset: AssetSymbol) => assets[asset].values[lastIndex(asset)];

export function findFirst(
  asset: AssetSymbol,
  after: string,
  until: string,
  test: (price: number) => boolean,
): PricePoint | null {
  const end = Math.min(indexOf(asset, until), lastIndex(asset));
  for (let i = Math.max(0, indexOf(asset, after) + 1); i <= end; i++) {
    const price = assets[asset].values[i];
    if (test(price)) return { date: dateAt(asset, i), price };
  }
  return null;
}

/** Evenly sampled series that always keeps the first, last, highest and lowest day. */
export function priceSeries(asset: AssetSymbol, from: string, maxPoints = 240): PricePoint[] {
  const start = Math.max(0, indexOf(asset, from));
  const end = lastIndex(asset);
  const { values } = assets[asset];
  let high = start;
  let low = start;
  for (let i = start; i <= end; i++) {
    if (values[i] > values[high]) high = i;
    if (values[i] < values[low]) low = i;
  }
  const step = Math.max(1, Math.ceil((end - start) / maxPoints));
  const keep = new Set([start, end, high, low]);
  for (let i = start; i <= end; i += step) keep.add(i);
  return [...keep].sort((a, b) => a - b).map((i) => ({ date: dateAt(asset, i), price: values[i] }));
}
