import type { PricePoint } from "@/lib/prices";
import { linePath, makeScale } from "./chart";

/** Price from publication to today. Decorative: the figures beside it carry the data. */
export function Sparkline({ points, favourable, className = "h-12 w-full" }: { points: PricePoint[]; favourable: boolean; className?: string }) {
  const scale = makeScale(points, [], 0.06);
  const last = points[points.length - 1];
  return (
    <span aria-hidden className={`relative block ${className}`}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        <line x1="0" x2="100" y1={scale.y(points[0].price)} y2={scale.y(points[0].price)} className="stroke-rule" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
        <path d={linePath(points, scale)} fill="none" className={favourable ? "stroke-gain" : "stroke-loss"} strokeWidth="1.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="absolute left-0 h-3 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-ink" style={{ top: `${scale.y(points[0].price)}%` }} />
      <span className={`absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${favourable ? "bg-gain" : "bg-loss"}`} style={{ left: "100%", top: `${scale.y(last.price)}%` }} />
    </span>
  );
}
