import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageHead } from "@/components/Section";
import { SourceLink } from "@/components/SourceLink";
import { STATUS_MEANING, StatusTag, VERIFICATION_MEANING, VerificationTag } from "@/components/Status";
import { PORTRAIT_CREDITS, PROFILE_PICTURES } from "@/data/people";
import { formatDate } from "@/lib/format";
import { AS_OF } from "@/lib/prices";
import { getOverview } from "@/lib/repository";
import type { Status, VerificationLevel } from "@/types";

export const metadata: Metadata = { title: "Methodology", description: "How SIGHTEN records, verifies and scores predictions." };

function Block({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="grid gap-x-10 gap-y-5 border-t border-line py-10 md:grid-cols-[16rem_1fr] md:py-14">
      <h2 className="heading text-2xl">{title}</h2>
      <div className="max-w-2xl space-y-4 text-base text-soft">{children}</div>
    </section>
  );
}

const STATUSES: Status[] = ["successful", "unsuccessful", "expired", "active", "unresolved"];
const LEVELS: VerificationLevel[] = ["original", "press", "illustrative"];

export default function MethodologyPage() {
  const { predictions, original } = getOverview();
  return (
    <>
      <PageHead title="Methodology" text="How a statement becomes a record, and how a record gets a result." />
      <div className="shell">
        <Block title="What gets recorded">
          <p>A record needs a named person, an asset, a publication date and a linked source. Each record says how that source was checked. Claims that circulate without a traceable original are listed on the person’s profile as held back, and count towards nothing.</p>
          <p>One statement makes one record per asset. When it contains several targets, the record is scored on the first one with a date. Dates are in UTC, so a post on X can show the day before or after in your own time zone.</p>
        </Block>
        <Block id="verification" title="Verification">
          <dl className="space-y-4">{LEVELS.map((l) => <div key={l}><dt><VerificationTag level={l} /></dt><dd className="mt-0.5">{VERIFICATION_MEANING[l]}</dd></div>)}</dl>
          <p>{original} of the {predictions} records rest on an original source and the rest on press reports. The archive holds no illustrative examples today.</p>
        </Block>
        <Block title="Status">
          <dl className="space-y-4">{STATUSES.map((s) => <div key={s}><dt><StatusTag status={s} className="!text-sm" /></dt><dd className="mt-0.5">{STATUS_MEANING[s]}</dd></div>)}</dl>
          <p>Statuses are computed from each call’s own terms. A price that is up does not make a call successful. A forecast for one exact day is successful if the price that day was within 5% of it.</p>
        </Block>
        <Block title="Metrics">
          <p><strong className="font-medium text-ink">Hit rate</strong> is successful calls divided by successful, unsuccessful and expired calls. The leaderboard requires at least three scored calls.</p>
          <p><strong className="font-medium text-ink">Performance</strong> is the asset’s latest price against its price on the day of publication. Moves of ten times or more are shown as a multiple.</p>
          <p><strong className="font-medium text-ink">Typical return</strong> is the median performance across a person’s calls, with bearish calls inverted. An average would be decided by a single early Bitcoin call.</p>
        </Block>
        <Block title="Selection">
          <p>This archive is small and was chosen by hand to include misses as well as hits. A person’s figures describe the calls listed here, not everything they have ever said.</p>
        </Block>
        <Block id="credits" title="Data and credits">
          <p>Prices are daily reference rates from <SourceLink href="https://coinmetrics.io/community-network-data/">Coin Metrics community data</SourceLink>, stored to {formatDate(AS_OF)}. A level touched briefly during a day may not appear in a daily rate. The data is licensed under CC BY-NC 4.0.</p>
          <p>Portraits come from Wikimedia Commons where a freely licensed one exists. The others are public profile pictures, which remain the property of their owners. All are shown in greyscale and some are cropped.</p>
          <ul className="space-y-1.5 text-sm">
            {PORTRAIT_CREDITS.map((c) => <li key={c.name}><SourceLink href={c.url}>{c.name}</SourceLink> by {c.author}, <a href={c.licenseUrl} target="_blank" rel="noreferrer" className="link">{c.license}</a></li>)}
            {PROFILE_PICTURES.map((c) => <li key={c.name}>{c.name}, <SourceLink href={c.url}>{c.source}</SourceLink></li>)}
          </ul>
          <p className="text-sm">SIGHTEN is independent. The people listed have not endorsed it.</p>
        </Block>
      </div>
    </>
  );
}
