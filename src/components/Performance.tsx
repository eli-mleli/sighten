import { formatMultiple } from "@/lib/format";

/** Asset move since publication, coloured by whether it favours the caller. */
export function Performance({ multiple, favour, className = "" }: { multiple: number | null; favour: number | null; className?: string }) {
  if (multiple === null || favour === null) {
    return <span className={`text-muted ${className}`} title="The asset had no market price when the call was made">Not priced</span>;
  }
  return <span className={`figure ${favour >= 1 ? "text-gain" : "text-loss"} ${className}`}>{formatMultiple(multiple)}</span>;
}
