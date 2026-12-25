"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { formatDate, formatMultiple, formatPrice, formatRate, plural } from "@/lib/format";
import type { PersonView } from "@/lib/repository";
import { Avatar } from "./Avatar";
import { FollowButton } from "./FollowButton";
import { Select, Tabs } from "./Select";

type AssetFilter = "all" | "BTC" | "ETH" | "SOL" | "other";
type Order = "recent" | "successful" | "documented" | "early";

const ASSETS = [["all", "All"], ["BTC", "Bitcoin"], ["ETH", "Ethereum"], ["SOL", "Solana"], ["other", "Other"]] as const;
const ORDERS = [["recent", "Recently active"], ["successful", "Most successful"], ["documented", "Most documented calls"], ["early", "Early calls"]] as const;
const MAJOR = ["BTC", "ETH", "SOL"];

const ORDER: Record<Order, (a: PersonView, b: PersonView) => number> = {
  recent: (a, b) => b.stats.lastActivity.localeCompare(a.stats.lastActivity),
  successful: (a, b) => b.stats.successful - a.stats.successful || (b.stats.hitRate ?? -1) - (a.stats.hitRate ?? -1) || b.stats.total - a.stats.total,
  documented: (a, b) => b.stats.total - a.stats.total || b.stats.lastActivity.localeCompare(a.stats.lastActivity),
  early: (a, b) => a.stats.firstCall.localeCompare(b.stats.firstCall),
};

export function PeopleDirectory({ people }: { people: PersonView[] }) {
  const [asset, setAsset] = useState<AssetFilter>("all");
  const [order, setOrder] = useState<Order>("recent");
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const words = query.toLowerCase().replace(/@/g, " ").split(/\s+/).filter(Boolean);
    return people
      .filter((p) => {
        const text = `${p.name} ${p.handle ?? ""} ${p.identity}`.toLowerCase();
        const covers = asset === "all" || (asset === "other" ? p.stats.assets.some((a) => !MAJOR.includes(a)) : p.stats.assets.includes(asset));
        // "Early calls" is a filter as well as an order: it needs a call that came before a tenfold rise.
        return covers && words.every((w) => text.includes(w)) && (order !== "early" || p.earlyBest !== null);
      })
      .sort(ORDER[order]);
  }, [people, asset, order, query]);

  const reset = () => { setAsset("all"); setOrder("recent"); setQuery(""); };

  return (
    <div className="shell">
      <div className="flex flex-col-reverse justify-between gap-5 border-b border-line lg:flex-row lg:items-end">
        <Tabs label="Asset" value={asset} options={ASSETS} onChange={setAsset} />
        <div className="flex flex-wrap gap-2.5 lg:pb-3">
          <label className="flex h-9 w-full items-center gap-2 rounded-[5px] border border-rule px-3 focus-within:border-ink sm:w-60">
            <Search size={14} className="shrink-0 text-muted" aria-hidden />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, @handle or company" aria-label="Search people" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted md:text-xs" />
          </label>
          <Select label="Order" value={order} options={ORDERS} onChange={setOrder} />
        </div>
      </div>

      <p className="figure py-4 text-xs text-muted" aria-live="polite">
        {shown.length === people.length ? plural(people.length, "person", "people") : `${shown.length} of ${plural(people.length, "person", "people")}`}
        {order === "early" && ". Only people with a bullish call made before a tenfold rise, earliest first."}
      </p>

      {shown.length === 0 ? (
        <div className="border-y border-line py-20 text-center">
          <p className="text-base">Nobody on record matches this search.</p>
          <button type="button" onClick={reset} className="link mt-3 text-accent">Show everyone</button>
        </div>
      ) : (
        <ul className="border-t border-line">
          {shown.map((p) => (
            <li key={p.slug} className="group relative grid grid-cols-[1fr_auto] gap-x-6 gap-y-5 border-b border-line py-6 lg:grid-cols-[minmax(0,1fr)_5rem_6.5rem_12rem_7rem_auto] lg:items-center">
              <div className="flex min-w-0 gap-4">
                <Avatar name={p.name} image={p.image} size={52} />
                <div className="min-w-0">
                  <h2 className="text-base font-medium tracking-[-0.01em]">
                    <Link href={`/people/${p.slug}`} className="transition-colors after:absolute after:inset-0 group-hover:text-accent">{p.name}</Link>
                  </h2>
                  <p className="text-xs text-muted">{p.handle ? `@${p.handle}` : p.identity}</p>
                  <p className="mt-2 hidden max-w-md text-soft lg:block">{p.bio}</p>
                </div>
              </div>
              <div className="lg:order-last"><FollowButton slug={p.slug} name={p.name} /></div>
              <p className="col-span-2 text-soft lg:hidden">{p.bio}</p>
              <dl className="col-span-2 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 lg:contents">
                <div><dt className="text-2xs text-muted">Predictions</dt><dd className="figure mt-0.5">{p.stats.total}</dd></div>
                <div>
                  <dt className="text-2xs text-muted">Hit rate</dt>
                  <dd className="figure mt-0.5">
                    {p.stats.hitRate === null ? <span className="text-muted">Not scored</span> : <>{formatRate(p.stats.hitRate)} <span className="text-xs text-muted">{p.stats.successful} of {p.stats.scored}</span></>}
                  </dd>
                </div>
                <div>
                  <dt className="text-2xs text-muted">Best call</dt>
                  <dd className="figure mt-0.5">
                    {p.best ? <>{p.best.asset} at {formatPrice(p.best.priceAtCall!)}, <span className="text-gain">{formatMultiple(p.best.multiple!)}</span></> : <span className="text-muted">{p.stats.priced ? "None in profit" : "Made before a market"}</span>}
                  </dd>
                </div>
                <div><dt className="text-2xs text-muted">Last call</dt><dd className="figure mt-0.5">{formatDate(p.stats.lastActivity)}</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
