import { Check, CircleDashed, CircleDot, Clock3, X } from "lucide-react";
import type { Status, VerificationLevel } from "@/types";

export const STATUS_LABEL: Record<Status, string> = {
  active: "Active",
  successful: "Successful",
  unsuccessful: "Unsuccessful",
  expired: "Expired",
  unresolved: "Unresolved",
};

export const STATUS_MEANING: Record<Status, string> = {
  active: "The window is still open and the target has not been reached.",
  successful: "The stated target was reached inside the stated window.",
  unsuccessful: "The window closed and the target has not been reached.",
  expired: "The target was reached, but only after the window closed. Counts as a miss.",
  unresolved: "No measurable target or deadline was given, so it is never scored.",
};

const STYLE: Record<Status, { icon: typeof Check; color: string }> = {
  active: { icon: CircleDot, color: "text-ink" },
  successful: { icon: Check, color: "text-gain" },
  unsuccessful: { icon: X, color: "text-loss" },
  expired: { icon: Clock3, color: "text-late" },
  unresolved: { icon: CircleDashed, color: "text-muted" },
};

export function StatusTag({ status, className = "" }: { status: Status; className?: string }) {
  const { icon: Icon, color } = STYLE[status];
  return (
    <span title={STATUS_MEANING[status]} className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs ${color} ${className}`}>
      <Icon size={13} strokeWidth={2} aria-hidden />
      {STATUS_LABEL[status]}
    </span>
  );
}

export const VERIFICATION_LABEL: Record<VerificationLevel, string> = {
  original: "Original source",
  press: "Press report",
  illustrative: "Illustrative example",
};

export const VERIFICATION_MEANING: Record<VerificationLevel, string> = {
  original: "The post, email, essay or letter itself was located and read.",
  press: "Quoted or described in reporting. The original was not seen directly.",
  illustrative: "A sample entry, not a historical record. Excluded from every metric.",
};

export function VerificationTag({ level }: { level: VerificationLevel }) {
  return (
    <span title={VERIFICATION_MEANING[level]} className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-muted">
      <span
        aria-hidden
        className={`size-1.5 rounded-full ${level === "original" ? "bg-accent" : level === "press" ? "border border-accent" : "border border-dashed border-muted"}`}
      />
      {VERIFICATION_LABEL[level]}
    </span>
  );
}
