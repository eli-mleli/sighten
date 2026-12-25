"use client";

import { motion } from "framer-motion";
import { useMemo, useState, type PointerEvent } from "react";
import { formatAxisPrice, formatDate, formatMonth, formatMultiple, formatPrice } from "@/lib/format";
import type { PricePoint } from "@/lib/prices";
import { linePath, makeScale, nearest, yearTicks } from "./chart";

interface Props {
  points: PricePoint[];
  assetName: string;
  /** Null when the asset had no market on the publication date. */
  published: PricePoint | null;
  target: number | null;
  /** Drawn only when it falls inside the series. */
  deadline: string | null;
  reachedOn: string | null;
}

export function PriceChart({ points, assetName, published, target, deadline, reachedOn }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const { scale, path, years, showTarget } = useMemo(() => {
    const high = Math.max(...points.map((p) => p.price));
    // A target far beyond the data would flatten the line, so it is stated in text instead.
    const showTarget = target !== null && target <= high * 3;
    const scale = makeScale(points, showTarget ? [target] : [], 0.1);
    return { scale, path: linePath(points, scale), years: yearTicks(points), showTarget };
  }, [points, target]);

  const first = points[0].date;
  const last = points[points.length - 1];
  const inside = (d: string | null): d is string => d !== null && d >= first && d <= last.date;
  const hover = active === null ? null : points[active];

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setActive(nearest(points, scale, ((e.clientX - box.left) / box.width) * 100));
  };

  const clampX = (x: number) => Math.min(88, Math.max(12, x));

  return (
    <figure>
      <div
        className="relative h-[280px] touch-pan-y md:h-[400px]"
        role="img"
        aria-label={`${assetName} price from ${formatDate(first)} to ${formatDate(last.date)}: ${formatPrice(points[0].price)} to ${formatPrice(last.price)}${target !== null ? `, target ${formatPrice(target)}` : ""}.`}
      >
        <div className="absolute inset-y-0 left-0 right-14" onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setActive(null)}>
          {scale.ticks.map((t) => (
            <div key={t} className="pointer-events-none absolute inset-x-0 border-t border-line" style={{ top: `${scale.y(t)}%` }}>
              <span className="figure absolute left-full top-0 w-14 -translate-y-1/2 text-right font-mono text-2xs text-muted">{formatAxisPrice(t)}</span>
            </div>
          ))}

          {showTarget && target !== null && (
            <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-accent" style={{ top: `${scale.y(target)}%` }}>
              <span className={`figure absolute bottom-1 bg-paper/90 px-1.5 text-2xs text-accent ${published && scale.x(published.date) < 18 ? "right-1" : "left-0"}`}>Target {formatPrice(target)}</span>
            </div>
          )}

          {inside(deadline) && (
            <div className="pointer-events-none absolute inset-y-0 border-l border-dashed border-rule" style={{ left: `${scale.x(deadline)}%` }}>
              <span className={`absolute bottom-1 whitespace-nowrap bg-paper/90 px-1.5 text-2xs text-muted ${scale.x(deadline) > 70 ? "right-0" : "left-0"}`}>Deadline</span>
            </div>
          )}

          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden>
            <motion.path
              d={path}
              fill="none"
              className="stroke-ink"
              strokeWidth="1.75"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            />
          </svg>

          {published && (
            <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-accent" style={{ left: `${scale.x(published.date)}%` }}>
              <span className="absolute left-2.5 top-0 whitespace-nowrap text-2xs leading-4 text-accent">
                <span className="block font-medium">Published</span>
                <span className="figure block">{formatDate(published.date)}, {formatPrice(published.price)}</span>
              </span>
              <span className="absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-2 ring-paper" style={{ top: `${scale.y(published.price)}%` }} />
            </div>
          )}

          {inside(reachedOn) && target !== null && (
            <span
              title={`Target reached ${formatDate(reachedOn)}`}
              className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent bg-paper"
              style={{ left: `${scale.x(reachedOn)}%`, top: `${scale.y(target)}%` }}
            />
          )}

          {hover && (
            <>
              <div className="pointer-events-none absolute inset-y-0 border-l border-ink/30" style={{ left: `${scale.x(hover.date)}%` }} />
              <span className="pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-2 ring-paper" style={{ left: `${scale.x(hover.date)}%`, top: `${scale.y(hover.price)}%` }} />
              <div className="figure pointer-events-none absolute top-10 z-10 -translate-x-1/2 whitespace-nowrap rounded-[5px] bg-ink px-3 py-2 text-2xs text-paper" style={{ left: `${clampX(scale.x(hover.date))}%` }}>
                <span className="block text-sm font-medium">{formatPrice(hover.price)}</span>
                <span className="block text-paper/70">{formatDate(hover.date)}</span>
                {published && hover.date > published.date && <span className="block text-paper/70">{formatMultiple(hover.price / published.price)} since the call</span>}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="relative mr-14 mt-3 h-4 border-t border-line" aria-hidden>
        {(years.length > 1 ? years.map((y) => [`${y}-01-01`, String(y)]) : [points[0], points[points.length >> 1]].map((p) => [p.date, formatMonth(p.date)])).map(([d, label], i) => {
          const x = scale.x(d);
          return (
            <span key={d} className={`figure absolute top-2 text-2xs text-muted ${years.length > 5 && i % 2 ? "max-md:hidden" : ""} ${x < 3 ? "" : "-translate-x-1/2"}`} style={{ left: `${x}%` }}>{label}</span>
          );
        })}
      </div>
      <figcaption className="mt-7 flex flex-wrap gap-x-5 gap-y-1 text-2xs text-muted">
        <span>{assetName}, daily reference price in US dollars{scale.log ? ", logarithmic scale" : ""}</span>
        {target !== null && !showTarget && <span>The {formatPrice(target)} target is above the range of this chart</span>}
        {inside(reachedOn) && <span>Target first reached {formatDate(reachedOn)}</span>}
      </figcaption>
    </figure>
  );
}
