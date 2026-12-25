"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { formatDate, formatPrice, plural } from "@/lib/format";
import type { PredictionView } from "@/lib/repository";
import type { Direction, Status, VerificationLevel } from "@/types";
import { Avatar } from "./Avatar";
import { Performance } from "./Performance";
import { Select } from "./Select";
import { StatusTag } from "./Status";

type Sort = "newest" | "oldest" | "highest" | "lowest" | "updated";

const EMPTY = { query: "", asset: "all", person: "all", direction: "all", outcome: "all", verification: "all" };
type Filters = typeof EMPTY;

const SORTS = [["newest", "Newest"], ["oldest", "Oldest"], ["highest", "Highest return"], ["lowest", "Lowest return"], ["updated", "Recently updated"]] as const;
const DIRECTIONS: [string, string][] = [["all", "Any"], ["bullish", "Bullish"], ["bearish", "Bearish"]] satisfies [Direction | "all", string][];
const OUTCOMES: [string, string][] = [["all", "Any"], ["active", "Active"], ["successful", "Successful"], ["unsuccessful", "Unsuccessful"], ["expired", "Expired"], ["unresolved", "Unresolved"]] satisfies [Status | "all", string][];
const VERIFICATIONS: [string, string][] = [["all", "Any"], ["original", "Original source"], ["press", "Press report"]] satisfies [VerificationLevel | "all", string][];

function compare(sort: Sort) {
  return (a: PredictionView, b: PredictionView) => {
    if (sort === "newest") return b.publishedAt.localeCompare(a.publishedAt);
    if (sort === "oldest") return a.publishedAt.localeCompare(b.publishedAt);
    if (sort === "updated") return b.updatedAt.localeCompare(a.updatedAt);
    // Calls made before a market existed have no return and always sort last.
    if (a.multiple === null || b.multiple === null) return a.multiple === b.multiple ? 0 : a.multiple === null ? 1 : -1;
    return sort === "highest" ? b.multiple - a.multiple : a.multiple - b.multiple;
  };
}

/** Lets search results link to a filtered archive, e.g. /predictions?asset=SOL. */
function UrlFilters({ onChange }: { onChange: (asset: string) => void }) {
  const asset = useSearchParams().get("asset");
  useEffect(() => {
    if (asset) onChange(asset);
  }, [asset, onChange]);
  return null;
}

