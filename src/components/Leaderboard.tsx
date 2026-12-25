"use client";

import { Info } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { formatMultiple, formatPrice, formatRate, plural } from "@/lib/format";
import type { PersonView } from "@/lib/repository";
import { Avatar } from "./Avatar";
import { FollowButton } from "./FollowButton";
import { Tabs } from "./Select";

type Board = "hit" | "return" | "count" | "early" | "consistent";

const MIN_SCORED = 3;
const MIN_PRICED = 2;

interface BoardDef {
  tab: string;
  method: string;
  /** Null means the person does not qualify. */
  value: (p: PersonView) => number | null;
  tiebreak?: (p: PersonView) => number;
  show: (p: PersonView) => ReactNode;
  basis: (p: PersonView) => string;
  excluded: (p: PersonView) => string;
}

const BOARDS: Record<Board, BoardDef> = {
  hit: {
    tab: "Hit rate",
    method: `Successful calls divided by all scored calls. Expired calls count as misses. Active and unresolved calls are left out. At least ${MIN_SCORED} scored calls are needed, so one lucky call cannot top the list.`,
    value: (p) => (p.stats.scored >= MIN_SCORED ? p.stats.hitRate : null),
    tiebreak: (p) => p.stats.scored,
    show: (p) => formatRate(p.stats.hitRate!),
    basis: (p) => `${p.stats.successful} of ${p.stats.scored} scored calls`,
    excluded: (p) => (p.stats.scored ? `${plural(p.stats.scored, "scored call")}, needs ${MIN_SCORED}` : "No scored calls"),
  },
  return: {
    tab: "Typical return",
    method: `The median price change since publication across a person’s calls, with bearish calls inverted. The median is used because a single 2013 call would swamp an average. At least ${MIN_PRICED} priced calls are needed.`,
    value: (p) => (p.stats.priced >= MIN_PRICED ? p.stats.medianReturn : null),
    show: (p) => formatMultiple(p.stats.medianReturn!),
    basis: (p) => `Median of ${plural(p.stats.priced, "priced call")}`,
    excluded: (p) => (p.stats.priced ? `${plural(p.stats.priced, "priced call")}, needs ${MIN_PRICED}` : "No priced calls"),
  },
  count: {
    tab: "Successful calls",
    method: "The number of calls that met their own target inside their own window. Ties go to the higher hit rate.",
    value: (p) => (p.stats.successful > 0 ? p.stats.successful : null),
    tiebreak: (p) => p.stats.hitRate ?? 0,
    show: (p) => p.stats.successful,
    basis: (p) => `${plural(p.stats.scored, "scored call")}, ${p.stats.total} on record`,
    excluded: (p) => (p.stats.scored ? "No successful calls" : "No scored calls"),
  },
  early: {
    tab: "Early calls",
    method: "A person’s best bullish call made before the asset went on to trade at ten times the price or more. Ranked by the price change from publication to today. Being early is not the same as being successful, so the status is shown beside it.",
    value: (p) => p.earlyBest?.multiple ?? null,
    show: (p) => formatMultiple(p.earlyBest!.multiple!),
    basis: (p) => `${p.earlyBest!.assetName} at ${formatPrice(p.earlyBest!.priceAtCall!)} in ${p.earlyBest!.publishedAt.slice(0, 4)}, ${p.earlyBest!.status}`,
    excluded: (p) => (p.stats.priced ? "No call before a tenfold rise" : "Call made before a market existed"),
  },
  consistent: {
    tab: "Consistency",
    method: `The share of a person’s priced calls where the price today is on the right side of the price at publication. It ignores targets, so it shows direction only. At least ${MIN_PRICED} priced calls are needed.`,
    value: (p) => (p.stats.priced >= MIN_PRICED ? p.stats.consistency : null),
    tiebreak: (p) => p.stats.priced,
    show: (p) => formatRate(p.stats.consistency!),
    basis: (p) => `${Math.round(p.stats.consistency! * p.stats.priced)} of ${plural(p.stats.priced, "priced call")}`,
    excluded: (p) => (p.stats.priced ? `${plural(p.stats.priced, "priced call")}, needs ${MIN_PRICED}` : "No priced calls"),
  },
};

const TABS = (Object.keys(BOARDS) as Board[]).map((k) => [k, BOARDS[k].tab] as const);

export function Leaderboard({ people }: { people: PersonView[] }) {
  const [board, setBoard] = useState<Board>("hit");
  const def = BOARDS[board];
  const ranked = people
    .flatMap((person) => { const value = def.value(person); return value === null ? [] : [{ person, value, tie: def.tiebreak?.(person) ?? 0 }]; })
    .sort((a, b) => b.value - a.value || b.tie - a.tie || a.person.name.localeCompare(b.person.name));
  const rest = people.filter((p) => def.value(p) === null);
  // Equal value and equal tiebreak share a rank.
  const rankOf = (i: number) => ranked.findIndex((r) => r.value === ranked[i].value && r.tie === ranked[i].tie) + 1;

  return (
    <div className="shell">
      <div className="border-b border-line"><Tabs label="Ranking" value={board} options={TABS} onChange={setBoard} /></div>

      <p className="flex max-w-3xl gap-2.5 py-6 text-muted" aria-live="polite">
        <Info size={15} className="mt-[3px] shrink-0" aria-hidden />
        <span>{def.method} <Link href="/methodology" className="link text-ink">Full methodology</Link></span>
      </p>

      <ol className="border-t border-ink">
        {ranked.map(({ person }, i) => (
          <li key={person.slug} className="group relative grid grid-cols-[1.75rem_1fr_auto] items-center gap-x-3 border-b border-line py-5 md:grid-cols-[3.5rem_1.3fr_1fr_9rem_auto] md:gap-x-6 md:py-6">
            <span className="figure text-muted md:text-lg">{rankOf(i)}</span>
            <span className="flex min-w-0 items-center gap-3 md:gap-4">
              <Avatar name={person.name} image={person.image} size={44} />
              <span className="min-w-0">
                <Link href={`/people/${person.slug}`} className="block truncate text-base font-medium tracking-[-0.01em] transition-colors after:absolute after:inset-0 group-hover:text-accent">{person.name}</Link>
                <span className="block text-xs text-muted">{person.identity}</span>
                <span className="figure mt-1 block text-xs text-muted md:hidden">{def.basis(person)}</span>
              </span>
            </span>
            <span className="figure hidden text-muted md:block">{def.basis(person)}</span>
            <span className="heading figure text-right text-2xl md:text-[2rem]">{def.show(person)}</span>
            <span className="hidden md:block"><FollowButton slug={person.slug} name={person.name} /></span>
          </li>
        ))}
      </ol>

      {rest.length > 0 && (
        <section className="mt-12" aria-label="Not ranked">
          <h2 className="text-base font-medium">Not ranked here</h2>
          <ul className="mt-4 grid gap-x-10 border-t border-line sm:grid-cols-2">
            {rest.map((p) => (
              <li key={p.slug} className="flex items-baseline justify-between gap-4 border-b border-line py-3">
                <Link href={`/people/${p.slug}`} className="hover:text-accent">{p.name}</Link>
                <span className="figure text-right text-xs text-muted">{def.excluded(p)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
