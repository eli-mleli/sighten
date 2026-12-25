"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { formatAxisPrice, formatDate, formatPrice } from "@/lib/format";
import type { PricePoint } from "@/lib/prices";
import type { PredictionView } from "@/lib/repository";
import { Avatar } from "./Avatar";
import { linePath, makeScale, yearTicks } from "./chart";
import { Performance } from "./Performance";
import { StatusTag } from "./Status";

export interface HeroSeries {
  asset: string;
  name: string;
  points: PricePoint[];
  calls: PredictionView[];
  /** Call shown before the reader picks one. */
  lead: string;
}

/** Every priced call for an asset, placed where it happened on the price line. */
export function HeroChart({ series }: { series: HeroSeries[] }) {
  const [asset, setAsset] = useState(series[0].asset);
  const current = series.find((s) => s.asset === asset)!;
  const [picked, setPicked] = useState<string | null>(null);
  const call = current.calls.find((c) => c.id === picked) ?? current.calls.find((c) => c.id === current.lead)!;

  const scale = makeScale(current.points, [], 0.07);
  const path = linePath(current.points, scale);
  const years = yearTicks(current.points, 9);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-ink pt-4">
        <p className="text-xs text-muted">
          <span className="text-ink">{current.name}</span>, with every priced call on record marked where it was made. <span className="hidden md:inline">Log scale.</span>
        </p>
        <div role="group" aria-label="Asset" className="flex gap-5">
          {series.map((s) => (
            <button key={s.asset} type="button" aria-pressed={s.asset === asset} onClick={() => { setAsset(s.asset); setPicked(null); }} className={`border-b py-1 text-xs transition-colors ${s.asset === asset ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}>
              {s.name}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-4 h-[260px] md:h-[330px]">
        <div className="absolute inset-y-0 left-0 right-12">
          {scale.ticks.map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-line" style={{ top: `${scale.y(t)}%` }}>
              <span className="figure absolute left-full w-12 -translate-y-1/2 text-right font-mono text-2xs text-muted">{formatAxisPrice(t)}</span>
            </div>
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full overflow-visible">
            <motion.path key={asset} d={path} fill="none" className="stroke-ink" strokeWidth="1.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} />
          </svg>

          <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-accent transition-[left] duration-300 ease-out" style={{ left: `${scale.x(call.publishedAt)}%` }}>
            <span className={`absolute top-0 whitespace-nowrap text-2xs text-accent ${scale.x(call.publishedAt) > 60 ? "right-2.5" : "left-2.5"}`}>{call.person.name}</span>
          </div>

          {current.calls.map((c) => {
            const on = c.id === call.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-label={`${c.person.name}, ${formatDate(c.publishedAt)}, ${formatPrice(c.priceAtCall!)}: ${c.title}`}
                aria-pressed={on}
                onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(c.id)}
                onFocus={() => setPicked(c.id)}
                onClick={() => setPicked(c.id)}
                className={`group absolute flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ${on ? "z-20" : "z-10"}`}
                style={{ left: `${scale.x(c.publishedAt)}%`, top: `${scale.y(c.priceAtCall!)}%` }}
              >
                <span className={`rounded-full ring-2 ring-paper transition-all duration-150 ${on ? "size-3.5 bg-accent" : "size-2.5 border-[1.5px] border-ink bg-paper group-hover:bg-ink"}`} />
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative mr-12 mt-2 h-5" aria-hidden>
        {years.map((y, i) => (
          <span key={y} className={`${i % 2 ? "max-md:hidden " : ""}figure absolute -translate-x-1/2 text-2xs text-muted`} style={{ left: `${scale.x(`${y}-01-01`)}%` }}>{y}</span>
        ))}
      </div>

      <div className="mt-4 border-y border-line" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={call.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }}>
            <Link href={`/predictions/${call.id}`} className="group grid min-h-[190px] grid-cols-2 items-center gap-x-6 gap-y-3 py-4 lg:min-h-[76px] lg:grid-cols-[13rem_1fr_8rem_9rem_7.5rem]">
              <span className="flex items-center gap-3">
                <Avatar name={call.person.name} image={call.person.image} size={36} />
                <span className="min-w-0">
                  <span className="block truncate">{call.person.name}</span>
                  <span className="figure block text-xs text-muted">{formatDate(call.publishedAt)}</span>
                </span>
              </span>
              <span className="order-last col-span-2 line-clamp-2 text-base lg:order-none lg:col-span-1">{call.excerpt ? `“${call.excerpt}”` : call.title}</span>
              <span className="hidden lg:block">
                <span className="block text-2xs text-muted">Price at call</span>
                <span className="figure">{formatPrice(call.priceAtCall!)}</span>
              </span>
              <span className="justify-self-end text-right lg:justify-self-start lg:text-left">
                <span className="block text-2xs text-muted">{call.asset} since then</span>
                <Performance multiple={call.multiple} favour={call.favour} />
              </span>
              <span className="order-last col-span-2 lg:hidden"><StatusTag status={call.status} /></span>
              <StatusTag status={call.status} className="max-lg:!hidden justify-self-end" />
            </Link>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
