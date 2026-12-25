export type AssetSymbol = "BTC" | "ETH" | "SOL" | "HYPE" | "XRP";
export type Direction = "bullish" | "bearish";
export type Status = "active" | "successful" | "unsuccessful" | "expired" | "unresolved";

/**
 * How firmly a record is tied to the moment it was published.
 * - original: the post, email, essay or letter itself was located and read.
 * - press: quoted or described in reporting; the original was not seen directly.
 * - illustrative: sample entry, not a historical record. Never counted in metrics.
 */
export type VerificationLevel = "original" | "press" | "illustrative";

/** What the prediction actually committed to. Status is derived from this. */
export type Terms =
  /** Price reaches `price` on any day up to and including `by`. */
  | { type: "target"; price: number; by: string; label: string }
  /** Price is within `tolerance` (0.05 = 5%) of `price` on one named day. */
  | { type: "on-date"; price: number; on: string; tolerance: number; label: string }
  /** Terms that a price target cannot express, settled by hand with a stated reason. */
  | { type: "settled"; status: Exclude<Status, "active">; on: string; reason: string; label: string }
  /** No measurable target or deadline. Can never be scored. */
  | { type: "open"; label: string };

export type SourceKind = "x" | "email" | "essay" | "letter" | "video" | "registry" | "press";

export interface Source {
  kind: SourceKind;
  title: string;
  publisher: string;
  url: string;
}

export interface Person {
  slug: string;
  name: string;
  /** X handle without the @. Null when no public account is known. */
  handle: string | null;
  /** Public identity, e.g. role or organisation. Searchable. */
  identity: string;
  bio: string;
  image: string | null;
  trackedSince: string;
  /** Claims in circulation that could not be traced to an original. Never counted. */
  openClaims?: { claim: string; finding: string }[];
}

export interface Prediction {
  id: string;
  personSlug: string;
  asset: AssetSymbol;
  direction: Direction;
  /** Our short, neutral description of the call. */
  title: string;
  /** Short verbatim excerpt. Null when only a paraphrase was available. */
  excerpt: string | null;
  /** What was said and where, in our words. */
  summary: string;
  publishedAt: string;
  terms: Terms;
  source: Source;
  corroboration: Source[];
  verification: { level: VerificationLevel; checkedOn: string; note: string };
  /** Anything learned after publication. Always shown apart from the original. */
  hindsight: string | null;
  documentedOn: string;
}
