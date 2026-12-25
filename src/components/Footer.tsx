import Link from "next/link";
import { formatDate } from "@/lib/format";
import { AS_OF } from "@/lib/prices";
import { Wordmark } from "./Wordmark";

const COLUMNS = [
  { title: "Archive", links: [["Overview", "/"], ["People", "/people"], ["Predictions", "/predictions"], ["Leaderboard", "/leaderboard"]] },
  { title: "Your list", links: [["Following", "/following"]] },
  { title: "About the data", links: [["Methodology", "/methodology"], ["Verification", "/methodology#verification"], ["Credits", "/methodology#credits"]] },
] as const;

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line md:mt-36">
      <div className="shell grid gap-12 py-14 md:grid-cols-[1.4fr_2fr] md:py-20">
        <div>
          <Wordmark className="h-8" />
          <p className="mt-5 text-muted">Remember who saw it first.</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {COLUMNS.map(({ title, links }) => (
            <div key={title}>
              <h2 className="text-xs text-muted">{title}</h2>
              <ul className="mt-3 space-y-2">
                {links.map(([label, href]) => (
                  <li key={href}><Link href={href} className="hover:text-accent">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="shell flex flex-col justify-between gap-2 border-t border-line py-6 text-xs text-muted md:flex-row">
        <p>Prices are a stored daily snapshot to {formatDate(AS_OF)}. SIGHTEN is not connected to live X or market data.</p>
        <p>Research, not investment advice.</p>
      </div>
    </footer>
  );
}
