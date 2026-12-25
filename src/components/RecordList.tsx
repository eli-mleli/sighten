import Link from "next/link";
import { formatDate, formatPrice } from "@/lib/format";
import type { PredictionView } from "@/lib/repository";
import { Performance } from "./Performance";
import { SourceLink } from "./SourceLink";
import { StatusTag } from "./Status";

/** Chronological records, used on profiles and the following page. */
export function RecordList({ items, showPerson = false }: { items: PredictionView[]; showPerson?: boolean }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((r) => (
        <li key={r.id} className="group relative grid gap-x-6 gap-y-4 py-6 lg:grid-cols-[7rem_minmax(0,1fr)_7rem_7rem_7rem_8rem] lg:items-baseline">
          <div className="flex items-baseline justify-between lg:block">
            <time dateTime={r.publishedAt} className="figure text-muted">{formatDate(r.publishedAt)}</time>
            <StatusTag status={r.status} className="lg:hidden" />
          </div>
          <div className="min-w-0">
            {showPerson && <p className="mb-1 text-xs text-muted">{r.person.name}</p>}
            <h3 className="text-lg leading-snug tracking-[-0.015em]">
              <Link href={`/predictions/${r.id}`} className="transition-colors after:absolute after:inset-0 group-hover:text-accent">{r.title}</Link>
            </h3>
            <p className="relative z-10 mt-1.5 flex w-fit flex-wrap items-center gap-x-4 text-xs text-muted">
              <span>{r.assetName}</span>
              <SourceLink href={r.sourceUrl}>{r.sourceName}</SourceLink>
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-3 lg:contents">
            <div><dt className="text-2xs text-muted">At call</dt><dd className="figure">{r.priceAtCall === null ? <span className="text-muted">None</span> : formatPrice(r.priceAtCall)}</dd></div>
            <div><dt className="text-2xs text-muted">Latest</dt><dd className="figure">{formatPrice(r.latestPrice)}</dd></div>
            <div><dt className="text-2xs text-muted">Since then</dt><dd><Performance multiple={r.multiple} favour={r.favour} /></dd></div>
          </dl>
          <StatusTag status={r.status} className="hidden lg:inline-flex" />
        </li>
      ))}
    </ul>
  );
}
