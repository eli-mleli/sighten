import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

export function SourceLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={`group/src inline-flex items-center gap-1 ${className}`}>
      <span className="link">{children}</span>
      <ArrowUpRight size={13} strokeWidth={1.75} className="shrink-0 text-muted transition-transform group-hover/src:-translate-y-px group-hover/src:translate-x-px" aria-hidden />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