export function PredictionArchive({ rows }: { rows: PredictionView[] }) {
  const router = useRouter();
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [sort, setSort] = useState<Sort>("newest");
  const set = (patch: Partial<Filters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    // Once the reader changes anything, the address no longer describes the view.
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
  };

  const assets = useMemo<[string, string][]>(() => [["all", "All"], ...[...new Map(rows.map((r) => [r.asset, r.assetName] as [string, string]))].sort((a, b) => a[1].localeCompare(b[1]))], [rows]);
  const people = useMemo<[string, string][]>(() => [["all", "All"], ...[...new Map(rows.map((r) => [r.person.slug, r.person.name] as [string, string]))].sort((a, b) => a[1].localeCompare(b[1]))], [rows]);
  const [fromUrl] = useState(() => (asset: string) => setFilters({ ...EMPTY, asset }));

  const shown = useMemo(() => {
    const words = filters.query.toLowerCase().replace(/[@$]/g, " ").split(/\s+/).filter(Boolean);
    return rows
      .filter((r) => {
        const text = `${r.person.name} ${r.person.handle ?? ""} ${r.asset} ${r.assetName} ${r.title} ${r.excerpt ?? ""} ${r.publishedAt.slice(0, 4)}`.toLowerCase();
        return (
          words.every((w) => text.includes(w)) &&
          (filters.asset === "all" || r.asset === filters.asset) &&
          (filters.person === "all" || r.person.slug === filters.person) &&
          (filters.direction === "all" || r.direction === filters.direction) &&
          (filters.outcome === "all" || r.status === filters.outcome) &&
          (filters.verification === "all" || r.verification === filters.verification)
        );
      })
      .sort(compare(sort));
  }, [rows, filters, sort]);

  const filtered = JSON.stringify(filters) !== JSON.stringify(EMPTY);

  const header = (label: string, key?: "published" | "performance", align = "") => {
    if (!key) return <th scope="col" className={`whitespace-nowrap py-3 pr-5 font-normal ${align}`}>{label}</th>;
    const pair: [Sort, Sort] = key === "published" ? ["newest", "oldest"] : ["highest", "lowest"];
    const dir = sort === pair[0] ? "descending" : sort === pair[1] ? "ascending" : undefined;
    return (
      <th scope="col" aria-sort={dir} className={`whitespace-nowrap py-3 pr-5 font-normal ${align}`}>
        <button type="button" onClick={() => setSort(sort === pair[0] ? pair[1] : pair[0])} className={`transition-colors hover:text-ink ${dir ? "text-ink" : ""}`}>
          {label}<span aria-hidden className="inline-block w-3 text-right">{dir === "descending" ? "↓" : dir === "ascending" ? "↑" : ""}</span>
        </button>
      </th>
    );
  };

  return (
    <div className="shell">
      <Suspense fallback={null}><UrlFilters onChange={fromUrl} /></Suspense>

      <div className="grid grid-cols-2 items-center gap-2.5 sm:flex sm:flex-wrap">
        <label className="col-span-2 flex h-9 w-full items-center gap-2 rounded-[5px] border border-rule px-3 focus-within:border-ink lg:w-60">
          <Search size={14} className="shrink-0 text-muted" aria-hidden />
          <input value={filters.query} onChange={(e) => set({ query: e.target.value })} placeholder="Search predictions" aria-label="Search predictions" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted md:text-xs" />
        </label>
        <Select label="Asset" value={filters.asset} options={assets} onChange={(asset) => set({ asset })} />
        <Select label="Person" value={filters.person} options={people} onChange={(person) => set({ person })} />
        <Select label="Direction" value={filters.direction} options={DIRECTIONS} onChange={(direction) => set({ direction })} />
        <Select label="Outcome" value={filters.outcome} options={OUTCOMES} onChange={(outcome) => set({ outcome })} />
        <Select className="max-sm:col-span-2" label="Source" value={filters.verification} options={VERIFICATIONS} onChange={(verification) => set({ verification })} />
      </div>

      <div className="mt-6 flex min-h-9 flex-wrap items-center justify-between gap-3">
        <p className="figure text-xs text-muted" aria-live="polite">
          {filtered ? `${shown.length} of ${plural(rows.length, "prediction")}` : plural(rows.length, "prediction")}
          {filtered && <button type="button" onClick={() => set(EMPTY)} className="link ml-3 text-ink">Clear filters</button>}
        </p>
        <Select label="Sort" value={sort} options={SORTS} onChange={setSort} />
      </div>

      {shown.length === 0 ? (
        <div className="mt-3 border-y border-line py-20 text-center">
          <p className="text-base">No predictions match these filters.</p>
          <button type="button" onClick={() => set(EMPTY)} className="link mt-3 text-accent">Clear filters</button>
        </div>
      ) : (
        <>
          <table className="mt-3 hidden w-full border-collapse text-left lg:table">
            <thead className="sticky top-16 z-10 bg-paper text-xs text-muted shadow-[inset_0_-1px_0_var(--color-rule)]">
              <tr>
                {header("Person")}{header("Asset")}{header("Prediction")}{header("Published", "published")}
                {header("Price at call", undefined, "text-right")}{header("Latest price", undefined, "text-right")}
                {header("Performance", "performance", "text-right")}
                <th scope="col" className="w-32 py-3 pl-3 font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} onClick={(e) => { if (!(e.target as HTMLElement).closest("a")) router.push(`/predictions/${r.id}`); }} className="group cursor-pointer border-b border-line transition-colors hover:bg-sunk">
                  <td className="py-4 pr-5">
                    <Link href={`/people/${r.person.slug}`} className="flex items-center gap-3 whitespace-nowrap hover:text-accent">
                      <Avatar name={r.person.name} image={r.person.image} size={32} />{r.person.name}
                    </Link>
                  </td>
                  <td className="py-4 pr-5 font-mono text-xs">{r.asset}</td>
                  <td className="w-full max-w-0 py-4 pr-5">
                    <Link href={`/predictions/${r.id}`} className="line-clamp-2 text-pretty group-hover:text-accent">{r.title}</Link>
                  </td>
                  <td className="figure whitespace-nowrap py-4 pr-5 text-muted">{formatDate(r.publishedAt)}</td>
                  <td className="figure whitespace-nowrap py-4 pr-5 text-right">{r.priceAtCall === null ? <span className="text-muted">None</span> : formatPrice(r.priceAtCall)}</td>
                  <td className="figure whitespace-nowrap py-4 pr-5 text-right">{formatPrice(r.latestPrice)}</td>
                  <td className="whitespace-nowrap py-4 pr-5 text-right"><Performance multiple={r.multiple} favour={r.favour} /></td>
                  <td className="py-4 pl-3"><StatusTag status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="mt-3 divide-y divide-line border-y border-line lg:hidden">
            {shown.map((r) => (
              <li key={r.id}>
                <Link href={`/predictions/${r.id}`} className="block py-5">
                  <span className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-2.5"><Avatar name={r.person.name} image={r.person.image} size={28} />{r.person.name}</span>
                    <StatusTag status={r.status} />
                  </span>
                  <span className="mt-3 block text-lg leading-snug tracking-[-0.015em]">{r.title}</span>
                  <span className="mt-4 grid grid-cols-3 gap-3">
                    <span><span className="block text-2xs text-muted">{formatDate(r.publishedAt)}</span><span className="figure">{r.priceAtCall === null ? "No market" : formatPrice(r.priceAtCall)}</span></span>
                    <span><span className="block text-2xs text-muted">{r.asset} latest</span><span className="figure">{formatPrice(r.latestPrice)}</span></span>
                    <span className="text-right"><span className="block text-2xs text-muted">Performance</span><Performance multiple={r.multiple} favour={r.favour} /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="mt-6 max-w-3xl text-xs text-muted">
        Performance is the asset’s price change since publication, coloured by whether it favours the caller. It does not decide the status: a call is successful only if its own target was met in time.
      </p>
    </div>
  );
}
