import Link from "next/link";
import { formatDate, formatPrice } from "@/lib/format";
import type { PredictionView } from "@/lib/repository";
import { STATUS_LABEL } from "./Status";

const LABEL_WIDTH = 19; // percent of the track

/** Calls placed to scale between the first one on record and today. */
export function Timeline({ calls, asOf }: { calls: PredictionView[]; asOf: string }) {
  const ordered = [...calls].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
  const start = Date.parse(`${ordered[0].publishedAt.slice(0, 4)}-01-01`);
  const end = Date.parse(asOf);
  const x = (d: string) => Math.round(((Date.parse(d) - start) / (end - start)) * 10_000) / 100;
  const y0 = Number(ordered[0].publishedAt.slice(0, 4));
  const y1 = Number(asOf.slice(0, 4));
  const step = Math.ceil((y1 - y0) / 8) || 1;
  const years = Array.from({ length: y1 - y0 + 1 }, (_, i) => y0 + i).filter((y) => (y - y0) % step === 0);

  // Lanes stack downward; a label takes the first lane where it has room.
  const lanes: number[] = [];
  const placed = ordered.map((call) => {
    const at = x(call.publishedAt);
    const left = Math.min(at, 100 - LABEL_WIDTH);
    let lane = lanes.findIndex((edge) => edge <= left);
    if (lane === -1) lane = lanes.length;
    lanes[lane] = left + LABEL_WIDTH + 1;
    return { call, at, left, lane };
  });
  const LANE = 100;

  return (
    <>
      <div className="relative hidden md:block" style={{ height: 44 + lanes.length * LANE }}>
        <div className="absolute inset-x-0 top-6 h-px bg-ink" />
        {years.map((y) => (
          <span key={y} className="figure absolute top-0 text-2xs text-muted" style={{ left: `${x(`${y}-01-01`)}%` }}>{y}</span>
        ))}
        {/* Stems first, so labels in upper lanes cover the ones passing behind them. */}
        {placed.map(({ call, at, lane }) => (
          <span key={call.id} className="absolute w-px bg-rule" style={{ left: `${at}%`, top: 24, height: 22 + lane * LANE }} />
        ))}
        {placed.map(({ call, at, left, lane }) => (
          <div key={call.id}>
            <span className="absolute top-6 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-2 ring-paper" style={{ left: `${at}%` }} />
            <Link href={`/predictions/${call.id}`} className="group absolute bg-paper pr-3" style={{ left: `${left}%`, top: 46 + lane * LANE, width: `${LABEL_WIDTH}%` }}>
              <span className="figure block text-2xs text-muted">{formatDate(call.publishedAt)}</span>
              <span className="mt-0.5 line-clamp-2 leading-snug transition-colors group-hover:text-accent">{call.title}</span>
              <span className="figure mt-1 block text-2xs text-muted">{call.asset} {call.priceAtCall === null ? "before a market" : formatPrice(call.priceAtCall)}, {STATUS_LABEL[call.status].toLowerCase()}</span>
            </Link>
          </div>
        ))}
      </div>

      <ol className="relative border-l border-ink md:hidden">
        {ordered.map((call) => (
          <li key={call.id} className="relative pb-7 pl-6 last:pb-0">
            <span className="absolute left-0 top-[5px] size-2.5 -translate-x-1/2 rounded-full bg-accent ring-2 ring-paper" />
            <Link href={`/predictions/${call.id}`}>
              <span className="figure block text-2xs text-muted">{formatDate(call.publishedAt)}</span>
              <span className="mt-1 block text-base leading-snug">{call.title}</span>
              <span className="figure mt-1 block text-xs text-muted">{call.asset} {call.priceAtCall === null ? "before a market" : formatPrice(call.priceAtCall)}, {STATUS_LABEL[call.status].toLowerCase()}</span>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
