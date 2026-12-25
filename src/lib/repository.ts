import { ASSETS } from "@/data/assets";
import { PEOPLE } from "@/data/people";
import { PREDICTIONS } from "@/data/predictions";
import type { AssetSymbol, Direction, Person, Prediction, Status, VerificationLevel } from "@/types";
import { evaluate, multipleSince, type Evaluation } from "./evaluate";
import { AS_OF, findFirst, latestPrice, priceOn } from "./prices";

/**
 * The only module pages use to read data. Everything returned is plain and
 * serialisable, so a database or API can replace the local files behind it.
 */
export interface PersonRef {
  slug: string;
  name: string;
  handle: string | null;
  image: string | null;
}

export interface PredictionView {
  id: string;
  person: PersonRef;
  asset: AssetSymbol;
  assetName: string;
  direction: Direction;
  title: string;
  excerpt: string | null;
  publishedAt: string;
  priceAtCall: number | null;
  latestPrice: number;
  /** latest / price at call */
  multiple: number | null;
  /** Same, inverted for bearish calls, so above 1 always favours the caller. */
  favour: number | null;
  status: Status;
  resolvedOn: string | null;
  deadline: string | null;
  updatedAt: string;
  verification: VerificationLevel;
  sourceUrl: string;
  sourceName: string;
}

export interface PersonStats {
  total: number;
  successful: number;
  unsuccessful: number;
  expired: number;
  active: number;
  unresolved: number;
  /** successful + unsuccessful + expired */
  scored: number;
  /** Null when nothing has been scored. */
  hitRate: number | null;
  priced: number;
  medianReturn: number | null;
  /** Share of priced calls currently on the right side of their publication price. */
  consistency: number | null;
  assets: AssetSymbol[];
  bestId: string | null;
  earlyBestId: string | null;
  lastActivity: string;
  firstCall: string;
}

export interface PersonView extends Omit<Person, "openClaims"> {
  openClaims: { claim: string; finding: string }[];
  stats: PersonStats;
  best: PredictionView | null;
  earlyBest: PredictionView | null;
}

export type ArchiveRecord = { prediction: Prediction; evaluation: Evaluation; view: PredictionView };

const personBySlug = new Map(PEOPLE.map((p) => [p.slug, p]));

const records: ArchiveRecord[] = PREDICTIONS.map((prediction) => {
  const person = personBySlug.get(prediction.personSlug);
  if (!person) throw new Error(`Unknown person: ${prediction.personSlug}`);
  const evaluation = evaluate(prediction);
  const multiple = multipleSince(prediction);
  const { terms } = prediction;
  return {
    prediction,
    evaluation,
    view: {
      id: prediction.id,
      person: { slug: person.slug, name: person.name, handle: person.handle, image: person.image },
      asset: prediction.asset,
      assetName: ASSETS[prediction.asset].name,
      direction: prediction.direction,
      title: prediction.title,
      excerpt: prediction.excerpt,
      publishedAt: prediction.publishedAt,
      priceAtCall: priceOn(prediction.asset, prediction.publishedAt),
      latestPrice: latestPrice(prediction.asset),
      multiple,
      favour: multiple === null ? null : prediction.direction === "bullish" ? multiple : 1 / multiple,
      status: evaluation.status,
      resolvedOn: evaluation.resolvedOn,
      deadline: terms.type === "target" ? terms.by : terms.type === "open" ? null : terms.on,
      updatedAt: evaluation.resolvedOn ?? prediction.publishedAt,
      verification: prediction.verification.level,
      sourceUrl: prediction.source.url,
      sourceName: prediction.source.publisher,
    },
  };
}).sort((a, b) => b.prediction.publishedAt.localeCompare(a.prediction.publishedAt));

/** A call is early if the asset has since traded at ten times the price or more. */
const EARLY_MULTIPLE = 10;
const isEarly = (r: ArchiveRecord) =>
  r.view.priceAtCall !== null &&
  r.prediction.direction === "bullish" &&
  findFirst(r.prediction.asset, r.prediction.publishedAt, AS_OF, (p) => p >= r.view.priceAtCall! * EARLY_MULTIPLE) !== null;

