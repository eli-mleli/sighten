import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";
import { Performance } from "@/components/Performance";
import { PriceChart } from "@/components/PriceChart";
import { RecordList } from "@/components/RecordList";
import { SourceLink } from "@/components/SourceLink";
import { STATUS_MEANING, StatusTag, VERIFICATION_MEANING, VerificationTag } from "@/components/Status";
import { XPost } from "@/components/XPost";
import { formatDate, formatMultiple, formatPrice } from "@/lib/format";
import { AS_OF, firstPriceDate, priceSeries } from "@/lib/prices";
import { getRecord, getRecords, getRecordsFor } from "@/lib/repository";
import type { SourceKind } from "@/types";

interface Props { params: Promise<{ id: string }> }

export const dynamicParams = false;
export const generateStaticParams = () => getRecords().map(({ view }) => ({ id: view.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const record = getRecord((await params).id);
  return record ? { title: `${record.view.person.name}: ${record.view.title}`, description: record.prediction.summary } : {};
}

const KIND: Record<SourceKind, string> = { x: "Post on X", email: "Email", essay: "Essay", letter: "Investor letter", video: "Video", registry: "Prediction registry", press: "Press report" };

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-t border-line py-4">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="figure mt-1 text-lg tracking-[-0.015em]">{children}</dd>
    </div>
  );
}

/** A lead-in of about 8% of the span, so the publication marker is not on the edge. */
function chartStart(asset: Parameters<typeof firstPriceDate>[0], published: string) {
  const first = firstPriceDate(asset);
  if (published < first) return first;
  const lead = Math.max(30 * 864e5, (Date.parse(AS_OF) - Date.parse(published)) * 0.08);
  const from = new Date(Date.parse(published) - lead).toISOString().slice(0, 10);
  return from < first ? first : from;
}

