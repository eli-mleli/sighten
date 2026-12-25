import type { Prediction, Status } from "@/types";
import { AS_OF, findFirst, latestPrice, priceOn } from "./prices";

export interface Evaluation {
  status: Status;
  /** Day the outcome became known. Null while active or unresolved. */
  resolvedOn: string | null;
  /** Day the target was first reached, inside or outside the window. */
  reachedOn: string | null;
  /** One sentence explaining the status. */
  reason: string;
}

/**
 * Turns a prediction's own terms into a status.
 *
 * A price that is up is never enough: only the stated target inside the stated
 * window counts. A target reached after the deadline is "expired", not successful.
 */
export function evaluate(p: Prediction): Evaluation {
  const { terms } = p;

  if (terms.type === "open") {
    return {
      status: "unresolved",
      resolvedOn: null,
      reachedOn: null,
      reason: "The original set no measurable target and deadline, so it cannot be scored either way.",
    };
  }

  if (terms.type === "settled") {
    return { status: terms.status, resolvedOn: terms.on, reachedOn: null, reason: terms.reason };
  }

  if (terms.type === "on-date") {
    if (terms.on > AS_OF) {
      return { status: "active", resolvedOn: null, reachedOn: null, reason: "The named date has not arrived yet." };
    }
    const actual = priceOn(p.asset, terms.on)!;
    const gap = actual / terms.price - 1;
    const hit = Math.abs(gap) <= terms.tolerance;
    return {
      status: hit ? "successful" : "unsuccessful",
      resolvedOn: terms.on,
      reachedOn: hit ? terms.on : null,
      reason: `The reference price that day was ${Math.abs(gap * 100).toFixed(1)}% ${gap >= 0 ? "above" : "below"} the target.`,
    };
  }

  const reached = (price: number) => (p.direction === "bullish" ? price >= terms.price : price <= terms.price);
  const inside = findFirst(p.asset, p.publishedAt, terms.by, reached);
  if (inside) {
    return { status: "successful", resolvedOn: inside.date, reachedOn: inside.date, reason: "The target was reached inside the window." };
  }
  if (terms.by > AS_OF) {
    return { status: "active", resolvedOn: null, reachedOn: null, reason: "The target has not been reached and the window is still open." };
  }
  const late = findFirst(p.asset, terms.by, AS_OF, reached);
  if (late) {
    const days = Math.round((Date.parse(late.date) - Date.parse(terms.by)) / 86_400_000);
    return {
      status: "expired",
      resolvedOn: terms.by,
      reachedOn: late.date,
      reason: `The window closed first. The target was reached ${days.toLocaleString("en-US")} days late.`,
    };
  }
  return { status: "unsuccessful", resolvedOn: terms.by, reachedOn: null, reason: "The window closed and the target has never been reached." };
}

/** Latest price divided by price at publication. Null without a price at publication. */
export function multipleSince(p: Prediction): number | null {
  const at = priceOn(p.asset, p.publishedAt);
  return at === null ? null : latestPrice(p.asset) / at;
}
