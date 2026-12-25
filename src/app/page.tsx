import Link from "next/link";
import { ActivityList } from "@/components/ActivityList";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";
import { HeroChart, type HeroSeries } from "@/components/HeroChart";
import { Performance } from "@/components/Performance";
import { SectionHead } from "@/components/Section";
import { SourceLink } from "@/components/SourceLink";
import { Sparkline } from "@/components/Sparkline";
import { StatusTag, VerificationTag } from "@/components/Status";
import { ASSETS } from "@/data/assets";
import { daysBetween, formatDate, formatMultiple, formatPrice, formatRate, plural } from "@/lib/format";
import { AS_OF, firstPriceDate, priceSeries } from "@/lib/prices";
import { getActivity, getClosingNext, getOverview, getPeople, getRecord, getViews } from "@/lib/repository";
import type { AssetSymbol } from "@/types";

const LEAD = "burniske-sol-2022";
/** Chosen to include calls that aged badly as well as those that aged well. */
const FEATURED = ["ehrsam-eth-2016", "saylor-btc-2013", "draper-btc-10k-2014", "morehead-btc-117k-2022", "wood-btc-500k-2021"];
const WATCH = ["chris-burniske", "tom-lee", "arthur-hayes", "fred-ehrsam", "geoff-kendrick", "tim-draper"];

const button = "inline-flex h-11 items-center rounded-[5px] px-5 font-medium transition-colors duration-150";

function heroSeries(asset: AssetSymbol, lead: string): HeroSeries {
  return {
    asset,
    name: ASSETS[asset].name,
    points: priceSeries(asset, firstPriceDate(asset), 420),
    calls: getViews().filter((v) => v.asset === asset && v.priceAtCall !== null),
    lead,
  };
}

