import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ActivityList } from "@/components/ActivityList";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";
import { RecordList } from "@/components/RecordList";
import { SourceLink } from "@/components/SourceLink";
import { Timeline } from "@/components/Timeline";
import { ASSETS } from "@/data/assets";
import { formatDate, formatMultiple, formatPrice, formatRate, plural } from "@/lib/format";
import { AS_OF } from "@/lib/prices";
import { getActivityFor, getPeople, getPerson, getRecordsFor } from "@/lib/repository";

interface Props { params: Promise<{ slug: string }> }

export const dynamicParams = false;
export const generateStaticParams = () => getPeople().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const person = getPerson((await params).slug);
  return person ? { title: person.name, description: person.bio } : {};
}

function Stat({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="border-t border-line py-4">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="heading figure mt-1.5 text-[1.75rem]">{value}</dd>
      {note && <dd className="mt-1.5 text-xs text-muted">{note}</dd>}
    </div>
  );
}

export default async function PersonPage({ params }: Props) {
  const person = getPerson((await params).slug);
  if (!person) notFound();
  const { stats } = person;
  const calls = getRecordsFor(person.slug).map((r) => r.view);
  const activity = getActivityFor(person.slug).filter((a) => a.kind !== "historical").slice(0, 6);
  const none = <span className="text-muted">None</span>;

  return (
    <>
      <header className="shell pt-8 md:pt-10">
        <Link href="/people" className="text-xs text-muted hover:text-ink">People</Link>
        <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-[auto_1fr_auto] md:gap-10">
          <Avatar name={person.name} image={person.image} size={132} />
          <div>
            <h1 className="display text-[2.75rem] md:text-[4rem]">{person.name}</h1>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-muted">
              {person.handle ? <SourceLink href={`https://x.com/${person.handle}`} className="text-ink">@{person.handle}</SourceLink> : <span>No public X account on record</span>}
              <span>{person.identity}</span>
            </p>
            <p className="mt-5 max-w-xl text-base text-soft">{person.bio}</p>
          </div>
          <div className="flex items-center gap-5 md:flex-col md:items-end md:gap-3">
            <FollowButton slug={person.slug} name={person.name} size="md" />
            <p className="text-xs text-muted md:text-right">Tracked since <span className="figure">{formatDate(person.trackedSince)}</span></p>
          </div>
        </div>
      </header>

      <section className="shell mt-14 md:mt-20" aria-labelledby="performance">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="performance" className="heading text-2xl">Performance</h2>
          <p className="text-xs text-muted">Calculated from the {plural(stats.total, "record")} below. <Link href="/methodology" className="link">How it works</Link></p>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-x-6 border-b border-line md:grid-cols-4 md:gap-x-10">
          <Stat label="Documented predictions" value={stats.total} note={[stats.active && `${stats.active} active`, stats.unresolved && `${stats.unresolved} unresolved`].filter(Boolean).join(", ") || "All scored"} />
          <Stat label="Successful" value={stats.successful} note={stats.hitRate === null ? "Nothing scored yet" : `${formatRate(stats.hitRate)} of ${plural(stats.scored, "scored call")}`} />
          <Stat label="Missed" value={stats.unsuccessful + stats.expired} note={stats.expired ? `${stats.expired} reached the target late` : "Unsuccessful or expired"} />
          <Stat label="Typical return" value={stats.medianReturn === null ? none : formatMultiple(stats.medianReturn)} note={stats.medianReturn === null ? "No price at publication" : stats.priced === 1 ? "One priced call" : `Median of ${stats.priced}, bearish calls inverted`} />
          <div className="col-span-2 border-t border-line py-4">
            <dt className="text-xs text-muted">Best call by price since publication</dt>
            <dd className="mt-1.5 text-base">
              {person.best ? (
                <Link href={`/predictions/${person.best.id}`} className="hover:text-accent">{person.best.title}<span className="figure block text-xs text-muted">{person.best.assetName} at {formatPrice(person.best.priceAtCall!)}, <span className="text-gain">{formatMultiple(person.best.multiple!)}</span> since. {person.best.status === "successful" ? "Met its target." : "Not counted as successful."}</span></Link>
              ) : <span className="text-muted">{stats.priced ? "No call is currently in profit" : "The only call predates any market price"}</span>}
            </dd>
          </div>
          <div className="col-span-2 border-t border-line py-4">
            <dt className="text-xs text-muted">Assets covered</dt>
            <dd className="mt-1.5 text-base">{stats.assets.map((a) => ASSETS[a].name).join(", ")}</dd>
          </div>
        </dl>
      </section>

      <section className="shell mt-20 md:mt-28" aria-labelledby="timeline">
        <h2 id="timeline" className="heading text-2xl">Timeline</h2>
        <div className="mt-8"><Timeline calls={calls} asOf={AS_OF} /></div>
      </section>

      <section className="shell mt-16 md:mt-20" aria-labelledby="history">
        <h2 id="history" className="heading text-2xl">Prediction history</h2>
        <div className="mt-6"><RecordList items={calls} /></div>
      </section>

      {person.openClaims.length > 0 && (
        <section id="open-claims" className="shell mt-20 md:mt-28">
          <h2 className="heading text-2xl">Claims held back</h2>
          <ul className="mt-6 border-t border-line">
            {person.openClaims.map((c) => (
              <li key={c.claim} className="grid gap-x-10 gap-y-3 border-b border-line py-6 md:grid-cols-2">
                <p className="text-lg leading-snug tracking-[-0.015em]">{c.claim}</p>
                <p className="text-muted">{c.finding}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="shell mt-20 md:mt-28" aria-labelledby="latest">
        <h2 id="latest" className="heading text-2xl">Latest activity</h2>
        <p className="mt-3 max-w-xl text-muted">Outcomes, calls made this year and changes to this record. SIGHTEN does not read live posts from X.</p>
        <div className="mt-6">
          {activity.length ? <ActivityList items={activity} showPerson={false} /> : <p className="border-y border-line py-10 text-muted">Nothing has changed since this record was added on {formatDate(person.trackedSince)}. The last documented call was on {formatDate(stats.lastActivity)}.</p>}
        </div>
      </section>
    </>
  );
}