export default async function PredictionPage({ params }: Props) {
  const record = getRecord((await params).id);
  if (!record) notFound();
  const { prediction: p, evaluation, view: v } = record;
  const { terms } = p;
  const points = priceSeries(p.asset, chartStart(p.asset, p.publishedAt), 360);
  const after = priceSeries(p.asset, p.publishedAt, 2);
  const high = after.reduce((a, b) => (b.price > a.price ? b : a));
  const low = after.reduce((a, b) => (b.price < a.price ? b : a));
  const others = getRecordsFor(p.personSlug).filter((r) => r.view.id !== v.id).map((r) => r.view);
  const primary = p.verification.level === "original";

  return (
    <article>
      <header className="shell pt-8 md:pt-10">
        <Link href="/predictions" className="text-xs text-muted hover:text-ink">Predictions</Link>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-5 md:mt-10">
          <Link href={`/people/${v.person.slug}`} className="flex items-center gap-3.5 hover:text-accent">
            <Avatar name={v.person.name} image={v.person.image} size={48} />
            <span className="text-base">{v.person.name}<span className="block text-xs text-muted">{v.person.handle ? `@${v.person.handle}` : "No public X account on record"}</span></span>
          </Link>
          <FollowButton slug={v.person.slug} name={v.person.name} />
        </div>
        <h1 className="display mt-8 max-w-5xl text-[2.25rem] leading-[1.03] md:text-[4rem]">{v.title}</h1>
        <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-2">
          <StatusTag status={v.status} className="!text-sm" />
          <VerificationTag level={v.verification} />
          <span className="text-xs text-muted">{v.assetName}, {v.direction}</span>
        </div>
        <dl className="mt-10 grid grid-cols-2 gap-x-6 border-b border-line md:grid-cols-4 md:gap-x-10">
          <Fact label="Published">{formatDate(v.publishedAt)}</Fact>
          <Fact label="Price at publication">{v.priceAtCall === null ? <span className="text-muted">No market yet</span> : formatPrice(v.priceAtCall)}</Fact>
          <Fact label={`Latest price, ${formatDate(AS_OF)}`}>{formatPrice(v.latestPrice)}</Fact>
          <Fact label="Since publication"><Performance multiple={v.multiple} favour={v.favour} /></Fact>
        </dl>
      </header>

      <section className="shell mt-20 md:mt-28" aria-labelledby="evidence">
        <h2 id="evidence" className="heading text-[1.75rem] md:text-[2.25rem]">Original evidence</h2>
        <div className="mt-8 grid grid-cols-1 gap-x-16 gap-y-12 border-t border-ink pt-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div>
            <p className="text-xs text-muted">{p.excerpt ? "In their words" : "Paraphrased. No direct quotation was available"}</p>
            {p.excerpt ? (
              <blockquote className="heading mt-3 text-[1.625rem] leading-[1.2] md:text-[2.25rem]">“{p.excerpt}”</blockquote>
            ) : (
              <p className="heading mt-3 text-[1.625rem] leading-[1.2] text-soft md:text-[2rem]">{p.summary}</p>
            )}
            <div className="mt-6 border-l-2 border-accent pl-4">
              <SourceLink href={p.source.url} className="text-base">{p.source.title}</SourceLink>
              <p className="figure mt-0.5 text-xs text-muted">{KIND[p.source.kind]}, {p.source.kind === "x" ? "" : `${p.source.publisher}, `}{formatDate(p.publishedAt)}{p.source.kind === "x" && " UTC"}</p>
            </div>
            {p.source.kind === "x" && <XPost url={p.source.url} />}
          </div>

          <div className="space-y-8">
            {p.excerpt && <div><h3 className="font-medium">Context</h3><p className="mt-1.5 text-soft">{p.summary}</p></div>}
            <div>
              <h3 className="font-medium">Verification</h3>
              <p className="mt-1.5 text-soft">{VERIFICATION_MEANING[p.verification.level]} {p.verification.note}</p>
              <p className="figure mt-1.5 text-xs text-muted">Checked {formatDate(p.verification.checkedOn)}</p>
            </div>
            {p.corroboration.length > 0 && (
              <div>
                <h3 className="font-medium">{primary ? "Also recorded by" : "Supporting sources"}</h3>
                <ul className="mt-1.5 space-y-2">{p.corroboration.map((s) => <li key={s.url}><SourceLink href={s.url}>{s.title}</SourceLink><span className="block text-xs text-muted">{s.publisher}</span></li>)}</ul>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="shell mt-20 md:mt-28" aria-labelledby="performed">
        <h2 id="performed" className="heading text-[1.75rem] md:text-[2.25rem]">How this prediction performed</h2>
        <div className="mt-10">
          <PriceChart points={points} assetName={v.assetName} published={v.priceAtCall === null ? null : { date: v.publishedAt, price: v.priceAtCall }} target={terms.type === "target" || terms.type === "on-date" ? terms.price : null} deadline={v.deadline} reachedOn={evaluation.reachedOn} />
        </div>
        <dl className="mt-12 grid gap-x-10 md:grid-cols-3">
          <Fact label="Terms as we read them">{terms.label}</Fact>
          <Fact label="Status"><StatusTag status={v.status} className="!text-lg" /><span className="mt-1 block text-sm tracking-normal text-soft">{evaluation.reason || STATUS_MEANING[v.status]}{evaluation.resolvedOn ? ` Settled ${formatDate(evaluation.resolvedOn)}.` : ""}</span></Fact>
          <Fact label="Range since publication">
            {formatPrice(low.price)} to {formatPrice(high.price)}
            <span className="mt-1 block text-sm tracking-normal text-soft">High on {formatDate(high.date)}{v.priceAtCall !== null && high.price > v.priceAtCall ? `, ${formatMultiple(high.price / v.priceAtCall)} from the call` : ""}.</span>
          </Fact>
        </dl>
      </section>

      {p.hindsight && (
        <section className="shell mt-16 md:mt-20" aria-labelledby="hindsight">
          <div className="grid gap-x-10 gap-y-3 bg-sunk px-6 py-7 md:grid-cols-[15rem_1fr] md:px-8">
            <div><h2 id="hindsight" className="text-base font-medium">With hindsight</h2><p className="mt-0.5 text-xs text-muted">Written by SIGHTEN after the fact. Not part of the original.</p></div>
            <p className="max-w-2xl text-base text-soft">{p.hindsight}</p>
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="shell mt-20 md:mt-28" aria-labelledby="others">
          <h2 id="others" className="heading text-2xl">Also from {v.person.name}</h2>
          <div className="mt-6"><RecordList items={others} /></div>
        </section>
      )}
    </article>
  );
}