export default function Home() {
  const overview = getOverview();
  const lead = getRecord(LEAD)!;
  const featured = FEATURED.map((id) => getRecord(id)!);
  const watch = WATCH.map((slug) => getPeople().find((p) => p.slug === slug)!);
  const closing = getClosingNext();
  const all = getActivity();
  const activity = [...all.filter((a) => a.kind === "update").slice(0, 2), ...all.filter((a) => a.kind !== "update").slice(0, 6)];

  return (
    <>
      <section className="shell pt-12 md:pt-16">
        <div className="grid items-end gap-x-10 gap-y-8 lg:grid-cols-[1fr_22rem]">
          <h1 className="display text-[clamp(3.25rem,9.2vw,7.75rem)]">Some saw it&nbsp;coming.</h1>
          <div className="lg:pb-3">
            <p className="max-w-md text-lg leading-[1.5] text-soft">Explore the people who recognized crypto’s biggest opportunities before the rest of the market.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/predictions" className={`${button} bg-accent text-paper hover:bg-accent-deep`}>Explore predictions</Link>
              <Link href="/people" className={`${button} border border-rule hover:border-ink`}>Discover people</Link>
            </div>
          </div>
        </div>
        <div className="mt-10 md:mt-12">
          <HeroChart series={[heroSeries("BTC", "morehead-btc-2013"), heroSeries("ETH", "ehrsam-eth-2016"), heroSeries("SOL", LEAD)]} />
        </div>
        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
          {[
            [overview.people, "People tracked"],
            [overview.predictions, "Predictions documented"],
            [overview.original, "Verified at the original source"],
            [overview.assets, "Assets covered"],
          ].map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-muted">{label}</dt>
              <dd className="heading figure text-[2.25rem]">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="shell mt-28 md:mt-40" aria-labelledby="calls">
        <SectionHead id="calls" title="Calls worth remembering" text="Some predictions aged better than others." action={<Link href="/predictions" className="link">All {overview.predictions} predictions</Link>} />

        <article className="mt-12 grid gap-x-16 gap-y-10 border-t border-ink pt-8 lg:grid-cols-[1.25fr_1fr]">
          <div className="flex flex-col justify-between gap-10">
            <div>
              <blockquote className="heading text-[1.75rem] leading-[1.15] md:text-[2.75rem]">
                <Link href={`/predictions/${LEAD}`} className="transition-colors hover:text-accent">“{lead.view.excerpt}”</Link>
              </blockquote>
              <p className="mt-6 max-w-lg text-base text-muted">{lead.prediction.summary}</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href={`/people/${lead.view.person.slug}`} className="flex items-center gap-3 hover:text-accent">
                <Avatar name={lead.view.person.name} image={lead.view.person.image} size={44} />
                <span>{lead.view.person.name}<span className="block text-xs text-muted">@{lead.view.person.handle}</span></span>
              </Link>
              <SourceLink href={lead.view.sourceUrl}>Original post</SourceLink>
              <VerificationTag level={lead.view.verification} />
            </div>
          </div>
          <div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-muted">Solana since the call</p>
                <Performance multiple={lead.view.multiple} favour={lead.view.favour} className="heading mt-1 block text-[3.25rem] md:text-[4rem]" />
              </div>
              <StatusTag status={lead.view.status} />
            </div>
            <Sparkline points={priceSeries("SOL", lead.view.publishedAt, 200)} favourable className="mt-6 h-40 w-full" />
            <div className="figure mt-5 flex justify-between border-t border-line pt-3">
              <span><span className="block text-xs text-muted">{formatDate(lead.view.publishedAt)}</span>{formatPrice(lead.view.priceAtCall!)}</span>
              <span className="text-right"><span className="block text-xs text-muted">{formatDate(AS_OF)}</span>{formatPrice(lead.view.latestPrice)}</span>
            </div>
          </div>
        </article>

        <ul className="mt-14 border-t border-line">
          {featured.map(({ view: v }) => (
            <li key={v.id} className="group relative grid gap-x-8 gap-y-5 border-b border-line py-8 md:grid-cols-2 lg:grid-cols-[12rem_minmax(0,1fr)_11rem_8.5rem] lg:items-start">
              <div className="flex items-start gap-3">
                <Avatar name={v.person.name} image={v.person.image} size={40} />
                <div>
                  <p>{v.person.name}</p>
                  <p className="text-xs text-muted">@{v.person.handle}</p>
                </div>
              </div>
              <div className="md:order-last md:col-span-2 lg:order-none lg:col-span-1">
                <h3 className="heading text-[1.375rem] leading-[1.25] md:text-2xl md:leading-[1.2]">
                  <Link href={`/predictions/${v.id}`} className="transition-colors after:absolute after:inset-0 group-hover:text-accent">{v.excerpt ? `“${v.excerpt}”` : v.title}</Link>
                </h3>
                <p className="figure mt-3 text-muted">{v.assetName} at {formatPrice(v.priceAtCall!)}, {formatDate(v.publishedAt)}</p>
                <p className="relative z-10 mt-3 flex w-fit flex-wrap gap-x-5 gap-y-1 text-xs"><SourceLink href={v.sourceUrl}>{v.sourceName}</SourceLink><VerificationTag level={v.verification} /></p>
              </div>
              <Sparkline points={priceSeries(v.asset, v.publishedAt, 90)} favourable={v.favour! >= 1} className="hidden h-14 w-full self-center lg:block" />
              <div className="flex items-baseline justify-between gap-4 md:flex-col md:items-end md:justify-start md:gap-2">
                <Performance multiple={v.multiple} favour={v.favour} className="heading text-2xl" />
                <StatusTag status={v.status} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="shell mt-28 md:mt-40" aria-labelledby="people">
        <SectionHead id="people" title="People worth watching" text="Judged by the record, not the following." action={<Link href="/people" className="link">All {overview.people} people</Link>} />
        <ul className="mt-12 grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
          {watch.map((p) => (
            <li key={p.slug} className="group relative flex flex-col border-b border-line py-7 sm:odd:pr-8 sm:even:border-l sm:even:pl-8 lg:border-l lg:px-8 lg:odd:pr-8 lg:[&:nth-child(3n+1)]:border-l-0 lg:[&:nth-child(3n+1)]:pl-0 lg:[&:nth-child(3n)]:pr-0">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  <Avatar name={p.name} image={p.image} size={48} />
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-medium tracking-[-0.01em]"><Link href={`/people/${p.slug}`} className="transition-colors after:absolute after:inset-0 group-hover:text-accent">{p.name}</Link></h3>
                    <p className="truncate text-xs text-muted">{p.handle ? `@${p.handle}` : p.identity}</p>
                  </div>
                </div>
                <FollowButton slug={p.slug} name={p.name} />
              </div>
              <p className="mb-6 mt-5 text-soft">{p.bio}</p>
              <dl className="figure mt-auto space-y-1.5">
                <div className="flex justify-between gap-4"><dt className="text-muted">Predictions</dt><dd>{p.stats.total}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">Hit rate</dt><dd>{p.stats.hitRate === null ? <span className="text-muted">Not scored</span> : `${formatRate(p.stats.hitRate)}, ${p.stats.successful} of ${p.stats.scored}`}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">Best call</dt><dd>{p.best ? <>{p.best.asset} at {formatPrice(p.best.priceAtCall!)}, <span className="text-gain">{formatMultiple(p.best.multiple!)}</span></> : "None in profit"}</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      </section>

      <section className="shell mt-28 grid gap-x-16 gap-y-16 md:mt-40 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <SectionHead title="Recent activity" text="New calls, settled outcomes and changes to the archive. Compiled from the record, not a live feed." />
          <div className="mt-8"><ActivityList items={activity} /></div>
        </div>
        <aside aria-labelledby="closing">
          <h2 id="closing" className="heading text-2xl">Still open</h2>
          <p className="mt-3 text-muted">Calls whose deadline has not passed.</p>
          <ul className="mt-8 border-t border-line">
            {closing.map((v) => {
              const days = daysBetween(AS_OF, v.deadline!);
              return (
                <li key={v.id} className="border-b border-line py-4">
                  <Link href={`/predictions/${v.id}`} className="group block">
                    <span className="flex justify-between gap-4 text-xs text-muted"><span>{v.person.name}</span><span className="figure">{days < 60 ? `${plural(days, "day")} left` : v.deadline!.slice(0, 4)}</span></span>
                    <span className="mt-1 block transition-colors group-hover:text-accent">{v.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </aside>
      </section>

      <section className="shell mt-28 md:mt-40">
        <div className="border-t border-ink pt-10 md:pt-14">
          <p className="display max-w-4xl text-[2.5rem] leading-[1.02] md:text-[4.5rem]">Don’t just follow the noise. Remember who was right.</p>
          <Link href="/predictions" className={`${button} mt-10 bg-accent text-paper hover:bg-accent-deep`}>Explore SIGHTEN</Link>
        </div>
      </section>
    </>
  );
}
