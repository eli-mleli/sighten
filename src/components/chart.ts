import type { PricePoint } from "@/lib/prices";

/** Shared geometry: x and y as percentages, so markers can be plain HTML. */
export function makeScale(points: PricePoint[], extra: number[] = [], pad = 0.08) {
  const prices = [...points.map((p) => p.price), ...extra];
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const log = max / min > 12;
  const f = (v: number) => (log ? Math.log10(v) : v);
  const lo = log ? f(min) - (f(max) - f(min)) * pad : Math.max(0, min - (max - min) * pad);
  const hi = f(max) + (f(max) - f(min)) * pad;
  const t0 = Date.parse(points[0].date);
  const t1 = Date.parse(points[points.length - 1].date);

  // Browsers shorten long CSS numbers, so round here to keep server and client markup identical.
  const round = (v: number) => Math.round(v * 100) / 100;

  return {
    log,
    x: (date: string) => round(((Date.parse(date) - t0) / (t1 - t0)) * 100),
    y: (price: number) => round(100 - ((f(price) - lo) / (hi - lo)) * 100),
    ticks: ticks(log, log ? 10 ** lo : lo, log ? 10 ** hi : hi),
  };
}

function ticks(log: boolean, lo: number, hi: number) {
  if (log) {
    const out: number[] = [];
    for (let e = Math.ceil(Math.log10(lo)); 10 ** e <= hi; e++) out.push(10 ** e);
    return out.length > 5 ? out.filter((_, i) => i % 2 === out.length % 2) : out;
  }
  const raw = (hi - lo) / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw)!;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) out.push(v);
  return out;
}

export function linePath(points: PricePoint[], scale: ReturnType<typeof makeScale>) {
  return points.map((p, i) => `${i ? "L" : "M"}${scale.x(p.date).toFixed(2)} ${scale.y(p.price).toFixed(2)}`).join("");
}

export function yearTicks(points: PricePoint[], max = 8) {
  const first = Number(points[0].date.slice(0, 4)) + 1;
  const last = Number(points[points.length - 1].date.slice(0, 4));
  const all = Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => first + i);
  const step = Math.ceil(all.length / max) || 1;
  return all.filter((_, i) => (all.length - 1 - i) % step === 0);
}

/** Index of the sample nearest to a percentage along the x axis. */
export function nearest(points: PricePoint[], scale: ReturnType<typeof makeScale>, pct: number) {
  let lo = 0;
  let hi = points.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (scale.x(points[mid].date) < pct) lo = mid;
    else hi = mid;
  }
  return pct - scale.x(points[lo].date) < scale.x(points[hi].date) - pct ? lo : hi;
}