function median(values: number[]) {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

const topBy = (list: ArchiveRecord[]) =>
  list.reduce<ArchiveRecord | null>((best, r) => (r.view.favour !== null && r.view.favour > 1 && (!best || r.view.favour > best.view.favour!) ? r : best), null);

const people: PersonView[] = PEOPLE.map((person) => {
  // Illustrative entries are never allowed to move a real person's numbers.
  const own = records.filter((r) => r.prediction.personSlug === person.slug && r.view.verification !== "illustrative");
  const count = (s: Status) => own.filter((r) => r.view.status === s).length;
  const successful = count("successful");
  const unsuccessful = count("unsuccessful");
  const expired = count("expired");
  const scored = successful + unsuccessful + expired;
  const favours = own.flatMap((r) => (r.view.favour === null ? [] : [r.view.favour]));
  const best = topBy(own);
  const earlyBest = topBy(own.filter(isEarly));
  const dates = own.map((r) => r.view.publishedAt).sort();
  return {
    ...person,
    openClaims: person.openClaims ?? [],
    best: best?.view ?? null,
    earlyBest: earlyBest?.view ?? null,
    stats: {
      total: own.length,
      successful,
      unsuccessful,
      expired,
      active: count("active"),
      unresolved: count("unresolved"),
      scored,
      hitRate: scored ? successful / scored : null,
      priced: favours.length,
      medianReturn: median(favours),
      consistency: favours.length ? favours.filter((f) => f > 1).length / favours.length : null,
      assets: [...new Set(own.map((r) => r.view.asset))],
      bestId: best?.view.id ?? null,
      earlyBestId: earlyBest?.view.id ?? null,
      lastActivity: dates[dates.length - 1],
      firstCall: dates[0],
    },
  };
});

export const getPeople = () => people;
export const getPerson = (slug: string) => people.find((p) => p.slug === slug) ?? null;
export const getRecords = () => records;
export const getRecord = (id: string) => records.find((r) => r.view.id === id) ?? null;
export const getViews = () => records.map((r) => r.view);
export const getRecordsFor = (slug: string) => records.filter((r) => r.prediction.personSlug === slug);

export function getOverview() {
  const real = records.filter((r) => r.view.verification !== "illustrative");
  return {
    people: people.length,
    predictions: real.length,
    original: real.filter((r) => r.view.verification === "original").length,
    assets: new Set(real.map((r) => r.view.asset)).size,
    asOf: AS_OF,
  };
}

/* ---------------------------------------------------------------- activity */

export type ActivityKind = "historical" | "new" | "outcome" | "update";

export interface ActivityItem {
  id: string;
  kind: ActivityKind;
  date: string;
  person: PersonRef;
  text: string;
  detail: string;
  href: string;
  status: Status | null;
}

const OUTCOME_TEXT: Record<Status, string> = {
  successful: "Target reached",
  unsuccessful: "Closed without reaching its target",
  expired: "Window closed before the target was reached",
  active: "",
  unresolved: "",
};

const year = (d: string) => Number(d.slice(0, 4));

/** Built only from dates in the archive. Nothing in it is a live post. */
const activity: ActivityItem[] = [
  ...records.flatMap(({ view: v }) => {
    const base = { person: v.person, href: `/predictions/${v.id}` };
    const items: ActivityItem[] = [
      {
        ...base,
        id: `${v.id}:published`,
        kind: year(v.publishedAt) === year(AS_OF) ? "new" : "historical",
        date: v.publishedAt,
        text: v.title,
        detail: "Call published",
        status: null,
      },
    ];
    if (v.resolvedOn) {
      items.push({ ...base, id: `${v.id}:outcome`, kind: "outcome", date: v.resolvedOn, text: v.title, detail: OUTCOME_TEXT[v.status], status: v.status });
    }
    return items;
  }),
  ...people.flatMap((p) =>
    p.openClaims.map((c, i) => ({
      id: `${p.slug}:claim-${i}`,
      kind: "update" as const,
      date: p.trackedSince,
      person: { slug: p.slug, name: p.name, handle: p.handle, image: p.image },
      text: c.claim,
      detail: "Claim held back: no original source found",
      href: `/people/${p.slug}#open-claims`,
      status: null,
    })),
  ),
  ...records
    .filter((r) => r.prediction.source.kind === "x")
    .map(({ prediction, view: v }) => ({
      id: `${v.id}:source`,
      kind: "update" as const,
      date: prediction.verification.checkedOn,
      person: v.person,
      text: v.title,
      detail: "Original post confirmed on X",
      href: `/predictions/${v.id}`,
      status: null,
    })),
].sort((a, b) => b.date.localeCompare(a.date));

export const getActivity = () => activity;
export const getActivityFor = (slug: string) => activity.filter((a) => a.person.slug === slug);

/** Open calls, nearest deadline first. */
export const getClosingNext = () =>
  records
    .filter((r) => r.view.status === "active")
    .map((r) => r.view)
    .sort((a, b) => a.deadline!.localeCompare(b.deadline!));
